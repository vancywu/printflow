const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  ping: () => 'pong',
  runPython: (payload) => ipcRenderer.invoke('python-run', payload),
  writeTempFile: (payload) => ipcRenderer.invoke('tempfile-write', payload),
  deleteTempFile: (payload) => ipcRenderer.invoke('tempfile-delete', payload),
  getPythonLibsPath: () => ipcRenderer.invoke('python-libs-path'),
  fsPickDirectory: () => ipcRenderer.invoke('fs-pick-directory'),
  fsReadTree: (payload) => ipcRenderer.invoke('fs-read-tree', payload),
  fsReadFile: (payload) => ipcRenderer.invoke('fs-read-file', payload),
  fsWriteFile: (payload) => ipcRenderer.invoke('fs-write-file', payload),
  fsCreateDir: (payload) => ipcRenderer.invoke('fs-create-dir', payload),
  fsCreateFile: (payload) => ipcRenderer.invoke('fs-create-file', payload),
  fsDelete: (payload) => ipcRenderer.invoke('fs-delete', payload),
  fsRename: (payload) => ipcRenderer.invoke('fs-rename', payload),
  fsCopy: (payload) => ipcRenderer.invoke('fs-copy', payload),
  fsExists: (payload) => ipcRenderer.invoke('fs-exists', payload),
  terminalCreate: (options) => ipcRenderer.invoke('terminal-create', options),
  terminalWrite: (payload) => ipcRenderer.invoke('terminal-write', payload),
  terminalResize: (payload) => ipcRenderer.invoke('terminal-resize', payload),
  terminalKill: (payload) => ipcRenderer.invoke('terminal-kill', payload),
  windowControls: {
    minimize: () => ipcRenderer.send('window-minimize'),
    maximize: () => ipcRenderer.send('window-maximize'),
    close: () => ipcRenderer.send('window-close'),
    toggleMaximize: () => ipcRenderer.send('window-toggle-maximize')
  },
  onTerminalData: (callback) => {
    if (typeof callback !== 'function') return () => { }
    const handler = (_event, data) => callback(data)
    ipcRenderer.on('terminal-data', handler)
    return () => ipcRenderer.removeListener('terminal-data', handler)
  },
  onTerminalExit: (callback) => {
    if (typeof callback !== 'function') return () => { }
    const handler = (_event, data) => callback(data)
    ipcRenderer.on('terminal-exit', handler)
    return () => ipcRenderer.removeListener('terminal-exit', handler)
  },
  //文件路径操作，获取绝对路径
  fileOperation: (relativePath) => {
    return ipcRenderer.invoke('copy-path', relativePath)
  },
  copyPath: (targetPath) => ipcRenderer.invoke('copy-path', targetPath),
  // 在本地资源管理器中显示/打开
  fsReveal: (options) => ipcRenderer.invoke('fs-reveal', options)
})
