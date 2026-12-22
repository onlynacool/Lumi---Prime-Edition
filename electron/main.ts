import { app, BrowserWindow, ipcMain, dialog, protocol, nativeImage } from 'electron';
import path from 'path';
import fs from 'fs';
import Store from 'electron-store';
import { startPet } from './pet';
import { scanFolderForSongs, readArtwork } from './scanner';

const store = new Store({ name: 'lumi-data' });

// ---------- Windows application identity + thumbnail media controls ----------
if (process.platform === 'win32') {
  app.setAppUserModelId('com.lumi.player');
}
app.setName('Lumi');

let isPlaybackActive = false;

function taskbarIcon(name: 'previous' | 'play' | 'pause' | 'next') {
  const candidates = [
    path.join(app.getAppPath(), 'public', 'taskbar', `${name}.png`),
    path.join(app.getAppPath(), 'dist', 'taskbar', `${name}.png`),
    path.join(process.resourcesPath, 'app.asar', 'dist', 'taskbar', `${name}.png`),
    path.join(process.resourcesPath, 'dist', 'taskbar', `${name}.png`),
  ];
  const iconPath = candidates.find(candidate => fs.existsSync(candidate));
  return iconPath ? nativeImage.createFromPath(iconPath) : nativeImage.createEmpty();
}

function sendTaskbarAction(action: 'previous' | 'playPause' | 'next') {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  mainWindow.webContents.send('lumi:taskbar-control', action);
}

function updateThumbarButtons() {
  if (process.platform !== 'win32' || !mainWindow || mainWindow.isDestroyed()) return;

  mainWindow.setThumbarButtons([
    { tooltip: 'Previous', icon: taskbarIcon('previous'), click: () => sendTaskbarAction('previous') },
    {
      tooltip: isPlaybackActive ? 'Pause' : 'Play',
      icon: taskbarIcon(isPlaybackActive ? 'pause' : 'play'),
      click: () => sendTaskbarAction('playPause')
    },
    { tooltip: 'Next', icon: taskbarIcon('next'), click: () => sendTaskbarAction('next') },
  ]);

  mainWindow.setThumbnailToolTip('Lumi — Your Music Companion');
}


let mainWindow: BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    icon: path.join(__dirname, '../public/icon.ico'),
    width: 1320,
    height: 840,
    minWidth: 940,
    minHeight: 620,
    frame: false,
    titleBarStyle: "hidden",
    titleBarOverlay: false,
    transparent: false,
    hasShadow: true,
    backgroundColor: '#050505',
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  startPet(mainWindow);
  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
    updateThumbarButtons();
  });

  const devServerUrl = process.env.VITE_DEV_SERVER_URL;
  if (devServerUrl) {
    mainWindow.loadURL(devServerUrl);
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

// Custom protocol so local files can be streamed straight into an <audio> element
// (with proper range/seek support) without ever touching nodeIntegration in the renderer.
function registerLumiFileProtocol() {
  protocol.registerFileProtocol('lumi-file', (request, callback) => {
    try {
      const url = new URL(request.url);
      // On Windows this yields something like "/C:/Users/.../song.mp3"
      let decodedPath = decodeURIComponent(url.pathname);
      if (/^\/[a-zA-Z]:/.test(decodedPath)) decodedPath = decodedPath.slice(1);
      callback({ path: decodedPath });
    } catch (err) {
      console.error('lumi-file protocol error', err);
      callback({ error: -6 /* net::ERR_FILE_NOT_FOUND */ });
    }
  });
}

app.whenReady().then(() => {
  if (process.platform === 'win32') {
    app.setAppUserModelId('com.lumi.player');
  }
  app.setName('Lumi');
  registerLumiFileProtocol();
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

// ---------- IPC: folder picking & scanning (replaces LumiAudio.pickFolder/scanFolder) ----------

ipcMain.handle('lumi:pickFolder', async () => {
  if (!mainWindow) throw new Error('No window');
  const result = await dialog.showOpenDialog(mainWindow, { properties: ['openDirectory'] });
  if (result.canceled || result.filePaths.length === 0) {
    throw new Error('Folder selection cancelled');
  }
  const folderPath = result.filePaths[0];
  return { uri: folderPath, name: path.basename(folderPath) };
});

ipcMain.handle('lumi:scanFolder', async (_e, { uri }: { uri: string }) => {
  const songs = await scanFolderForSongs(uri);
  return { songs };
});

ipcMain.handle('lumi:verifyFolderAccess', async (_e, { uri }: { uri: string }) => {
  return { valid: fs.existsSync(uri) };
});

ipcMain.handle('lumi:getArtwork', async (_e, { uri }: { uri: string }) => {
  const cover = await readArtwork(uri);
  return { cover };
});

// ---------- IPC: key/value store (replaces @capacitor/preferences) ----------

ipcMain.handle('lumi:storeGet', (_e, key: string) => (store.get(key) as string | undefined) ?? null);
ipcMain.handle('lumi:storeSet', (_e, key: string, value: string) => {
  store.set(key, value);
});
ipcMain.handle('lumi:storeRemove', (_e, key: string) => {
  store.delete(key);
});

// ---------- IPC: default album artwork discovery ----------

ipcMain.handle('lumi:listDefaultArt', async () => {
  const candidates = [
    path.join(app.getAppPath(), 'public', 'default album'),
    path.join(app.getAppPath(), 'dist', 'default album'),
    path.join(process.resourcesPath, 'app.asar', 'dist', 'default album'),
    path.join(process.resourcesPath, 'dist', 'default album'),
  ];

  const artworkDir = candidates.find((candidate) => fs.existsSync(candidate));

  if (!artworkDir) {
    console.warn('Default album artwork directory not found.', candidates);
    return { files: [] };
  }

  const supported = new Set(['.jpg', '.jpeg', '.png', '.gif', '.webp']);

  const files = fs
    .readdirSync(artworkDir, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isFile() &&
        supported.has(path.extname(entry.name).toLowerCase())
    )
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  return { files };
});



// ---------- IPC: synchronize Windows thumbnail Play/Pause state ----------
ipcMain.on('lumi:playback-state', (_event, isPlaying: boolean) => {
  isPlaybackActive = Boolean(isPlaying);
  updateThumbarButtons();
});

// ---------- IPC: titlebar button clicks ----------

ipcMain.handle("window:minimize", () => {
    BrowserWindow.getFocusedWindow()?.minimize();
});

ipcMain.handle("window:maximize", () => {
    const win = BrowserWindow.getFocusedWindow();

    if (!win) return;

    if (win.isMaximized()) {
        win.unmaximize();
    } else {
        win.maximize();
    }
});

ipcMain.handle("window:close", () => {
    BrowserWindow.getFocusedWindow()?.close();
});