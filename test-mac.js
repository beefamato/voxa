const assert = require('node:assert/strict');
const vm = require('node:vm');
const html = require('node:fs').readFileSync('index.html','utf8');
new vm.Script(html.split('<script>')[1].split('</script>')[0]);
let receive, timer, starts=0, stops=0, now=0;
const context = {
  log(){}, watcher:null, phase:'idle', st:{cfg:{hands:true}},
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
