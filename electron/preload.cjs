const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  ping: () => 'pong',
  runPython: (payload) => ipcRenderer.invoke('python-run', payload),
  startCmd: () => ipcRenderer.invoke('cmd-start'),
  sendCmdInput: (text) => ipcRenderer.invoke('cmd-input', text),
  stopCmd: () => ipcRenderer.invoke('cmd-stop'),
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
  //文件路径操作，获取绝对路径
  fileOperation: (relativePath) => {
    ipcRenderer.invoke('copy-path', relativePath)
  }
})
