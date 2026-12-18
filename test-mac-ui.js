const {app,BrowserWindow,ipcMain}=require('electron');
const path=require('path');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const scratch=fs.mkdtempSync(path.join(app.getPath('temp'),'voxa-ui-'));
app.setPath('userData',scratch);
app.on('quit',()=>fs.rmSync(scratch,{recursive:true,force:true}));
app.whenReady().then(async()=>{
const root=process.cwd();
const main=new BrowserWindow({show:false, webPreferences:{preload:path.join(root,'preload.js'),sandbox:false,contextIsolation:false}});
const failures=[];
main.webContents.on('console-message',(_,level,msg)=>{if(level===3&&!msg.includes('Failed to load resource'))failures.push(msg)});
let selected;
ipcMain.handle('spawn',(_,cmd,args)=>{selected=args[0];return 42});
for(const [name,value] of Object.entries({'os.platform':'darwin','os.homedir':'/tmp','fs.mkdir':true,'fs.readFile':'{}','proc.kill':true,'fs.writeFile':true})) ipcMain.handle(name,()=>value);
require(path.join(root,'mac.js'))(main,{setTitle(){}});
await main.loadFile(path.join(root,'index.html'));
const js=src=>main.webContents.executeJavaScript(src);
await new Promise(r=>setTimeout(r,550));
const result=await js(`[document.querySelector('#macKey').value,document.querySelector('#macKey').options.length,document.querySelector('#indicator').checked,document.querySelector('#perms').textContent]`);
console.log(result,failures);
assert.deepEqual(result.slice(0,3),['MetaRight',6,true]);
assert(result[3].includes('Microphone'));
assert.deepEqual(failures,[]);
await js("document.querySelector('#macKey').value='AltRight';document.querySelector('#macKey').dispatchEvent(new Event('change'));true");
await new Promise(r=>setTimeout(r,100));
assert.equal(selected,'AltRight');
const hud=BrowserWindow.getAllWindows().find(w=>w!==main);
for(const state of ['rec','busy','idle']){
ipcMain.emit('recording',null,state,true);
await new Promise(r=>setTimeout(r,200));
assert.equal(hud.isVisible(),state!=='idle');
if(state!=='idle')assert.equal(await hud.webContents.executeJavaScript('document.body.className'),state);
assert(!hud.isFocused());
}
ipcMain.emit('recording',null,'rec',false);
assert(!hud.isVisible());
assert.deepEqual(failures,[]);
console.log('Overlay smoke test passed');
app.exit(0);
}).catch(e=>{console.error(e);app.exit(1)})
