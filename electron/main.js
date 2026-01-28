import { app, BrowserWindow, shell, ipcMain } from 'electron'
import path from 'path'
import { fileURLToPath } from 'url'
import { spawn } from 'child_process'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const isDev = !app.isPackaged
let mainWindow = null
let cmdProcess = null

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
  ipcMain.handle('cmd-start', () => {
    if (cmdProcess) {
      return { success: true, message: 'cmd already running' }
    }

    const isWin = process.platform === 'win32'
    const shell = isWin ? 'cmd.exe' : 'bash'
    const shellArgs = isWin ? ['/k', 'chcp', '65001'] : []
    cmdProcess = spawn(shell, shellArgs, { stdio: 'pipe', env: process.env })

    cmdProcess.stdout.on('data', (data) => {
      if (mainWindow?.webContents) {
        mainWindow.webContents.send('cmd-data', { type: 'stdout', data: data.toString() })
      }
    })
    cmdProcess.stderr.on('data', (data) => {
      if (mainWindow?.webContents) {
        mainWindow.webContents.send('cmd-data', { type: 'stderr', data: data.toString() })
      }
    })
    cmdProcess.on('exit', (code, signal) => {
      if (mainWindow?.webContents) {
        mainWindow.webContents.send('cmd-exit', { code, signal })
      }
      cmdProcess = null
    })
    cmdProcess.on('error', (error) => {
      if (mainWindow?.webContents) {
        mainWindow.webContents.send('cmd-data', { type: 'stderr', data: error.message })
      }
      cmdProcess = null
    })

    return { success: true }
  })

  ipcMain.handle('cmd-input', (_event, text) => {
    if (!cmdProcess) return { success: false, error: 'cmd not running' }
    cmdProcess.stdin.write(text ?? '')
    return { success: true }
  })

  ipcMain.handle('cmd-stop', () => {
    if (cmdProcess) {
      cmdProcess.kill()
      cmdProcess = null
    }
    return { success: true }
  })
}

app.whenReady().then(() => {
  registerPythonRunner()
  registerCmdTerminal()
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
