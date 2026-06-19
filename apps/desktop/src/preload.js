const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('circl', {
  openFocusMode: () => ipcRenderer.invoke('open-focus-mode'),
  setDropReminder: (time) => ipcRenderer.invoke('set-drop-reminder', time),
  isDesktop: true,
})
