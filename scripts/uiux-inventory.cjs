// Reproducible source inventory, not a runtime IAM menu or business-completion percentage.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),source=path.join(root,'src/app');
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);}
const files=walk(source),routes=[];
for(const f of files.filter(f=>/routing\.module\.ts$|-route\.module\.ts$/.test(f)&&!f.includes(path.sep+'demo'+path.sep))){
 const text=fs.readFileSync(f,'utf8');for(const match of text.matchAll(/\bpath\s*:\s*['"]([^'"]*)['"]/g)){routes.push({file:path.relative(root,f).replaceAll('\\','/'),line:text.slice(0,match.index).split('\n').length,local_path:match[1],note:'Local route segment; parent composition and redirects are not counted as unique screens.'});}
}
const pages=files.filter(f=>f.includes(path.sep+'pages'+path.sep)&&f.endsWith('.component.ts')&&!/\.spec\.|\.integration\./.test(f)).map(f=>({file:path.relative(root,f).replaceAll('\\','/'),shared_frame:fs.readFileSync(f,'utf8').includes('PageFrameComponent')}));
const composed=new Set(['src/app/pages/dashboard/dashboard.component.ts','src/app/pages/application-journey/journey.component.ts']);
const browser=new Set(['dashboard/dashboard','application-journey/journey','application-assessment/assessment','loan-policies/policy','versioned-formulas/formula','collateral/collateral'].map(s=>'src/app/pages/'+s+'.component.ts'));
const report={scope:'RE-UIUX-01 increment 1; full mission IN_PROGRESS',installed:{angular:require('../node_modules/@angular/core/package.json').version,primeng:require('../node_modules/primeng/package.json').version},counting:'Actual pages/*.component.ts source inventory. Includes nested supporting components; does not claim distinct route/page equivalence or infer operational readiness.',route_occurrences:routes,page_components:pages.map(p=>({...p,composition_redesigned:composed.has(p.file),shared_visual_system:p.shared_frame||composed.has(p.file),visual_fixture_browser_verified:browser.has(p.file),status:composed.has(p.file)?'REDESIGNED_INCREMENT_NOT_FULL_ACCEPTANCE':p.shared_frame?'SHARED_PRESENTATION_ONLY':'NOT_REDESIGNED',production_integrations:'NOT_VERIFIED_NO_NEW_INTEGRATION'}))};
const apiPages=new Set(pages.filter(p=>p.shared_frame&&!p.file.includes('/loan-groups/')).map(p=>p.file));
for(const p of report.page_components)p.api_boundary=apiPages.has(p.file)?'EXISTING_REAL_API_CLIENT_PRODUCTION_AUTHORIZATION_BLOCKED':'NOT_VERIFIED_BY_THIS_INVENTORY';
report.counts={route_occurrences:routes.length,page_components:pages.length,composition_redesigned:composed.size,shared_frame_consumers:pages.filter(p=>p.shared_frame).length,existing_api_clients_in_shared_scope:apiPages.size,visual_fixture_browser_verified:browser.size};
const out=path.resolve(root,'../docs/reengineering/UIUX_ROUTE_INVENTORY.json');fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report.counts));
if(process.argv.includes('--verified')){
 const tracePath=path.resolve(root,'../docs/reengineering/REQUIREMENTS_TRACEABILITY.json'),trace=JSON.parse(fs.readFileSync(tracePath,'utf8'));
 if(trace.records.filter(r=>r.classification==='EXPLICIT_OFFICIAL_REQUIREMENT').length!==216)throw Error('OFFICIAL_TRACE_LOSS');
 const ids=new Set(['R6.17.17','R6.17.18','R6.17.19','R6.17.20','R6.17.21','R6.18.01','R6.18.07','R6.18.17','R6.18.24','R6.18.25','R6.1.01','R6.2.01','R6.3.01','R6.5.01','R6.18.26','R6.18.27']);
 let count=0;for(const r of trace.records)if(ids.has(r.requirement_id)){r.uiux_slice={task:'RE-UIUX-01 increment 1',classification:'ENGINEERING_PRESENTATION_CHANGE_NOT_BANKING_POLICY',status:'PARTIAL_ISOLATED_VERIFIED_FULL_UI_MISSION_IN_PROGRESS',ui:'UIUX_ROUTE_INVENTORY.json contains exact composition/shared-only distinctions',tests:['enterprise-ui.spec.ts','uiux-visual.integration.ts','journey-live.integration.ts','existing 9 API/PG browser suites'],limits:'No production IAM/HR integration; no new financial/legal state; date-only presentation is not a banking calendar; administrative forms and legacy pages require further UX work.'};count++;}
 fs.writeFileSync(tracePath,JSON.stringify(trace,null,2)+'\n');
 const md=path.resolve(root,'../docs/reengineering/REQUIREMENTS_TRACEABILITY.md');let text=fs.readFileSync(md,'utf8');text=text.replace(/\n## RE-UIUX-01 presentation overlay[\s\S]*$/,'');fs.writeFileSync(md,text+'\n## RE-UIUX-01 presentation overlay\n\n'+count+' partial presentation references; official full-scope statuses and all earlier evidence remain unchanged. See RE_UIUX_01.md and UIUX_ROUTE_INVENTORY.json. Two page compositions redesigned; fourteen shared-frame consumers; production integrations remain blocked. Reapply with frontend scripts/uiux-inventory.cjs --verified after rebuilding the baseline trace.\n');
 console.log('Partial UI trace references: '+count);
}
