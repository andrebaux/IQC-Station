const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('IQC', {
  save:       (data)             => ipcRenderer.invoke('iqc-save', data),
  load:       ()                 => ipcRenderer.invoke('iqc-load'),
  openFolder: ()                 => ipcRenderer.invoke('iqc-open-folder'),
  export:     (filename, content)=> ipcRenderer.invoke('iqc-export', filename, content),
  import:     ()                 => ipcRenderer.invoke('iqc-import'),
  isElectron: true
});
