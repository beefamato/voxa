const assert = require('node:assert/strict');
const vm = require('node:vm');
const html = require('node:fs').readFileSync('index.html','utf8');
new vm.Script(html.split('<script>')[1].split('</script>')[0]);
let receive, timer, starts=0, stops=0, now=0;
const context = {
  macKeys:{MetaRight:"Right Command",AltRight:"Right Option"}, log(){}, watcher:null, phase:'idle', st:{cfg:{hands:true}},
  refreshMacMics:async()=>{}, performance:{now:()=>now},
  setTimeout:fn=>timer=fn, clearTimeout:()=>timer=null,
  start(){starts++;context.phase='rec'}, stop(){stops++;context.phase='idle'},
  D:{childProcess:{spawn:()=>({stdout:{on:(_,fn)=>receive=fn},on(){}})}}
};
vm.runInNewContext(html.slice(html.indexOf('function macWatcher'),html.indexOf('async function startWatcher'))+';macWatcher()',context);
receive('down\nup\n');
assert.equal(timer,null);
now=500;
receive('do'); receive('wn\n');timer();receive('up\n');
assert.deepEqual([starts,stops],[1,1]);
now=1500;
receive('down\nup\ndown\n');timer();receive('up\n');
assert.deepEqual([starts,stops],[2,1]);
receive('down\nup\n');
assert.deepEqual([starts,stops],[2,2]);

// Stale events from a previous shortcut must never start the microphone.
const stale=receive;
context.watcher=null;
context.st.cfg.macKey='AltRight';
vm.runInNewContext('macWatcher()',context);
stale('down\n');
assert.equal(timer,null);
assert.equal(context.st.cfg.holdKeys[0],'AltRight');
context.st.cfg.hands=false;
receive('down\nup\ndown\nup\n');
assert.equal(timer,null);
assert.deepEqual([starts,stops],[2,2]);

const text={st:{dict:[{from:'codex',to:'Codex'}],snips:[{trigger:'my link',text:'example.com'}]}};
vm.runInNewContext(html.slice(html.indexOf('const FILL='),html.indexOf("$('#testAI').onclick="))+
  html.slice(html.indexOf('const SMART='),html.indexOf('async function finish(')),text);
assert.equal(text.applyDict('hello codex'),'hello Codex');
assert.equal(text.applySnips('my link.'),'example.com');
assert.equal(text.basic('um hello world'),'Hello world.');
assert.equal(text.fixTokens(text.voiceCmds('First new line second new paragraph third').s),'First\nSecond\n\nThird');
assert.equal(text.voiceCmds('hello press enter.').enter,true);
assert.equal(text.voiceCmds('press enter later').enter,false);
assert(vm.runInNewContext("NEEDAI.test('Monday, actually Tuesday')",text));
assert(vm.runInNewContext("NEEDAI.test('one apples two pears')",text));

// Exercise permission and paste paths without touching the system clipboard.
async function checkMacBridge(){
  const handlers={};
  const calls=[];
  const win={};
  let focus=null,allowed=false;
  const electron={
    ipcMain:{handle:(name,fn)=>handlers[name]=fn,on(){}},
    systemPreferences:{
      getMediaAccessStatus:()=> 'denied',
      isTrustedAccessibilityClient:()=>allowed
    },
    BrowserWindow:class {
      static getFocusedWindow(){return focus}
      setAlwaysOnTop(){}
      setVisibleOnAllWorkspaces(){}
      setIgnoreMouseEvents(){}
      loadFile(){return Promise.resolve()}
    },
    Notification:class {
      static isSupported(){return true}
      constructor(options){this.options=options}
      on(){}
      show(){calls.push(this.options.body)}
    },
    shell:{openExternal:url=>calls.push(url)},
    clipboard:{writeText:value=>calls.push(value)}
  };
  const mock={module:{},__dirname,require:name=>{
    if(name==='electron')return electron;
    if(name==='child_process')return {execFile:(cmd,args,opts,done)=>{calls.push(cmd);done(null,'')}};
    return require(name)
  }};
  vm.runInNewContext(require('fs').readFileSync('mac.js','utf8'),mock);
  mock.module.exports(win,{});
  await handlers['mac.microphone']();
  await handlers['mac.settings']();
  assert(calls[0].endsWith('Privacy_Microphone'));
  assert(calls[1].endsWith('Privacy_Accessibility'));
  assert.match(await handlers['mac.paste'](null,'speech'),/⌘V/);
  assert.equal(calls.at(-1),'speech');
  allowed=true;
  focus=win;
  assert.match(await handlers['mac.paste'](null,'speech'),/Voxa is in front/);
  focus=null;
  assert.equal(await handlers['mac.paste'](null,'speech'),'');
  assert.equal(calls.at(-1),'/usr/bin/osascript');
  await handlers['mac.notify'](null,'Pasted 3 words');
  assert.equal(calls.at(-1),'Pasted 3 words');
}
checkMacBridge().catch(e=>{console.error(e);process.exitCode=1});
