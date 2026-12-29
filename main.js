const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path'), fs = require('fs');
// Удаление: в корзину, а если не вышло, то в папку «Удалённые»
ipcMain.handle('remove', async (_, name) => {
  const dir = path.join(app.getPath('documents'), 'SkinEditor');
  const file = path.join(dir, path.basename(name) + '.png');
  try { await shell.trashItem(file); }
  catch {
    const bin = path.join(dir, 'Удалённые');
    fs.mkdirSync(bin, { recursive: true });
    fs.renameSync(file, path.join(bin, path.basename(name) + ' ' + Date.now() + '.png'));
  }
});
app.whenReady().then(() => {
  const win = new BrowserWindow({ width: 1100, height: 880, autoHideMenuBar: true, backgroundColor: '#131518',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), sandbox: false,
      additionalArguments: ['--docs=' + app.getPath('documents')] } });
  win.loadFile('index.html');
});
app.on('window-all-closed', () => app.quit());
