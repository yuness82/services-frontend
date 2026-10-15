import { developmentNavigation, LOAN_MENU_CATALOG, EXISTING_PAGE_ROUTES } from './loan-navigation';
import { developmentRoutes } from './development-routes';
import { AppMenuComponent } from '../../layout/menu/app.menu.component';
import { environment } from '../../../environments/environment';

describe('catalog navigation boundary',()=>{
  it('retains 8 menus, 81 pages and all requirement sections with stable unique IDs',()=>{
    const entries=LOAN_MENU_CATALOG.entries;
    expect(entries.filter(e=>e.classification==='MENU').length).toBe(8);
    expect(entries.filter(e=>e.classification==='PAGE').length).toBe(81);
    expect(new Set(entries.map(e=>e.stable_id)).size).toBe(entries.length);
    const sections=new Set(entries.flatMap(e=>e.requirement_sections));
    for(let n=1;n<=38;n++)expect(sections.has('6.'+n)).toBeTrue();
  });
  it('builds the development menu from catalog and disables unimplemented routes',()=>{
    const menus=developmentNavigation(false);
    expect(menus.length).toBe(8);
    const pages=menus.flatMap(m=>m.items);
    for(const page of pages) {
      expect(page.disabled).toBe(page.id !== 'loan.page.loan-groups' && !EXISTING_PAGE_ROUTES[page.id]);
      if(page.disabled)expect(page.routerLink).toBeUndefined();
    }
  });
  it('provides no production development route or fallback navigation',()=>{
    expect(developmentRoutes(true)).toEqual([]);expect(developmentNavigation(true)).toEqual([]);
    expect(developmentRoutes(false)[0].path).toBe('development/catalog');
  });
  it('development menu never invokes central menu or writes a fake permission assignment',()=>{
    const old=environment.production;environment.production=false;
    try {
      const menu={getCurrentMenu:jasmine.createSpy(),getMenu:jasmine.createSpy()};
      const security={decodeJwtToken:jasmine.createSpy()};
      const permissions={permissionsRoutes:undefined};
      const component=new AppMenuComponent({} as any,menu as any,{} as any,security as any,permissions as any,{} as any);
      component.ngOnInit();
      expect(menu.getMenu).not.toHaveBeenCalled();expect(menu.getCurrentMenu).not.toHaveBeenCalled();
      expect(security.decodeJwtToken).not.toHaveBeenCalled();expect(permissions.permissionsRoutes).toBeUndefined();expect(component.model.length).toBe(9);
    } finally {environment.production=old;}
  });
});
