import { app, BrowserWindow, screen } from 'electron';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const WINDOW_SIZE = 240;
const POSITION_FILE = 'window-position.json';

type WindowPosition = {
  x: number;
  y: number;
};

let mainWindow: BrowserWindow | null = null;

function positionFilePath(): string {
  return join(app.getPath('userData'), POSITION_FILE);
}

function isUsablePosition(position: WindowPosition): boolean {
  const displays = screen.getAllDisplays();

  return displays.some((display) => {
    const { x, y, width, height } = display.workArea;
    return (
      position.x >= x - WINDOW_SIZE + 40 &&
      position.x <= x + width - 40 &&
      position.y >= y - WINDOW_SIZE + 40 &&
      position.y <= y + height - 40
    );
  });
}

function readSavedPosition(): WindowPosition | undefined {
  const filePath = positionFilePath();

  if (!existsSync(filePath)) {
    return undefined;
  }

  try {
    const data = JSON.parse(readFileSync(filePath, 'utf8')) as Partial<WindowPosition>;

    if (typeof data.x !== 'number' || typeof data.y !== 'number') {
      return undefined;
    }

    const position = { x: Math.round(data.x), y: Math.round(data.y) };
    return isUsablePosition(position) ? position : undefined;
  } catch {
    return undefined;
  }
}

function saveWindowPosition(window: BrowserWindow): void {
  if (window.isDestroyed()) {
    return;
  }

  const { x, y } = window.getBounds();
  writeFileSync(positionFilePath(), JSON.stringify({ x, y }, null, 2));
}

function createWindow(): void {
  const savedPosition = readSavedPosition();

  mainWindow = new BrowserWindow({
    width: WINDOW_SIZE,
    height: WINDOW_SIZE,
    minWidth: WINDOW_SIZE,
    minHeight: WINDOW_SIZE,
    maxWidth: WINDOW_SIZE,
    maxHeight: WINDOW_SIZE,
    x: savedPosition?.x,
    y: savedPosition?.y,
    frame: false,
    transparent: true,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    alwaysOnTop: true,
    hasShadow: false,
    show: false,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: join(__dirname, '../preload/index.mjs'),
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.setAlwaysOnTop(true, 'floating');

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  mainWindow.on('moved', () => {
    if (mainWindow) {
      saveWindowPosition(mainWindow);
    }
  });

  mainWindow.on('close', () => {
    if (mainWindow) {
      saveWindowPosition(mainWindow);
    }
  });

  if (process.env.ELECTRON_RENDERER_URL) {
    void mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL);
  } else {
    void mainWindow.loadFile(join(__dirname, '../renderer/index.html'));
  }
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
