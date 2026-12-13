const fs=require('fs'),path=require('path'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),files=[];
function scan(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())scan(p);else if(/\.(ts|html)$/.test(p)&&!/\.(spec|integration)\.ts$/.test(p))files.push(p);}}
scan(path.join(root,'src/app'));
const source=new Map(files.map(f=>[f,fs.readFileSync(f,'utf8')]));
const rel=f=>path.relative(root,f).replace(/\\/g,'/');
function visit(n,fn){fn(n);ts.forEachChild(n,c=>visit(c,fn));}
const components=[];
for(const [file,content]of source){if(!rel(file).startsWith('src/app/components/')||!file.endsWith('.component.ts'))continue;const sf=ts.createSourceFile(file,content,ts.ScriptTarget.Latest,true);visit(sf,n=>{if(!ts.isClassDeclaration(n))return;const decorators=ts.getDecorators(n)||[];const component=decorators.find(d=>ts.isCallExpression(d.expression)&&d.expression.expression.getText(sf)==='Component');if(!component)return;const selector=component.getText(sf).match(/selector:\s*['"]([^'"]+)['"]/)?.[1];const io={inputs:[],outputs:[]};for(const member of n.members){for(const d of ts.canHaveDecorators(member)?ts.getDecorators(member)||[]:[]){const text=d.expression.getText(sf);if(text.startsWith('Input(')||text.startsWith('Output('))io[text.startsWith('Input')?'inputs':'outputs'].push(member.getText(sf));}}
const directory=path.dirname(file);const modules=files.filter(f=>path.dirname(f)===directory&&f.endsWith('.module.ts')).map(f=>({file:rel(f),source:source.get(f)}));
components.push({class:n.name?.text,selector,file:rel(file),...io,constructor:n.members.find(ts.isConstructorDeclaration)?.parameters.map(p=>p.getText(sf))||[],imports:sf.statements.filter(ts.isImportDeclaration).map(n=>n.getText(sf)),modules,usages:selector?files.filter(f=>f!==file&&source.get(f).includes('<'+selector)).map(rel):[]});});}
const data={installed:{angular:require('../node_modules/@angular/core/package.json').version,primeng:require('../node_modules/primeng/package.json').version,sakai:require('../package.json').version},originalCommit:'62059db',scope:'Static actual decorators, constructor dependencies, imports, nearby module source and real template usages; not operational certification',components};
fs.writeFileSync(path.join(root,'SHARED_COMPONENT_AUDIT.json'),JSON.stringify(data,null,2)+'\n');
console.log(JSON.stringify({components:components.length,table:components.find(c=>c.selector==='aja-dynamic-table').usages,filter:components.find(c=>c.selector==='aja-dynamic-filter').usages}));
