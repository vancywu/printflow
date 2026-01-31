import { app, BrowserWindow, shell, ipcMain, dialog } from 'electron'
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
let isQuitting = false

function cleanupResources() {
  // Kill any active PTY sessions so they don't keep the Electron process alive.
  for (const session of terminalSessions.values()) {
    try {
      session?.pty?.kill?.()
    } catch {
      // ignore
    }
  }
  terminalSessions.clear()

  // Remove window control listeners to avoid dangling references.
  try {
    ipcMain.removeAllListeners('window-minimize')
    ipcMain.removeAllListeners('window-maximize')
    ipcMain.removeAllListeners('window-toggle-maximize')
    ipcMain.removeAllListeners('window-close')
  } catch {
    // ignore
  }
}

function normalizeFsPath(p) {
  return path.normalize(String(p || ''))
}

async function safeStat(targetPath) {
  try {
    return await fs.promises.stat(targetPath)
  } catch {
    return null
  }
}

async function readDirStructure(rootPath, relativePath = '', depth = 0, maxDepth = 3) {
  const absPath = relativePath ? path.join(rootPath, relativePath) : rootPath
  const entries = await fs.promises.readdir(absPath, { withFileTypes: true })

  const items = []
  for (const entry of entries) {
    const name = entry.name
    if (!name || name.startsWith('.') || name.startsWith('$')) continue

    const itemRelPath = relativePath ? path.join(relativePath, name) : name
    const fsPath = path.join(rootPath, itemRelPath)
    const isDir = entry.isDirectory()
    const item = {
      id: itemRelPath.split(path.sep).join('/'),
      name,
      path: itemRelPath.split(path.sep).join('/'),
      fsPath,
      type: isDir ? 'folder' : 'file',
    }

    if (isDir) {
      if (depth >= maxDepth) {
        item.lazy = true
        item.children = null
      } else {
        item.children = await readDirStructure(rootPath, itemRelPath, depth + 1, maxDepth)
      }
    } else {
      const lastDot = name.lastIndexOf('.')
      if (lastDot > 0) {
        item.extension = name.substring(lastDot + 1).toLowerCase()
      }
    }

    items.push(item)
  }

  items.sort((a, b) => {
    if (a.type !== b.type) return a.type === 'folder' ? -1 : 1
    return String(a.name).localeCompare(String(b.name), 'zh-CN', { numeric: true })
  })

  return items
}

