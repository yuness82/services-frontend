import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { PageFrameComponent } from '../../foundation/ui/page-frame.component';

@Component({
    standalone: true,
    imports: [CommonModule, RouterModule, ButtonModule, PageFrameComponent],
    template: `
        <loan-page-frame
            title="اماکن رفاهی"
            description="زیرسامانه مدیریت مراکز اقامتی، مجتمع‌های تفریحی و خدمات رفاهی کارکنان"
            eyebrow="زیرسامانه مستقل اماکن رفاهی"
            icon="pi pi-sun"
        >
            <section dir="rtl" class="flex flex-column align-items-center justify-content-center text-center p-5 gap-3">
                <div style="width:4.5rem;height:4.5rem;border-radius:1.25rem;background:#fffbeb;border:1px solid #fde68a;display:flex;align-items:center;justify-content:center;color:#d97706">
                    <i class="pi pi-sun" style="font-size:2rem"></i>
                </div>
                <h2 class="m-0" style="color:#0f2930;font-weight:800">این زیرسامانه در حال آماده‌سازی است</h2>
                <p class="m-0 text-600" style="max-width:34rem;line-height:1.75">
                    مسیر و جایگاه مستقل «اماکن رفاهی» در سامانه جامع خدمات ایجاد شده است و پس از ابلاغ ضوابط و فرآیندهای اجرایی، ماژول‌های آن فعال خواهد شد.
                </p>
                <a routerLink="/hub" pButton icon="pi pi-arrow-right" label="بازگشت به صفحه اصلی سامانه" class="p-button-outlined mt-2"></a>
            </section>
        </loan-page-frame>
    `,
})
export class RecreationPlaceholderComponent {}
