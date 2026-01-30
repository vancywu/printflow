const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  ping: () => 'pong',
  runPython: (payload) => ipcRenderer.invoke('python-run', payload),
  writeTempFile: (payload) => ipcRenderer.invoke('tempfile-write', payload),
  deleteTempFile: (payload) => ipcRenderer.invoke('tempfile-delete', payload),
  getPythonLibsPath: () => ipcRenderer.invoke('python-libs-path'),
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
})
