// drives Edge via CDP: node t.mjs <script.js> 
import {spawn} from 'child_process';import fs from 'fs';import path from 'path';
const S=path.dirname(process.argv[1]);const port=9333+Math.floor(Math.random()*500);
const b=spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless=new','--remote-debugging-port='+port,'--user-data-dir='+S+'/prof'+port,'--window-size=1600,900','--enable-gpu','--ignore-gpu-blocklist','--allow-file-access-from-files','--no-first-run','about:blank'],{stdio:'ignore'});
const sl=m=>new Promise(r=>setTimeout(r,m));let ws;
for(let i=0;i<40;i++){try{const l=await(await fetch(`http://127.0.0.1:${port}/json`)).json();ws=l.find(x=>x.type=='page').webSocketDebuggerUrl;break}catch{await sl(250)}}
const w=new WebSocket(ws);await new Promise(r=>w.onopen=r);let id=0;const pend={};
w.onmessage=m=>{const d=JSON.parse(m.data);if(d.id)pend[d.id](d);else if(d.method=='Runtime.exceptionThrown')console.log('EXC',d.params.exceptionDetails.exception?.description);else if(d.method=='Runtime.consoleAPICalled')console.log('LOG',...d.params.args.map(a=>a.value??a.description))};
const send=(method,params={})=>new Promise(r=>{pend[++id]=r;w.send(JSON.stringify({id,method,params}))});
const ev=async e=>{const r=(await send('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true})).result;if(r.exceptionDetails)console.log('ERR',r.exceptionDetails.exception?.description);return r.result?.value};
const shot=async n=>{const r=await send('Page.captureScreenshot',{format:'jpeg',quality:82});fs.writeFileSync(S+'/'+n+'.jpg',Buffer.from(r.result.data,'base64'))};
await send('Runtime.enable');await send('Page.enable');await send('Emulation.setDeviceMetricsOverride',{width:1600,height:900,deviceScaleFactor:1,mobile:false});
await send('Page.navigate',{url:process.env.URL||new URL('../index.html',import.meta.url).href});await sl(3500);
try{await (await import('file:///'+path.resolve(process.argv[2]).replace(/\\/g,'/'))).default({ev,shot,sl,send})}catch(e){console.log(e)}
await send('Browser.close').catch(()=>{});b.kill();process.exit(0);
