import { EnterpriseThemeService } from '../../foundation/ui/enterprise-theme.service';
import { Component, Input, OnInit } from '@angular/core';
import { LayoutService } from '../service/app.layout.service';
import { MenuService } from '../menu/app.menu.service';

@Component({
    selector: 'app-config',
    templateUrl: './app.config.component.html',
})
export class AppConfigComponent implements OnInit {
    @Input() minimal: boolean = false;

    scales: number[] = [12, 13, 14, 15, 16].reverse();

    constructor(
        public layoutService: LayoutService,
        public menuService: MenuService, public theme: EnterpriseThemeService
    ) {}

    ngOnInit(): void {
        let userSelectedTheme, scaleConfig; try { userSelectedTheme=JSON.parse(localStorage.getItem('theme')); scaleConfig=JSON.parse(localStorage.getItem('scaleConfig')); } catch {} 
        
        if (userSelectedTheme) {
            this.changeTheme(
                userSelectedTheme.theme,
                userSelectedTheme.colorScheme
            );
        }
        if (Number.isInteger(+scaleConfig) && +scaleConfig >= 12 && +scaleConfig <= 16) {
            this.scale = +scaleConfig
            document.documentElement.style.fontSize = scaleConfig + "px"
        }
    }

    get visible(): boolean {
        return this.layoutService.state.configSidebarVisible;
    }

    set visible(_val: boolean) {
        this.layoutService.state.configSidebarVisible = _val;
    }

    get scale(): number {
        return this.layoutService.config.scale;
    }

    set scale(_val: number) {
        this.layoutService.config.scale = _val;
    }

    get menuMode(): string {
        return this.layoutService.config.menuMode;
    }

    set menuMode(_val: string) {
        this.layoutService.config.menuMode = _val;
    }

    get inputStyle(): string {
        return this.layoutService.config.inputStyle;
    }

    set inputStyle(_val: string) {
        this.layoutService.config.inputStyle = _val;
    }

    get ripple(): boolean {
        return this.layoutService.config.ripple;
    }

    set ripple(_val: boolean) {
        this.layoutService.config.ripple = _val;
    }

    changeTheme(theme: string, colorScheme: string) { this.theme.select(theme, colorScheme); }

    decrementScale() {
        this.scale--;
        this.applyScale();
    }

    incrementScale() {
        this.scale++;
        this.applyScale();
    }

    applyScale() {
        localStorage.setItem('scaleConfig', `${this.scale}`)
        document.documentElement.style.fontSize = this.scale + 'px';
    }
}
