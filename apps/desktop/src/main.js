const { app, BrowserWindow, Tray, Menu, Notification, nativeImage, ipcMain, shell } = require('electron')
const path = require('path')
const Store = require('electron-store')

const store = new Store()
const WEB_URL = process.env.CIRCL_WEB_URL || 'https://circl.app'
const IS_DEV = process.env.NODE_ENV === 'development'

let mainWindow = null
let focusWindow = null
let tray = null

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#1A1A2E',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    icon: path.join(__dirname, '..', 'assets', 'icon.png'),
  })

  mainWindow.loadURL(IS_DEV ? 'http://localhost:3000' : WEB_URL)

  mainWindow.on('closed', () => { mainWindow = null })

  // Open external links in the default browser, not Electron
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })
}

function createFocusWindow() {
  if (focusWindow) {
    focusWindow.focus()
    return
  }

  focusWindow = new BrowserWindow({
    width: 320,
    height: 600,
    resizable: false,
    titleBarStyle: 'hidden',
    backgroundColor: '#1A1A2E',
    alwaysOnTop: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  focusWindow.loadURL((IS_DEV ? 'http://localhost:3000' : WEB_URL) + '/app/focus')
  focusWindow.on('closed', () => { focusWindow = null })
}

function createTray() {
  const icon = nativeImage.createFromPath(path.join(__dirname, '..', 'assets', 'tray-icon.png'))
  tray = new Tray(icon.resize({ width: 16, height: 16 }))

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Open CIRCL',
      click: () => {
        if (mainWindow) mainWindow.show()
        else createMainWindow()
      },
    },
    {
      label: 'Focus Mode',
      click: () => createFocusWindow(),
    },
    { type: 'separator' },
    {
      label: 'Post daily drop',
      click: () => {
        if (!mainWindow) createMainWindow()
        mainWindow?.webContents.loadURL((IS_DEV ? 'http://localhost:3000' : WEB_URL) + '/app/drop/new')
        mainWindow?.show()
      },
    },
    { type: 'separator' },
    { label: 'Quit CIRCL', click: () => app.quit() },
  ])

  tray.setToolTip('CIRCL')
  tray.setContextMenu(contextMenu)
  tray.on('double-click', () => {
    if (mainWindow) mainWindow.show()
    else createMainWindow()
  })
}

function scheduleDropReminder() {
  const dropTime = store.get('dropReminderTime', '19:00')
  const [hours, minutes] = dropTime.split(':').map(Number)

  const now = new Date()
  const reminder = new Date()
  reminder.setHours(hours, minutes, 0, 0)
  if (reminder <= now) reminder.setDate(reminder.getDate() + 1)

  const delay = reminder - now
  setTimeout(() => {
    const notification = new Notification({
      title: 'CIRCL — time to drop ⭕',
      body: 'Your circle is waiting for your daily check-in.',
      icon: path.join(__dirname, '..', 'assets', 'icon.png'),
    })
    notification.on('click', () => {
      if (!mainWindow) createMainWindow()
      mainWindow?.webContents.loadURL((IS_DEV ? 'http://localhost:3000' : WEB_URL) + '/app/drop/new')
      mainWindow?.show()
    })
    notification.show()
    scheduleDropReminder() // Schedule for tomorrow
  }, delay)
}

app.whenReady().then(() => {
  createMainWindow()
  createTray()
  scheduleDropReminder()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow()
  })
})

app.on('window-all-closed', () => {
  // Keep app alive in tray on Windows/Linux (not macOS)
  if (process.platform === 'darwin') app.quit()
})

ipcMain.handle('open-focus-mode', () => createFocusWindow())
ipcMain.handle('set-drop-reminder', (_, time) => {
  store.set('dropReminderTime', time)
  scheduleDropReminder()
})
