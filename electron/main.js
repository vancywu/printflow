import { app, BrowserWindow, shell, ipcMain } from 'electron'
import path from 'path'
import { fileURLToPath } from 'url'
import { spawn } from 'child_process'
import fs from 'fs'
import os from 'os'
import crypto from 'crypto'
import pty from 'node-pty'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const isDev = !app.isPackaged
let mainWindow = null
const terminalSessions = new Map()

function registerPythonLibsPath() {
  ipcMain.handle('python-libs-path', async () => {
    try {
      const candidates = []

      // Packaged app: resourcesPath points to .../resources
      candidates.push(path.join(process.resourcesPath, 'python_libs'))
      // extraResources may copy to resources/resources/python_libs due to "to" field
      candidates.push(path.join(process.resourcesPath, 'resources', 'python_libs'))

      // Dev: project root (electron . launched at repo root)
      candidates.push(path.join(process.cwd(), 'python_libs'))

      const found = candidates.find((p) => {
        try {
          return fs.existsSync(p)
        } catch {
          return false
        }
      })

      return {
        success: true,
        pythonLibsPath: found || candidates[0],
        platform: process.platform,
        isPackaged: app.isPackaged,
      }
    } catch (error) {
      return { success: false, error: error?.message || 'python libs path failed' }
    }
  })
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    frame: false,
    titleBarStyle: 'hidden',
    trafficLightPosition: { x: 14, y: 12 },
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
    show: false,
    autoHideMenuBar: true,
  })

  mainWindow.once('ready-to-show', () => {
    mainWindow.show()
  })

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173')
  } else {
    // In production, dist is packaged inside app.asar (../dist relative to electron/)
    const indexPath = path.join(__dirname, '../dist/index.html')
    mainWindow.loadFile(indexPath)
  }

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })

  ipcMain.on('window-minimize', () => {
    if (mainWindow) mainWindow.minimize()
  })

  ipcMain.on('window-maximize', () => {
    if (mainWindow && !mainWindow.isMaximized()) mainWindow.maximize()
  })

  ipcMain.on('window-toggle-maximize', () => {
    if (!mainWindow) return
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize()
    } else {
      mainWindow.maximize()
    }
  })

  ipcMain.on('window-close', () => {
    if (mainWindow) mainWindow.close()
  })

  // Ensure menu bar stays hidden
  mainWindow.setMenuBarVisibility(false)

  mainWindow.on('close', () => {
    app.quit()
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

function buildPythonCommand(interpreterSettings = {}) {
  const interpreterType = interpreterSettings.interpreterType || 'local'
  const pythonPath = interpreterSettings.pythonPath || ''
  const condaPath = interpreterSettings.condaPath || ''
  const condaEnv = interpreterSettings.condaEnv || 'base'
  const isWindows = process.platform === 'win32'
  const pythonArgs = ['-u', '-']

  if (interpreterType === 'conda') {
    const condaExe = condaPath || (isWindows ? 'conda.exe' : 'conda')
    const pythonExecutable = pythonPath || 'python'
    return [condaExe, ['run', '--no-capture-output', '-n', condaEnv, pythonExecutable, ...pythonArgs]]
  }

  if (pythonPath) {
    return [pythonPath, pythonArgs]
  }

  return [isWindows ? 'python' : 'python3', pythonArgs]
}

function registerPythonRunner() {
  ipcMain.handle('python-run', async (_event, payload) => {
    const { code, interpreterSettings = {} } = payload || {}
    if (!code) {
      return { success: false, output: '', error: '代码不能为空' }
    }

    // 简单安全检查（与原后端一致）
    const forbidden = [
      'os', 'subprocess', 'shutil', 'socket',
      'urllib', 'urllib2', 'requests', 'flask',
      'django', 'multiprocessing', 'ctypes', 'pickle'
    ]
    const dangerPatterns = [/os\.system/, /subprocess\./, /\beval\(/, /\bexec\(/, /\bcompile\(/, /\b__import__\(/, /\bopen\s*\(/, /\bfile\s*\(/]
    for (const m of forbidden) {
      const reg = new RegExp(`(^|\\s)import\\s+${m}|from\\s+${m}\\s+import`, 'i')
      if (reg.test(code)) {
        return { success: false, output: '', error: '代码包含不安全操作，已阻止执行' }
      }
    }
    if (dangerPatterns.some((p) => p.test(code))) {
      return { success: false, output: '', error: '代码包含不安全操作，已阻止执行' }
    }

    return new Promise((resolve) => {
      const [cmd, args] = buildPythonCommand(interpreterSettings)
      let stdout = ''
      let stderr = ''

      const configuredTimeoutMs = Number(interpreterSettings?.timeoutMs) || 60000
      const timeoutMs = Math.max(100, Math.min(60000, configuredTimeoutMs))

      const env = { ...process.env, PYTHONUNBUFFERED: '1' }
      if (interpreterSettings.libPaths && Array.isArray(interpreterSettings.libPaths)) {
        const customPaths = interpreterSettings.libPaths.join(path.delimiter)
        env.PYTHONPATH = env.PYTHONPATH
          ? `${customPaths}${path.delimiter}${env.PYTHONPATH}`
          : customPaths
      }

      const child = spawn(cmd, args, { stdio: ['pipe', 'pipe', 'pipe'], env })

      child.stdout.on('data', (data) => {
        stdout += data.toString()
      })
      child.stderr.on('data', (data) => {
        stderr += data.toString()
      })

      child.stdin.write(code ?? '')
      child.stdin.end()

      const timeout = setTimeout(() => {
        child.kill()
        resolve({ success: false, output: '', error: `代码执行超时${timeoutMs}毫秒` })
      }, timeoutMs)

      child.on('close', (exitCode) => {
        clearTimeout(timeout)
        if (exitCode === 0) {
          resolve({ success: true, output: stdout || '代码执行成功，无输出' })
        } else {
          const stdoutTrimmed = (stdout || '').trim()
          const stderrTrimmed = (stderr || '').trim()
          const errorOutput = stdoutTrimmed
            ? (stderrTrimmed ? `${stdoutTrimmed}\n${stderrTrimmed}` : stdoutTrimmed)
            : stderrTrimmed
          resolve({ success: false, output: stdoutTrimmed, error: errorOutput })
        }
      })

      child.on('error', (error) => {
        clearTimeout(timeout)
        resolve({ success: false, output: '', error: `进程执行错误: ${error.message}` })
      })
    })
  })
}

function registerCmdTerminal() {
  ipcMain.handle('terminal-create', (_event, options = {}) => {
    try {
      const isWin = process.platform === 'win32'
      const shell = options.shell || (isWin ? 'cmd.exe' : 'bash')
      const cols = Number(options.cols) || 120
      const rows = Number(options.rows) || 30
      const cwd = options.cwd || process.cwd()

      const sessionId = crypto.randomUUID?.() || crypto.randomBytes(16).toString('hex')
      const env = { ...process.env, ...(options.env || {}) }
      env.TERM = env.TERM || 'xterm-256color'
      if (isWin) {
        env.LANG = env.LANG || 'en_US.UTF-8'
      }

      const ptyProcess = pty.spawn(shell, [], {
        name: 'xterm-color',
        cols,
        rows,
        cwd,
        env,
      })

      const session = {
        id: sessionId,
        pty: ptyProcess,
      }
      terminalSessions.set(sessionId, session)

      ptyProcess.onData((data) => {
        if (mainWindow?.webContents) {
          mainWindow.webContents.send('terminal-data', { sessionId, data })
        }
      })

      ptyProcess.onExit(({ exitCode, signal }) => {
        terminalSessions.delete(sessionId)
        if (mainWindow?.webContents) {
          mainWindow.webContents.send('terminal-exit', { sessionId, code: exitCode, signal })
        }
      })

      return {
        success: true,
        sessionId,
        platform: process.platform,
        shell,
        cwd,
        homeDir: os.homedir(),
      }
    } catch (error) {
      return { success: false, error: error?.message || 'terminal create failed' }
    }
  })

  ipcMain.handle('terminal-write', (_event, payload) => {
    const { sessionId, data } = payload || {}
    const session = sessionId ? terminalSessions.get(sessionId) : null
    if (!session) return { success: false, error: 'terminal session not found' }
    try {
      session.pty.write(data ?? '')
      return { success: true }
    } catch (error) {
      return { success: false, error: error?.message || 'terminal write failed' }
    }
  })

  ipcMain.handle('terminal-resize', (_event, payload) => {
    const { sessionId, cols, rows } = payload || {}
    const session = sessionId ? terminalSessions.get(sessionId) : null
    if (!session) return { success: false, error: 'terminal session not found' }
    try {
      const c = Math.max(10, Number(cols) || 120)
      const r = Math.max(5, Number(rows) || 30)
      session.pty.resize(c, r)
      return { success: true }
    } catch (error) {
      return { success: false, error: error?.message || 'terminal resize failed' }
    }
  })

  ipcMain.handle('terminal-kill', (_event, payload) => {
    const { sessionId } = payload || {}
    const session = sessionId ? terminalSessions.get(sessionId) : null
    if (!session) return { success: true }
    try {
      session.pty.kill()
      terminalSessions.delete(sessionId)
      return { success: true }
    } catch (error) {
      return { success: false, error: error?.message || 'terminal kill failed' }
    }
  })
}

function registerTempFiles() {
  ipcMain.handle('tempfile-write', async (_event, payload) => {
    try {
      const { content, extension = 'py' } = payload || {}
      const ext = String(extension || 'py').replace(/[^a-z0-9]/gi, '') || 'py'
      const dir = path.join(os.tmpdir(), 'printflow3d-scripts')
      await fs.promises.mkdir(dir, { recursive: true })
      const id = crypto.randomUUID?.() || crypto.randomBytes(16).toString('hex')
      const filePath = path.join(dir, `run-${id}.${ext}`)
      const normalized = String(content ?? '').replace(/\r\n/g, '\n')
      await fs.promises.writeFile(filePath, normalized, { encoding: 'utf8' })
      return { success: true, filePath, platform: process.platform }
    } catch (error) {
      return { success: false, error: error?.message || 'tempfile write failed' }
    }
  })

  ipcMain.handle('tempfile-delete', async (_event, payload) => {
    try {
      const { filePath } = payload || {}
      if (!filePath) return { success: true }
      await fs.promises.unlink(String(filePath))
      return { success: true }
    } catch {
      return { success: true }
    }
  })
}

app.whenReady().then(() => {
  registerPythonRunner()
  registerCmdTerminal()
  registerTempFiles()
  registerPythonLibsPath()
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
