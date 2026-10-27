import { FoundationHttpInterceptor } from './foundation/http/foundation-http.interceptor';
import { RequestStatusComponent } from './foundation/ui/request-status.component';
import { PhotoService } from '@/demo/service/photo.service';
import { CommonModule, HashLocationStrategy, LocationStrategy } from '@angular/common';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { MessageService } from 'primeng/api';
import { BlockUIModule } from 'primeng/blockui';
import { CardModule } from 'primeng/card';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { ToastModule } from 'primeng/toast';
import { HttpInterceptorSerivce } from './@services/http-interceptor.interceptor';
import { SystemResourceService } from './@services/system-id.service';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { NotfoundComponent } from './demo/components/notfound/notfound.component';
import { CountryService } from './demo/service/country.service';
import { CustomerService } from './demo/service/customer.service';
import { EventService } from './demo/service/event.service';
import { IconService } from './demo/service/icon.service';
import { NodeService } from './demo/service/node.service';
import { ProductService } from './demo/service/product.service';
import { AppLayoutModule } from './layout/app.layout.module';
import { SigningOidcComponent } from './oidc-components/signing-oidc.component';
import { SignOutOidcComponent } from './oidc-components/signout-oidc.component';
import { DialogService } from 'primeng/dynamicdialog';
import { ButtonModule } from 'primeng/button';


@NgModule({
    declarations: [AppComponent, NotfoundComponent,SigningOidcComponent,SignOutOidcComponent],
    imports: [
        CommonModule,
        AppRoutingModule,
        AppLayoutModule,
        ToastModule,
        BlockUIModule,
        ProgressSpinnerModule,
        RequestStatusComponent,
        CardModule,
        ButtonModule
    ],
    providers: [
        { provide: LocationStrategy, useClass: HashLocationStrategy },
        CountryService,
        CustomerService,
        EventService,
        IconService,
        NodeService,
        PhotoService,
        ProductService,
        MessageService,
        SystemResourceService,
        DialogService,
        { provide: HTTP_INTERCEPTORS, useClass: FoundationHttpInterceptor, multi: true },
        {
            provide: HTTP_INTERCEPTORS,
            useClass: HttpInterceptorSerivce,
            multi: true,
        },
    ],
    bootstrap: [AppComponent],
})
export class AppModule {}
