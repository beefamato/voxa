const {app, BrowserWindow, ipcMain, Notification, screen, shell, systemPreferences, clipboard} = require('electron');
const {execFile} = require('child_process');
const run = require('util').promisify(execFile);

function access() {
  return {
    'full-access': 'granted', // local storage bridge, independent of OS permissions
    microphone: systemPreferences.getMediaAccessStatus('microphone'),
    paste: systemPreferences.isTrustedAccessibilityClient(false) ? 'granted' : 'needs approval'
  };
}

function panel() {
  const hud = new BrowserWindow({
    width: 164, height: 44, show: false, frame: false, transparent: true,
    resizable: false, focusable: false, hasShadow: false, skipTaskbar: true,
    webPreferences: {sandbox: true, contextIsolation: true, nodeIntegration: false}
  });
  hud.setAlwaysOnTop(true, 'floating');
  hud.setVisibleOnAllWorkspaces(true, {visibleOnFullScreen: true, skipTransformProcessType: true});
  hud.setIgnoreMouseEvents(true);
  const ready = hud.loadFile(require('path').join(__dirname, 'indicator.html'));
  let revision = 0;
  return async (phase, enabled) => {
    const current = ++revision;
    if (!enabled || phase === 'idle') return hud.hide();
    await ready;
    if (current !== revision || hud.isDestroyed()) return;
    const area = screen.getDisplayNearestPoint(screen.getCursorScreenPoint()).workArea;
    hud.setPosition(Math.round(area.x + (area.width - 164) / 2), area.y + area.height - 68);
    await hud.webContents.executeJavaScript(phase === 'rec'
      ? "document.body.className='rec'" : "document.body.className='busy'");
    if (current === revision && !hud.isDestroyed()) hud.showInactive();
  };
}

module.exports = function attachMac(win, tray) {
  const show = panel();
  ipcMain.on('recording', (_, phase, enabled = true) => {
    tray.setTitle(phase === 'rec' ? '● REC' : phase === 'busy' ? '…' : '');
    show(phase, enabled).catch(console.error);
  });
  ipcMain.handle('mac.access', access);
  ipcMain.handle('mac.microphone', async () => {
    if (access().microphone === 'not-determined') await systemPreferences.askForMediaAccess('microphone');
    else if (access().microphone !== 'granted')
      await shell.openExternal('x-apple.systempreferences:com.apple.preference.security?Privacy_Microphone');
    return access();
  });
  ipcMain.handle('mac.settings', () =>
    shell.openExternal('x-apple.systempreferences:com.apple.preference.security?Privacy_Accessibility'));
  ipcMain.handle('mac.notify', (_, body) => {
    if (!Notification.isSupported()) return false;
    const note = new Notification({title:'Voxa', body, silent:true});
    note.on('click', () => {win.show();win.focus()});
    note.show();
    return true;
  });
  ipcMain.handle('mac.paste', async (_, text) => {
    clipboard.writeText(text);
    if (BrowserWindow.getFocusedWindow() === win)
      return 'Voxa is in front. Switch to your document and press ⌘V.';
    if (access().paste !== 'granted')
      return 'Press ⌘V or enable Voxa in Device Control and Data Access.';
    try {
      await run('/usr/bin/osascript', ['-e','tell application "System Events" to keystroke "v" using command down'],{timeout:8000});
      return '';
    } catch {
      return 'Press ⌘V. Check Voxa’s Device Control and Automation permissions.';
    }
  });
};
