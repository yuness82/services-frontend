import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { AuthService } from '@/@services/auth-service/auth.service';

export interface ServiceTile {
    key: 'personal' | 'loan' | 'housing' | 'recreation' | 'lottery';
    title: string;
    subtitle: string;
    badge: string;
    route: string;
    icon: string;
    highlights: string[];
    theme: 'emerald' | 'teal' | 'indigo' | 'amber' | 'rose';
    featured?: boolean;
}

@Component({
    standalone: true,
    imports: [CommonModule, RouterModule, ButtonModule],
    templateUrl: './service-hub.component.html',
    styleUrls: ['./service-hub.component.scss'],
})
export class ServiceHubComponent implements OnInit {
    displayName = 'کاربر گرامی';
    userCode = '';
    todayLabel = '';

    readonly tiles: ServiceTile[] = [
        {
            key: 'personal',
            title: 'داشبورد شخصی',
            subtitle: 'مرکز یکپارچه مشاهده اطلاعات، سوابق، اعلان‌ها و وضعیت خدمات شخصی شما در همه زیرسامانه‌ها',
            badge: 'نمای یکپارچه من',
            route: '/personal-dashboard',
            icon: 'pi pi-user',
            highlights: ['اطلاعات هویتی و سازمانی', 'خلاصه تسهیلات، مسکن و قرعه‌کشی', 'اعلان‌ها و آخرین فعالیت‌ها'],
            theme: 'emerald',
            featured: true,
        },
        {
            key: 'loan',
            title: 'تسهیلات و وام',
            subtitle: 'مدیریت انواع وام، درخواست‌ها، امتیازبندی، تخصیص بودجه و پایش بازپرداخت',
            badge: 'زیرسامانه مالی',
            route: '/loan/dashboard',
            icon: 'pi pi-wallet',
            highlights: ['داشبورد شخصی و مدیریتی', 'تخصیص سلسله‌مراتبی بودجه', 'امتیازبندی و انتخاب بودجه‌محور'],
            theme: 'teal',
        },
        {
            key: 'housing',
            title: 'منازل سازمانی',
            subtitle: 'مدیریت کوی‌ها، واحدهای مسکونی، سوابق سکونت، احراز صلاحیت و واگذاری',
            badge: 'زیرسامانه اسکان',
            route: '/housing/dashboard',
            icon: 'pi pi-home',
            highlights: ['کوی‌ها و موجودی واحدها', 'محاسبه مدت و احراز صلاحیت', 'کمیته، ماده ۳۱ و تحویل'],
            theme: 'indigo',
        },
        {
            key: 'recreation',
            title: 'اماکن رفاهی',
            subtitle: 'مدیریت مراکز اقامتی، مجتمع‌های تفریحی و خدمات رفاهی کارکنان',
            badge: 'به‌زودی',
            route: '/recreation',
            icon: 'pi pi-sun',
            highlights: ['مراکز اقامتی و تفریحی', 'رزرو و خدمات رفاهی', 'برنامه‌ریزی فصلی'],
            theme: 'amber',
        },
        {
            key: 'lottery',
            title: 'قرعه‌کشی',
            subtitle: 'مدیریت رویدادهای سازمانی، پویش‌های انگیزشی، جوایز چندگانه و قرعه‌کشی امن',
            badge: 'رویداد و جوایز',
            route: '/events/dashboard',
            icon: 'pi pi-gift',
            highlights: ['پویش‌های داوطلبانه و خودکار', 'مخاطبان هدف و اکسل', 'قرعه‌کشی وزن‌دار و تحویل'],
            theme: 'rose',
        },
    ];

    constructor(
        private readonly auth: AuthService,
        private readonly router: Router,
    ) {}

    ngOnInit(): void {
        const profile: any = this.auth.user?.profile ?? {};
        this.displayName =
            profile.name ||
            profile.fullName ||
            [profile.given_name, profile.family_name].filter(Boolean).join(' ').trim() ||
            profile.preferred_username ||
            'کاربر گرامی';
        this.userCode = profile.preferred_username || profile.sub || '';
        try {
            this.todayLabel = new Intl.DateTimeFormat('fa-IR', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
            }).format(new Date());
        } catch {
            this.todayLabel = '';
        }
    }

    openTile(tile: ServiceTile): void {
        void this.router.navigateByUrl(tile.route);
    }

    logout(): void {
        this.auth.logout();
    }
}
