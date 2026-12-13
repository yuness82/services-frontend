import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { JourneyView } from '../../pages/application-journey/journey.client';

@Component({
    selector: 'loan-workflow-progress',
    standalone: true,
    imports: [CommonModule],
    template: ` <div class="workflow-summary" *ngIf="application as a">
        <div>
            <span class="eyebrow">مسیر درخواست</span>
            <h2>تکمیل پرونده، پیش از ارسال رسمی</h2>
            <p>اطلاعات و تصمیم‌ها ذخیره می‌شوند؛ تأیید فنی به معنی تصویب وام نیست.</p>
        </div>
        <ol class="workflow-steps" aria-label="مراحل و شواهد ثبت‌شده">
            <li><span class="step-index">۱</span><strong>پیش‌نویس</strong><small>ثبت‌شده</small></li>
            <li>
                <span class="step-index">۲</span><strong>سیاست و شرایط</strong
                ><small>{{
                    a.policyReference ? 'مرجع سیاست ثبت‌شده؛ اعتبار نیازمند بررسی' : 'مرجع سیاست لازم است'
                }}</small>
            </li>
            <li>
                <span class="step-index">۳</span><strong>تصمیم‌های مرتبط</strong
                ><small>تصمیم متقاضی، ضامن و مدیر؛ طبق سیاست</small>
            </li>
            <li>
                <span class="step-index">۴</span><strong>مدارک و احراز شرایط</strong
                ><small>شواهد و موانع را در چک‌لیست بررسی کنید</small>
            </li>
            <li class="is-blocked">
                <span class="step-index"><i class="pi pi-lock" aria-hidden="true"></i></span><strong>ارسال رسمی</strong
                ><small>تا تأیید پیش‌نیازهای رسمی مسدود است</small>
            </li>
        </ol>
        <div class="next-action">
            <i class="pi pi-info-circle" aria-hidden="true"></i>
            <p><strong>اقدام بعدی</strong><br />{{ nextAction }}</p>
        </div>
    </div>`,
})
export class WorkflowProgressComponent {
    @Input() application: JourneyView | null = null;
    get nextAction() {
        if (this.application?.sourceArchived || this.application?.draftSourceChanged)
            return 'پیش‌نویس منبع را بازخوانی و مغایرت نسخه را بررسی کنید.';
        if (this.application?.viewer === 'guarantor')
            return 'درخواست ضمانت متعلق به خود را بررسی و تصمیم مستقل خود را ثبت کنید.';
        if (this.application?.viewer === 'manager')
            return 'در محدوده اختیار تأییدشده، پرونده را بررسی و دلیل تصمیم را ثبت کنید.';
        if (!this.application?.policyReference)
            return 'مرجع صریح سیاست هنوز ثبت نشده است؛ اعتبار آن باید توسط سرویس معتبر بررسی شود.';
        return 'شرایط درخواستی و تصمیم‌های مرتبط را مرور کنید؛ سپس مدارک و چک‌لیست آمادگی را بررسی کنید.';
    }
}
