import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('lumiAPI', {
  pickFolder: () => ipcRenderer.invoke('lumi:pickFolder'),
  scanFolder: (uri: string) => ipcRenderer.invoke('lumi:scanFolder', { uri }),
  verifyFolderAccess: (uri: string) => ipcRenderer.invoke('lumi:verifyFolderAccess', { uri }),
  getArtwork: (uri: string) => ipcRenderer.invoke('lumi:getArtwork', { uri }),
  storeGet: (key: string) => ipcRenderer.invoke('lumi:storeGet', key),
  storeSet: (key: string, value: string) => ipcRenderer.invoke('lumi:storeSet', key, value),
  storeRemove: (key: string) => ipcRenderer.invoke('lumi:storeRemove', key),
  listDefaultArt: (): Promise<{ files: string[] }> =>
    ipcRenderer.invoke('lumi:listDefaultArt'),

  petState: (state:unknown) => ipcRenderer.send('pet:state', state),
  onTaskbarControl: (
    callback: (action: 'previous' | 'playPause' | 'next' | 'shuffle' | 'repeat') => void
  ) => {
    const listener = (
      _event: Electron.IpcRendererEvent,
      action: 'previous' | 'playPause' | 'next' | 'shuffle' | 'repeat'
    ) => callback(action);

    ipcRenderer.on('lumi:taskbar-control', listener);
    return () => ipcRenderer.removeListener('lumi:taskbar-control', listener);
  },
});

contextBridge.exposeInMainWorld("electronWindow", {

    minimize: () =>
        ipcRenderer.invoke("window:minimize"),

    maximize: () =>
        ipcRenderer.invoke("window:maximize"),

    close: () =>
        ipcRenderer.invoke("window:close"),

});

// Report the real HTML media state so the taskbar button changes Play <-> Pause.
window.addEventListener('DOMContentLoaded', () => {
  const report = (playing: boolean) =>
    ipcRenderer.send('lumi:playback-state', playing);

  document.addEventListener('play', event => {
    if (event.target instanceof HTMLMediaElement) report(true);
  }, true);

  document.addEventListener('pause', event => {
    if (event.target instanceof HTMLMediaElement) report(false);
  }, true);

  document.addEventListener('ended', event => {
    if (event.target instanceof HTMLMediaElement) report(false);
  }, true);
});
