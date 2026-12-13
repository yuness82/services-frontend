import { bootstrapApplication } from '@angular/platform-browser';
import { provideAnimations } from '@angular/platform-browser/animations';
import { importProvidersFrom } from '@angular/core';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { DemoIdentityChangeInterceptor } from './local-demo/demo-identity-change';
import { provideRouter } from '@angular/router';
import { environment } from './environments/environment';
import { DemoShellComponent } from './local-demo/demo-shell.component';
import { demoRoutes } from './local-demo/demo.routes';
import { MenuService } from './app/layout/menu/app.menu.service';
import { DemoSession } from './local-demo/demo-session';
import { map } from 'rxjs';
if (environment.production || environment.name !== 'local-demo' || !['127.0.0.1'].includes(location.hostname))
    throw Error('LOCAL_DEMO_ENTRY_REFUSED');
bootstrapApplication(DemoShellComponent, {
    providers: [
        { provide: PERSONNEL_PRESENTATION, useClass: DemoPersonnel },
        { provide: PERSONNEL_PRESENTATION, useClass: DemoPersonnel },
        provideAnimations(),
        importProvidersFrom(HttpClientModule),
        { provide: HTTP_INTERCEPTORS, useClass: DemoIdentityChangeInterceptor, multi: true },
        provideRouter(demoRoutes),
        {
            provide: MenuService,
            useFactory: (session: DemoSession) => ({
                getCurrentMenu: () =>
                    session.current.pipe(
                        map((s) => s?.allowedPaths.map((link) => ({ link, title: session.title(link) })) ?? null),
                    ),
            }),
            deps: [DemoSession],
        },
    ],
}).catch((e) => console.error(e));
import { PERSONNEL_PRESENTATION } from './app/foundation/ui/personnel-presentation';
import { DemoPersonnel } from './local-demo/demo-personnel';
