// Runs only against the explicitly isolated local loan and HR demo services.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {spawn}=require('node:child_process'),{randomUUID}=require('node:crypto'),WebSocket=require('ws');
const base='http://127.0.0.1:63850',out=path.resolve(__dirname,'../docs/application-screenshots');
const wait=ms=>new Promise(done=>setTimeout(done,ms));
async function until(fn){const end=Date.now()+35000;while(Date.now()<end){const value=await fn();if(value)return value;await wait(125);}throw Error('Timed out: '+fn.toString().slice(0,130));}
async function run(){
  console.log('Starting isolated application browser acceptance');
  const health=await (await fetch(base+'/api/local-demo/health',{signal:AbortSignal.timeout(25000)})).json();
  assert(health.demo && health.nodeEnvironment==='development','Isolated environment required');
  const runId=randomUUID(),profile=fs.mkdtempSync(path.join(os.tmpdir(),'loan-m4-edge-'));
  const browser=spawn(process.env.CHROME_BIN||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    ['--headless=new','--no-first-run','--disable-gpu','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
  let ws,next=0;const pending=new Map(),requests=[],cases=[];
  try{
    const port=await until(()=>{try{return Number(fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split(/\r?\n/)[0]);}catch{return 0;}});
    console.log('Edge ready');
    const target=(await (await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(v=>v.type==='page');
    ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((ok,fail)=>{ws.once('open',ok);ws.once('error',fail);});
    ws.on('message',raw=>{const v=JSON.parse(raw);if(v.id&&pending.has(v.id)){const p=pending.get(v.id);pending.delete(v.id);v.error?p.reject(Error(v.error.message)):p.resolve(v.result);}
      if(v.method==='Network.responseReceived'){const r=v.params.response;if(r.url.startsWith(base+'/api/'))requests.push({path:new URL(r.url).pathname,status:r.status});}});
    function cdp(method,params={}){return new Promise((resolve,reject)=>{const id=++next;const timer=setTimeout(()=>{pending.delete(id);reject(Error('Browser command timed out: '+method));},method==='Page.navigate'?60000:15000);
      pending.set(id,{resolve:v=>{clearTimeout(timer);resolve(v)},reject:e=>{clearTimeout(timer);reject(e)}});ws.send(JSON.stringify({id,method,params}));});}
    async function page(expression){const r=await cdp('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||'Browser exception');return r.result.value;}
    async function check(expr){const end=Date.now()+25000;while(Date.now()<end){const v=await page(expr);if(v)return v;await wait(100);}throw Error('Browser condition failed: '+expr+' '+JSON.stringify({path:await page('location.pathname'),alerts:await page("[...document.querySelectorAll('[role=alert]')].map(e=>e.innerText)"),requests:requests.slice(-10)}));}
    async function value(css,v){await check('document.querySelector('+JSON.stringify(css)+')!==null');await page(`(()=>{const el=document.querySelector(${JSON.stringify(css)});el.value=${JSON.stringify(v)};el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));})()`);}
    async function click(text){await check(`(()=>{const b=[...document.querySelectorAll('button,a')].find(b=>b.offsetWidth&&!b.disabled&&b.textContent.trim()===${JSON.stringify(text)});if(b){b.click();return true}})()`);}
    async function navigate(url){await cdp('Page.navigate',{url:base+url});await check("document.readyState==='complete' && !!document.querySelector('app-root select')");}
    async function capture(name){await page("document.fonts.ready.then(()=>window.scrollTo(0,0))");await wait(220);
      assert(await page('document.documentElement.scrollWidth<=innerWidth+1'),'Horizontal overflow '+name);
      fs.writeFileSync(path.join(out,name+'.png'),Buffer.from((await cdp('Page.captureScreenshot',{format:'png'})).data,'base64'));}
    await cdp('Network.enable');await cdp('Page.enable');fs.mkdirSync(out,{recursive:true});await navigate('/');console.log('Angular shell loaded');
    const choose=async(role)=>{await check(`[...document.querySelectorAll('.demo-persona select:enabled option')].some(o=>o.value===${JSON.stringify(role)})`);await page(`(()=>{const e=document.querySelector('.demo-persona select');e.value=${JSON.stringify(role)};e.dispatchEvent(new Event('change',{bubbles:true}));})()`);
      await check(`fetch('/api/local-demo/session').then(r=>r.ok?r.json():{}).then(s=>s.persona===${JSON.stringify(role)})`);await wait(450);};
    await choose('employee');console.log('Isolated employee session selected');
    if (process.argv.includes('--verify-saved')) {
      const saved = JSON.parse(fs.readFileSync(path.join(out, 'acceptance.json'), 'utf8'));
      const last = saved.cases[saved.cases.length - 1];
      const read = suffix => page(`fetch(${JSON.stringify('/api/application-journeys/' + last.id + suffix)}).then(async r => ({status:r.status, data:await r.json()}))`);
      for (const width of [1440, 390]) {
        await cdp('Emulation.setDeviceMetricsOverride', {width,height:1000,deviceScaleFactor:1,mobile:false});
        await navigate('/loan/applications/drafts/' + encodeURIComponent(last.draftId));
        await check(`document.querySelector('#draft-notes')?.value === ${JSON.stringify('M4-' + saved.runId + '-mobile')}`);
        const draft = await page(`fetch(${JSON.stringify('/api/application-drafts/' + last.draftId)}).then(r => r.json())`);
        assert.equal(draft.revision, last.draftRevision);
        await navigate('/loan/applications?application=' + encodeURIComponent(last.id));
        await check("!!document.querySelector('.case-heading')");
        assert(await page('document.documentElement.scrollWidth <= innerWidth + 1'));
        const result = await read('?view=applicant');
        assert.equal(result.status, 200);
        assert.equal(result.data.draftId, last.draftId);
        assert.equal(result.data.revision, last.journeyRevision);
        const denied = await read('?view=manager');
        assert.equal(denied.status, 403);
        const history = await read('/history?view=applicant');
        assert.equal(history.status, 200);
        assert.equal(history.data.length, last.history);
        console.log(JSON.stringify({width, draftId:last.draftId, revision:draft.revision, application:last.id, denied:denied.status, events:history.data.length}));
      }
      return;
    }
    for(const width of [1440,390]){
      const suffix=width===390?'mobile':'desktop',notes='M4-'+runId;
      await cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});
      await navigate('/loan/applications/new-draft');await value('#create-notes',notes);
      await value('#create-date','۱۴۰۵/۰۸/۱۰');
      const options=await page("fetch('/api/application-journeys/loan-types?view=applicant').then(r=>r.json())");
      const existing=await page("fetch('/api/application-drafts?state=active&limit=100&offset=0').then(r=>r.json())");
      const available=options.items.findIndex(t=>!existing.items.some(d=>d.loanTypeRef===t.id));
      if(width===1440)assert(available>=0,'No unused authorized product for an isolated draft');
      await page("document.querySelector('p-dropdown .p-dropdown-trigger').click()");
      await check(`(()=>{const option=document.querySelectorAll('.p-dropdown-items [role=option]')[${1+Math.max(0,available)}];if(option){option.click();return true}})()`);
      await capture('new-application-'+suffix);
      let draftId,id;
      if(width===1440){await click('ایجاد پیش‌نویس');
      draftId=await check("document.querySelector('section.next-task details bdi')?.textContent.trim()");
      const read=await page(`fetch('/api/application-drafts/${draftId}').then(r=>r.json())`);assert.equal(read.notes,notes);
      await click('ادامه تکمیل پرونده');await check("!!document.querySelector('.case-heading')");
      id=await check("new URL(location.href).searchParams.get('application')");
      }else{({draftId,id}=cases[0]);await navigate('/loan/applications?application='+id+'&section=overview');await check("!!document.querySelector('.case-heading')");}
      const get=(p)=>page(`fetch(${JSON.stringify('/api/application-journeys/'+id+p)}).then(async r=>({status:r.status,data:await r.json()}))`);
      const projected=await get('?view=applicant');assert.equal(projected.status,200);assert.equal(projected.data.draftId,draftId);
      await click('دریافت گزینه‌های پرونده');await check("!!document.querySelector('loan-case-configuration p:not([role])')");
      await capture('case-'+suffix);await navigate('/loan/applications/drafts');
      await check(`document.body.innerText.includes(${JSON.stringify(notes)})`);
      await capture('draft-list-'+suffix);
      await navigate('/loan/applications/drafts/'+draftId);
      const updatedNotes=notes+'-'+suffix;
      await value('#draft-notes',updatedNotes);await click('ذخیره');
      await check(`fetch('/api/application-drafts/${draftId}').then(r=>r.json()).then(d=>d.notes===${JSON.stringify(updatedNotes)})`);
      await navigate('/loan/applications/drafts/'+draftId);await check(`document.querySelector('#draft-notes')?.value===${JSON.stringify(updatedNotes)}`);
      const read=await page(`fetch('/api/application-drafts/${draftId}').then(r=>r.json())`);
      const denied=await get('?view=manager');assert([403,404].includes(denied.status),'Manager projection must be denied');
      const history=await get('/history?view=applicant');assert.equal(history.status,200);assert(history.data.length);
      cases.push({width,id,draftId,draftRevision:read.revision,journeyRevision:projected.data.revision,history:history.data.length,denied:denied.status});
      console.log(JSON.stringify(cases.at(-1)));
    }
    fs.writeFileSync(path.join(out,'acceptance.json'),JSON.stringify({runId,cases,requests},null,2));
  } finally{ws?.close();browser.kill();}
}
run().catch(e=>{console.error(e.message);process.exitCode=1;});
