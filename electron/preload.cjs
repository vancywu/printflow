const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  ping: () => 'pong',
  runPython: (payload) => ipcRenderer.invoke('python-run', payload),
  startCmd: () => ipcRenderer.invoke('cmd-start'),
  sendCmdInput: (text) => ipcRenderer.invoke('cmd-input', text),
  stopCmd: () => ipcRenderer.invoke('cmd-stop'),
  windowControls: {
    minimize: () => ipcRenderer.send('window-minimize'),
    maximize: () => ipcRenderer.send('window-maximize'),
    close: () => ipcRenderer.send('window-close'),
    toggleMaximize: () => ipcRenderer.send('window-toggle-maximize')
  },
  onCmdData: (callback) => {
    if (typeof callback !== 'function') return () => { }
    const handler = (_event, data) => callback(data)
    ipcRenderer.on('cmd-data', handler)
    return () => ipcRenderer.removeListener('cmd-data', handler)
  },
  onCmdExit: (callback) => {
    if (typeof callback !== 'function') return () => { }
    const handler = (_event, data) => callback(data)
    ipcRenderer.on('cmd-exit', handler)
    return () => ipcRenderer.removeListener('cmd-exit', handler)
  },
})
