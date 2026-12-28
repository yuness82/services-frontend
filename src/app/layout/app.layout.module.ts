import { NotificationItemModule } from '@/components/notification-item/notification-item.module';
import { HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { RouterModule } from '@angular/router';
import { BadgeModule } from 'primeng/badge';
import { BlockUIModule } from 'primeng/blockui';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { DialogModule } from 'primeng/dialog';
import { DividerModule } from 'primeng/divider';
import { InputSwitchModule } from 'primeng/inputswitch';
import { InputTextModule } from 'primeng/inputtext';
import { MenuModule } from 'primeng/menu';
import { PanelMenuModule } from 'primeng/panelmenu';
import { RadioButtonModule } from 'primeng/radiobutton';
import { RippleModule } from 'primeng/ripple';
import { SidebarModule } from 'primeng/sidebar';
import { TooltipModule } from 'primeng/tooltip';
import { AppLayoutComponent } from "./app.layout.component";
import { AppConfigModule } from './config/config.module';
import { AppFooterComponent } from './footer/app.footer.component';
import { AppMenuComponent } from './menu/app.menu.component';
import { AppMenuitemComponent } from './menu/app.menuitem.component';
import { AppSidebarComponent } from "./sidebar/app.sidebar.component";
import { AppTopBarComponent } from './topbar/app.topbar.component';
import { MenubarModule } from 'primeng/menubar';
import { BreadcrumbComponent } from '../foundation/ui/breadcrumb.component';
import { BrandIntroOverlayComponent } from '../foundation/ui/diamond-logo/brand-intro-overlay.component';
import { DiamondLogoComponent } from '../foundation/ui/diamond-logo/diamond-logo.component';
import { LoanAssistantComponent } from './assistant/loan-assistant.component';


@NgModule({
    declarations: [
        AppMenuitemComponent,
        AppTopBarComponent,
        AppFooterComponent,
        AppMenuComponent,
        AppSidebarComponent,
        AppLayoutComponent,
    ],
    imports: [
        BreadcrumbComponent,
        DiamondLogoComponent,
        BrandIntroOverlayComponent,
        LoanAssistantComponent,
        PanelMenuModule,
        BrowserModule,
        FormsModule,
        HttpClientModule,
        BrowserAnimationsModule,
        InputTextModule,
        SidebarModule,
        BadgeModule,
        RadioButtonModule,
        InputSwitchModule,
        RippleModule,
        RouterModule,
        AppConfigModule,
        MenuModule,
        BadgeModule,
        CardModule,
        DialogModule,
        DividerModule,
        ButtonModule,
        TooltipModule,
        NotificationItemModule,
        BlockUIModule,
        RouterModule,
        MenubarModule
    ],
    exports: [AppLayoutComponent]
})
export class AppLayoutModule { }
