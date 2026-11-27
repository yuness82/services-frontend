// Isolated component visual fixtures only, no real identity, API grants or database access.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
const WebSocket=require('ws');
const database=process.argv.includes('--workflow-db');
const workflow=database || process.argv.includes('--workflow');
const admin=process.argv.includes('--loan-admin');
const out=path.resolve(__dirname,workflow?'../docs/workflow-screenshots':admin?'../docs/loan-admin-screenshots':'../../docs/audit/uiux01-screenshots');fs.mkdirSync(out,{recursive:true});
let socket,nextId=0;const pending=new Map();
async function command(method,params={}){
 if(!socket){
 const tabs=await (await fetch('http://127.0.0.1:9224/json/list')).json();
 const tab=tabs.find(t=>t.type==='page'&&/^http:\/\/localhost:9876\//.test(t.url));if(!tab)throw Error('ISOLATED_KARMA_TAB_MISSING');
 socket=new WebSocket(tab.webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{socket.once('open',resolve);socket.once('error',reject);});
 socket.on('message',raw=>{const r=JSON.parse(raw),p=pending.get(r.id);if(p){pending.delete(r.id);clearTimeout(p.timer);r.error?p.reject(Error(r.error.message)):p.resolve(r.result);}});
 }
 return new Promise((resolve,reject)=>{const id=++nextId,timer=setTimeout(()=>{pending.delete(id);reject(Error('CDP_TIMEOUT'));},10000);pending.set(id,{resolve,reject,timer});socket.send(JSON.stringify({id,method,params}));});
}
const server=http.createServer(async(req,res)=>{
 res.setHeader('Access-Control-Allow-Origin','http://localhost:9876');
 try{
  if(req.headers.origin!=='http://localhost:9876'||req.socket.remoteAddress!=='127.0.0.1')throw Error('TEST_ORIGIN_REQUIRED');
  const url=new URL(req.url,'http://127.0.0.1:63843');
  if(url.pathname==='/viewport'){
   const width=Number(url.searchParams.get('width'));if(![1440,768,390].includes(width))throw Error('WIDTH_NOT_ALLOWED');
   await command('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});
   // The Karma parent header otherwise adds a scrollbar and reduces its test iframe by 15px.
   await command('Runtime.evaluate',{expression:"document.documentElement.style.overflow='hidden';document.body.style.overflow='hidden';if(document.querySelector('iframe#context'))Object.assign(document.querySelector('iframe#context').style,{position:'fixed',inset:'0',width:'100vw',height:'100vh',border:'0',zIndex:'100'})"});
  }else if(url.pathname==='/capture'){
   const name=url.searchParams.get('name');if(!/^[a-z-]{1,60}$/.test(name))throw Error('INVALID_CAPTURE_NAME');
   const result=await command('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});if(!process.argv.includes('--check-only'))fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(result.data,'base64'));
  }else throw Error('UNKNOWN_TEST_OPERATION');
  res.end('ok');
 }catch(e){res.statusCode=500;res.end(String(e));}
});
server.listen(63843,'127.0.0.1',()=>{
 const child=spawn(process.execPath,['node_modules/@angular/cli/bin/ng.js','test','--watch=false','--karma-config=scripts/uiux-visual.karma.cjs','--ts-config=tsconfig.catalog-integration.json','--include='+ (database?'src/app/pages/workflow-templates/workflow.persistence.integration.ts':workflow?'src/app/pages/workflow-templates/workflow.visual.integration.ts':admin?'src/app/pages/dashboard/loan-admin.visual.integration.ts':'src/app/foundation/ui/uiux-visual.integration.ts')],{cwd:path.resolve(__dirname,'..'),windowsHide:true,stdio:'inherit',env:{...process.env,CHROME_BIN:process.env.CHROME_BIN||'C:/Program Files/Google/Chrome/Application/chrome.exe'}});
 child.once('error',e=>{console.error(e);socket?.close();server.close();process.exitCode=1;});child.once('exit',code=>{socket?.close();server.close();process.exitCode=code??1;});
});
