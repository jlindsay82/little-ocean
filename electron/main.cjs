const { app, BrowserWindow, session } = require('electron');
const path = require('node:path');
function createWindow() {
  const win = new BrowserWindow({
    width: 900,
    height: 900,
    minWidth: 380,
    minHeight: 520,
    title: 'Little Ocean',
    backgroundColor: '#071b39',
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      autoplayPolicy: 'no-user-gesture-required',
    },
  });
  win.webContents.setWindowOpenHandler(() => {return { action: 'deny' }});
  win.webContents.on('will-navigate', (event) => {return event.preventDefault()});
  win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
}
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const win = BrowserWindow.getAllWindows()[0];
    if (win) {
      if (win.isMinimized()) win.restore();
      win.focus();
    }
  });
  app.whenReady().then(() => {
    session.defaultSession.setPermissionRequestHandler((_contents, _permission, callback) =>
      {return callback(false)},
    );
    createWindow();
    app.on('activate', () => {
      if (!BrowserWindow.getAllWindows().length) createWindow();
    });
  });
  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
