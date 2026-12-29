const { contextBridge, ipcRenderer, shell, webFrame } = require('electron');
const fs = require('fs'), path = require('path');
const docs = process.argv.find(a => a.startsWith('--docs=')).slice(7);
const dir = path.join(docs, 'SkinEditor');
const langDir = path.join(dir, 'lang');
const file = name => path.join(dir, path.basename(name) + '.png');
const ensure = () => fs.mkdirSync(dir, { recursive: true });
contextBridge.exposeInMainWorld('disk', {
  list: () => { ensure(); return fs.readdirSync(dir).filter(f => f.toLowerCase().endsWith('.png'))
    .map(f => ({ name: f.slice(0, -4), time: fs.statSync(path.join(dir, f)).mtimeMs }))
    .sort((a, b) => b.time - a.time).map(f => f.name); },
  read: name => 'data:image/png;base64,' + fs.readFileSync(file(name)).toString('base64'),
  write: (name, url) => { ensure(); fs.writeFileSync(file(name), Buffer.from(url.split(',')[1], 'base64')); },
  remove: name => ipcRenderer.invoke('remove', name),
  folder: () => { ensure(); shell.openPath(dir); },
  zoom: factor => webFrame.setZoomFactor(factor),
  // Переводы: JSON-файлы в «Документы/SkinEditor/lang»
  langs: keys => {
    fs.mkdirSync(langDir, { recursive: true });
    const sample = { _name: 'My language' };
    for (const k of keys) sample[k] = k;
    fs.writeFileSync(path.join(langDir, '_template.json'), JSON.stringify(sample, null, 2));
    const all = {};
    for (const f of fs.readdirSync(langDir)) {
      if (!f.endsWith('.json') || f.startsWith('_')) continue;
      try { all[f.slice(0, -5)] = JSON.parse(fs.readFileSync(path.join(langDir, f), 'utf8').replace(/^\uFEFF/, '')); } catch {}
    }
    return all;
  },
  langFolder: () => shell.openPath(langDir)
});