function registerFsBridge() {
  ipcMain.handle('fs-pick-directory', async () => {
    try {
      const result = await dialog.showOpenDialog({
        properties: ['openDirectory'],
      })
      if (result.canceled || !result.filePaths?.length) {
        return { success: false, canceled: true }
      }

      const selectedPath = normalizeFsPath(result.filePaths[0])
      const stat = await safeStat(selectedPath)
      if (!stat || !stat.isDirectory()) {
        return { success: false, error: '所选路径不是有效目录' }
      }

      return {
        success: true,
        path: selectedPath,
        name: path.basename(selectedPath),
      }
    } catch (error) {
      return { success: false, error: error?.message || 'pick directory failed' }
    }
  })

  ipcMain.handle('fs-read-tree', async (_event, payload) => {
    try {
      const { rootPath, maxDepth = 3 } = payload || {}
      const normalizedRoot = normalizeFsPath(rootPath)
      const stat = await safeStat(normalizedRoot)
      if (!stat || !stat.isDirectory()) {
        return { success: false, error: '项目目录不存在或不是文件夹' }
      }
      const tree = await readDirStructure(normalizedRoot, '', 0, Number(maxDepth) || 3)
      return { success: true, tree }
    } catch (error) {
      return { success: false, error: error?.message || 'read tree failed' }
    }
  })

  ipcMain.handle('fs-read-file', async (_event, payload) => {
    try {
      const { filePath } = payload || {}
      const p = normalizeFsPath(filePath)
      const stat = await safeStat(p)
      if (!stat || !stat.isFile()) {
        return { success: false, error: '文件不存在' }
      }
      const content = await fs.promises.readFile(p, { encoding: 'utf8' })
      return { success: true, content }
    } catch (error) {
      return { success: false, error: error?.message || 'read file failed' }
    }
  })

  ipcMain.handle('fs-write-file', async (_event, payload) => {
    try {
      const { filePath, content } = payload || {}
      const p = normalizeFsPath(filePath)
      await fs.promises.mkdir(path.dirname(p), { recursive: true })
      await fs.promises.writeFile(p, String(content ?? ''), { encoding: 'utf8' })
      return { success: true }
    } catch (error) {
      return { success: false, error: error?.message || 'write file failed' }
    }
  })

  ipcMain.handle('fs-create-dir', async (_event, payload) => {
    try {
      const { parentPath, dirName } = payload || {}
      const base = normalizeFsPath(parentPath)
      const name = String(dirName || '').trim()
      if (!name) return { success: false, error: '目录名不能为空' }
      const target = path.join(base, name)
      await fs.promises.mkdir(target, { recursive: false })
      return { success: true, path: target }
    } catch (error) {
      return { success: false, error: error?.message || 'create dir failed' }
    }
  })

  ipcMain.handle('fs-create-file', async (_event, payload) => {
    try {
      const { dirPath, fileName, content = '' } = payload || {}
      const base = normalizeFsPath(dirPath)
      const name = String(fileName || '').trim()
      if (!name) return { success: false, error: '文件名不能为空' }
      const target = path.join(base, name)
      await fs.promises.mkdir(path.dirname(target), { recursive: true })
      await fs.promises.writeFile(target, String(content ?? ''), { encoding: 'utf8' })
      return { success: true, path: target }
    } catch (error) {
      return { success: false, error: error?.message || 'create file failed' }
    }
  })

  ipcMain.handle('fs-delete', async (_event, payload) => {
    try {
      const { targetPath, recursive = true } = payload || {}
      const p = normalizeFsPath(targetPath)
      const stat = await safeStat(p)
      if (!stat) return { success: true }
      if (stat.isDirectory()) {
        await fs.promises.rm(p, { recursive: !!recursive, force: true })
      } else {
        await fs.promises.unlink(p)
      }
      return { success: true }
    } catch (error) {
      return { success: false, error: error?.message || 'delete failed' }
    }
  })

  ipcMain.handle('fs-rename', async (_event, payload) => {
    try {
      const { oldPath, newPath } = payload || {}
      const from = normalizeFsPath(oldPath)
      const to = normalizeFsPath(newPath)
      await fs.promises.rename(from, to)
      return { success: true }
    } catch (error) {
      return { success: false, error: error?.message || 'rename failed' }
    }
  })

  ipcMain.handle('fs-copy', async (_event, payload) => {
    try {
      const { sourcePath, targetPath } = payload || {}
      const src = normalizeFsPath(sourcePath)
      const dst = normalizeFsPath(targetPath)
      await fs.promises.cp(src, dst, { recursive: true, force: false, errorOnExist: true })
      return { success: true }
    } catch (error) {
      return { success: false, error: error?.message || 'copy failed' }
    }
  })

  ipcMain.handle('fs-exists', async (_event, payload) => {
    try {
      const { targetPath } = payload || {}
      const p = normalizeFsPath(targetPath)
      const stat = await safeStat(p)
      return { success: true, exists: !!stat }
    } catch (error) {
      return { success: false, error: error?.message || 'exists failed', exists: false }
    }
  })
}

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
    // Guard against multiple quit attempts (close triggers quit, which triggers close again).
    if (isQuitting) return
    isQuitting = true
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
        // In Electron GUI processes on Windows, ConPTY can fail with "AttachConsole failed".
        // Fall back to winpty for better compatibility.
        ...(isWin ? { useConpty: false } : {}),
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

app.on('before-quit', () => {
  isQuitting = true
  cleanupResources()
})

app.on('will-quit', () => {
  isQuitting = true
  cleanupResources()
})

// In dev or when launched from terminal, handle process signals to avoid orphaning resources.
process.on('SIGINT', () => {
  isQuitting = true
  cleanupResources()
  app.quit()
})

process.on('SIGTERM', () => {
  isQuitting = true
  cleanupResources()
  app.quit()
})

/**
 * 文件路径操作相关IPC
 */
function fileOperation() {
  //返回文件的绝对路径
  ipcMain.handle('copy-path', async (_event, targetPath) => {
    try {
      const normalized = path.normalize(String(targetPath || ''));
      if (!normalized) {
        return { success: false, error: '路径为空' };
      }
      return { success: true, path: normalized };
    } catch (error) {
      return { success: false, error: error.message };
    }
  })

  /**
   * 在系统资源管理器中显示/打开文件或文件夹
   * options:
   *  - targetPath: 绝对路径（文件或文件夹）
   */
  ipcMain.handle('fs-reveal', async (_event, options) => {
    const targetPath = path.normalize(String(options?.targetPath || ''))
    if (!targetPath) {
      return { success: false, error: '路径为空' }
    }
    const stat = await safeStat(targetPath)
    if (!stat) {
      return { success: false, error: '路径不存在' }
    }
    try {
      if (process.platform === 'win32') {
        // Windows: showItemInFolder works for both files and folders
        await shell.showItemInFolder(targetPath)
      } else {
        // macOS/Linux: shell.openPath opens directory or selects file if supported
        await shell.openPath(targetPath)
      }
      return { success: true }
    } catch (error) {
      return { success: false, error: error?.message || '打开资源管理器失败' }
    }
  })
}

app.whenReady().then(() => {
  registerPythonRunner()
  registerCmdTerminal()
  registerTempFiles()
  registerPythonLibsPath()
  registerFsBridge()
  fileOperation()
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
