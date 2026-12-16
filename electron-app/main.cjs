"use strict";

const { app, BrowserWindow, Menu, dialog, shell, session, desktopCapturer } = require("electron");
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const http = require("node:http");
const net = require("node:net");
const path = require("node:path");

const APP_NAME = "EVERYDAY";
const WINDOW_BG = "#06050e";
const GITHUB_URL = "https://github.com/richardbogdanwerner-svg/everyday-alpha";

let mainWindow = null;
let serverProcess = null;
let serverLog = "";
let appUrl = "";
let serverFailed = false;

app.setName(APP_NAME);

// One window only. A second launch focuses the window that is already open.
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
  });
  app.whenReady().then(main);
}

function findFreePort() {
  return new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.unref();
    probe.once("error", reject);
    probe.listen(0, "127.0.0.1", () => {
      const address = probe.address();
      const port = typeof address === "object" && address ? address.port : 0;
      probe.close(() => resolve(port));
    });
  });
}

function standaloneDir() {
  if (app.isPackaged) return path.join(process.resourcesPath, "web", "runtime");
  if (process.env.EVERYDAY_STANDALONE_DIR) return path.resolve(process.env.EVERYDAY_STANDALONE_DIR);
  return path.join(__dirname, "runtime");
}

function rememberLog(chunk) {
  serverLog = `${serverLog}${chunk.toString()}`.slice(-4000);
  if (process.env.EVERYDAY_DESKTOP_DEBUG) process.stderr.write(chunk);
}

function startServer(port) {
  const dir = standaloneDir();
  const entry = path.join(dir, "server.js");
  if (!fs.existsSync(entry)) {
    throw new Error(`The app files are missing. Expected server.js in ${dir}. Run "npm run desktop:build" first.`);
  }
  serverProcess = spawn(process.execPath, [entry], {
    cwd: dir,
    env: {
      ...process.env,
      ELECTRON_RUN_AS_NODE: "1",
      NODE_ENV: "production",
      NEXT_TELEMETRY_DISABLED: "1",
      HOSTNAME: "127.0.0.1",
      PORT: String(port),
    },
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true,
  });
  serverProcess.stdout.on("data", rememberLog);
  serverProcess.stderr.on("data", rememberLog);
  serverProcess.on("exit", (code) => {
    serverProcess = null;
    if (!serverFailed && code !== 0 && code !== null) {
      serverFailed = true;
      if (mainWindow) {
        dialog.showErrorBox(
          `${APP_NAME} could not start`,
          `The local app server stopped (code ${code}).\n\n${serverLog.trim().slice(-800)}`,
        );
      }
      app.quit();
    }
  });
}

function stopServer() {
  if (!serverProcess) return;
  const child = serverProcess;
  serverProcess = null;
  try {
    child.kill();
  } catch {
    // The process already stopped.
  }
}

function waitForServer(url, timeoutMs = 45000) {
  const started = Date.now();
  return new Promise((resolve, reject) => {
    const attempt = () => {
      if (serverProcess === null) {
        reject(new Error(`The local app server did not start.\n\n${serverLog.trim().slice(-800)}`));
        return;
      }
      const request = http.get(`${url}/api/health`, (response) => {
        response.resume();
        if (response.statusCode === 200) {
          resolve();
        } else {
          retry();
        }
      });
      request.on("error", retry);
      request.setTimeout(1500, () => request.destroy());
    };
    const retry = () => {
      if (Date.now() - started > timeoutMs) {
        reject(new Error(`The app took too long to start.\n\n${serverLog.trim().slice(-800)}`));
        return;
      }
      setTimeout(attempt, 250);
    };
    attempt();
  });
}

function appIcon() {
  return path.join(__dirname, "assets", "icon.png");
}

function buildMenu() {
  const isMac = process.platform === "darwin";
  const template = [
    ...(isMac
      ? [
          {
            label: APP_NAME,
            submenu: [
              { role: "about" },
              { type: "separator" },
              { role: "hide" },
              { role: "hideOthers" },
              { role: "unhide" },
              { type: "separator" },
              { role: "quit" },
            ],
          },
        ]
      : []),
    {
      label: "File",
      submenu: [isMac ? { role: "close" } : { role: "quit" }],
    },
    {
      label: "Edit",
      submenu: [
        { role: "undo" },
        { role: "redo" },
        { type: "separator" },
        { role: "cut" },
        { role: "copy" },
        { role: "paste" },
        { role: "selectAll" },
      ],
    },
    {
      label: "View",
      submenu: [
        { role: "reload" },
        { role: "forceReload" },
        { type: "separator" },
        { role: "resetZoom" },
        { role: "zoomIn" },
        { role: "zoomOut" },
        { type: "separator" },
        { role: "togglefullscreen" },
      ],
    },
    {
      label: "Help",
      submenu: [
        {
          label: "EVERYDAY on GitHub",
          click: () => {
            void shell.openExternal(GITHUB_URL);
          },
        },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 380,
    minHeight: 560,
    show: false,
    title: APP_NAME,
    backgroundColor: WINDOW_BG,
    icon: appIcon(),
    autoHideMenuBar: process.platform !== "darwin",
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: true,
    },
  });

  mainWindow.once("ready-to-show", () => mainWindow && mainWindow.show());
  mainWindow.on("closed", () => {
    mainWindow = null;
  });

  // Links to other sites open in the normal browser. The app stays on its own pages.
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url) && !url.startsWith(appUrl)) {
      void shell.openExternal(url);
    }
    return { action: "deny" };
  });
  mainWindow.webContents.on("will-navigate", (event, target) => {
    if (!appUrl) return;
    try {
      const destination = new URL(target);
      const home = new URL(appUrl);
      if (destination.origin !== home.origin) {
        event.preventDefault();
        if (/^https?:$/.test(destination.protocol)) void shell.openExternal(target);
      }
    } catch {
      event.preventDefault();
    }
  });
}

async function main() {
  buildMenu();

  // Allow the built-in tools (microphone for the screen recorder) to ask for access.
  const allowedPermissions = new Set(["media", "display-capture", "clipboard-sanitized-write"]);
  session.defaultSession.setPermissionRequestHandler((_webContents, permission, callback) => {
    callback(allowedPermissions.has(permission));
  });
  session.defaultSession.setPermissionCheckHandler((_webContents, permission) => allowedPermissions.has(permission));
  session.defaultSession.setDisplayMediaRequestHandler((_request, callback) => {
    desktopCapturer.getSources({ types: ["screen"] }).then((sources) => {
      callback({ video: sources[0] });
    }).catch(() => callback({}));
  });

  const port = await findFreePort();
  appUrl = `http://127.0.0.1:${port}`;

  createWindow();
  if (mainWindow) {
    await mainWindow.loadFile(path.join(__dirname, "loading.html"));
  }

  try {
    startServer(port);
    await waitForServer(appUrl);
  } catch (error) {
    serverFailed = true;
    stopServer();
    dialog.showErrorBox(`${APP_NAME} could not start`, (error && error.message) || String(error));
    app.quit();
    return;
  }

  if (mainWindow) {
    await mainWindow.loadURL(appUrl);
  }
}

app.on("window-all-closed", () => {
  app.quit();
});

app.on("before-quit", () => {
  stopServer();
});

app.on("will-quit", () => {
  stopServer();
});
