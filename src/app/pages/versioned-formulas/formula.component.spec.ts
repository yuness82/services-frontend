import { TestBed,ComponentFixture } from '@angular/core/testing';
import { HttpClientTestingModule,HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { FormulaComponent } from './formula.component';
import { ExpressionEditorComponent } from './expression-editor.component';
describe('RTL versioned formula administration',()=>{
 let fixture:ComponentFixture<FormulaComponent>,http:HttpTestingController;
 const id='11111111-1111-4111-8111-111111111111',definition={language:'loan-ast-v1',purpose:'total-loan',result:{type:'decimal',unit:'scalar'},expression:{kind:'literal',type:'decimal',unit:'scalar',value:'0.1'}},row={id,formulaId:id,version:1,revision:'1',definition,fingerprint:'fixture',financialExecution:false};
 const match=(suffix:string)=>(r:{url:string})=>r.url.endsWith('/formula-definitions'+suffix);
 function loaded(){http.expectOne(match('/catalog')).flush({purposes:['total-loan'],variables:[]});http.expectOne(match('')).flush({items:[row]});}
 beforeEach(async()=>{await TestBed.configureTestingModule({imports:[FormulaComponent,HttpClientTestingModule,RouterTestingModule]}).compileComponents();http=TestBed.inject(HttpTestingController);fixture=TestBed.createComponent(FormulaComponent);fixture.detectChanges();loaded();});
 afterEach(()=>{fixture.destroy();http.verify();});
 it('renders RTL expression builder and explicit nonfinancial simulation label',()=>{fixture.detectChanges();expect(fixture.nativeElement.querySelector('[dir="rtl"]')).toBeTruthy();expect(fixture.nativeElement.textContent).toContain('TEST / SIMULATION');expect(fixture.nativeElement.querySelector('loan-expression-editor')).toBeTruthy();});
 it('creates typed AST with idempotency key and no trusted identity from browser',()=>{const c=fixture.componentInstance;c.save();const r=http.expectOne(match(''));expect(r.request.body.definition.language).toBe('loan-ast-v1');expect(r.request.body.actor).toBeUndefined();expect(r.request.headers.get('Idempotency-Key')).toBeTruthy();r.flush(row);loaded();expect(c.selected!.id).toBe(id);});
 it('opens version, uses expected revision and reports stale conflicts',()=>{const c=fixture.componentInstance;c.open(row as any);http.expectOne(match('/'+id)).flush(row);c.save();const r=http.expectOne(match('/'+id+'/edit'));expect(r.request.body.expectedRevision).toBe('1');r.flush({},{status:409,statusText:'Conflict'});expect(c.error).toContain('تعارض');expect(c.pending).toBeNull();});
 it('retains exact payload and key after uncertain result',()=>{const c=fixture.componentInstance;c.save();const r=http.expectOne(match('')),key=r.request.headers.get('Idempotency-Key'),body=r.request.body;r.flush({},{status:503,statusText:'Unavailable'});c.definition.result.unit='changed';c.retry();const retry=http.expectOne(match(''));expect(retry.request.body).toEqual(body);expect(retry.request.headers.get('Idempotency-Key')).toBe(key);retry.flush(row);loaded();});
 it('recovers operation through GET without creating a second draft',()=>{const c=fixture.componentInstance;c.recoveryKey=id;c.recover();const r=http.expectOne(match('/operations/'+id));expect(r.request.method).toBe('GET');r.flush(row);expect(c.output).toEqual(row);http.expectNone(q=>q.method==='POST');});
 it('does not manufacture fallback formulas when access is denied',()=>{const c=fixture.componentInstance;c.load();http.expectOne(match('/catalog')).flush({},{status:503,statusText:'Unavailable'});http.expectOne(match('')).flush({},{status:403,statusText:'Forbidden'});expect(c.error).toBeTruthy();});
 it('builds operator and conditional nodes without arbitrary code input',()=>{const editor=new ExpressionEditorComponent();editor.change('binary');expect(editor.node.kind).toBe('binary');editor.change('if');expect(editor.node.kind).toBe('if');expect(editor.operators).not.toContain('eval');});
});
