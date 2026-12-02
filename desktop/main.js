const { app, BrowserWindow, ipcMain, dialog, shell, Menu } = require('electron');
const path = require('path');
const fs   = require('fs');

function getDataFile() {
  const dir = app.getPath('userData');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, 'data.json');
}

// ── IPC HANDLERS ────────────────────────────────────────────────────────────
ipcMain.handle('iqc-save', (e, data) => {
  try {
    fs.writeFileSync(getDataFile(), JSON.stringify(data), 'utf8');
    return { ok: true };
  } catch(err) {
    return { ok: false, error: err.message };
  }
});

ipcMain.handle('iqc-load', () => {
  try {
    const f = getDataFile();
    if (fs.existsSync(f)) return { ok: true, data: JSON.parse(fs.readFileSync(f, 'utf8')) };
    return { ok: true, data: null };
  } catch(err) {
    return { ok: false, error: err.message };
  }
});

ipcMain.handle('iqc-open-folder', () => shell.openPath(path.dirname(getDataFile())));

ipcMain.handle('iqc-export', async (e, filename, content) => {
  const { filePath, canceled } = await dialog.showSaveDialog({
    defaultPath: filename,
    filters: [{ name: 'JSON', extensions: ['json'] }]
  });
  if (canceled || !filePath) return { ok: false };
  fs.writeFileSync(filePath, content, 'utf8');
  return { ok: true };
});

ipcMain.handle('iqc-import', async () => {
  const { filePaths, canceled } = await dialog.showOpenDialog({
    filters: [{ name: 'JSON', extensions: ['json'] }],
    properties: ['openFile', 'multiSelections']
  });
  if (canceled || !filePaths.length) return { ok: false, files: [] };
  const files = filePaths.map(fp => {
    try { return { ok: true, content: fs.readFileSync(fp, 'utf8') }; }
    catch(e) { return { ok: false }; }
  }).filter(f => f.ok).map(f => f.content);
  return { ok: true, files };
});

// ── WINDOW ─────────────────────────────────────────────────────────────────
let win;
function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 860, minWidth: 900, minHeight: 600,
    title: 'IQC Station Tester',
    icon: path.join(__dirname, 'assets', process.platform === 'win32' ? 'icon.ico' : 'icon.png'),
    webPreferences: {
      preload:          path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration:  false,
      sandbox:          false
    },
    backgroundColor: '#F5F4EE',
    show: false
  });
  win.loadFile('app.html');
  win.once('ready-to-show', () => win.show());
  win.on('closed', () => { win = null; });
  buildMenu();
}

function buildMenu() {
  const isMac = process.platform === 'darwin';
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    ...(isMac ? [{ label: app.name, submenu: [{ role: 'about' }, { type: 'separator' }, { role: 'quit' }] }] : []),
    { label: 'File', submenu: [
      { label: 'Open Data Folder', click: () => shell.openPath(path.dirname(getDataFile())) },
      { type: 'separator' },
      isMac ? { role: 'close' } : { role: 'quit', label: 'Exit' }
    ]},
    { label: 'View', submenu: [
      { role: 'reload' }, { type: 'separator' },
      { role: 'resetZoom' }, { role: 'zoomIn' }, { role: 'zoomOut' },
      { type: 'separator' }, { role: 'togglefullscreen' }
    ]},
    { label: 'Help', submenu: [
      { label: 'Open Data Folder', click: () => shell.openPath(path.dirname(getDataFile())) },
      { type: 'separator' },
      { label: 'About', click: () => dialog.showMessageBox(win, {
        type: 'info', title: 'IQC Station Tester',
        message: 'IQC Station Tester v1.0.0',
        detail: 'Data file:\n' + getDataFile(), buttons: ['OK']
      })}
    ]}
  ]));
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
