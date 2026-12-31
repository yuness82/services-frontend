import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { environment } from '../../../environments/environment';
import { AuthService } from '@/@services/auth-service/auth.service';
import { jalaliDateOnly } from '../../foundation/ui/persian-presentation';

@Component({
    standalone: true,
    imports: [CommonModule, RouterModule, ButtonModule, TableModule],
    templateUrl: './personal-dashboard.component.html',
    styleUrls: ['./personal-dashboard.component.scss'],
})
export class PersonalDashboardComponent implements OnInit {
    loading = true;
    error = '';
    data: any = null;
    private readonly base = `${environment.apiUrl.replace(/\/$/, '')}/personal-hub`;

    constructor(
        private readonly http: HttpClient,
        private readonly auth: AuthService,
        private readonly router: Router,
    ) {}

    ngOnInit(): void {
        this.load();
    }

    load(): void {
        this.loading = true;
        this.error = '';
        this.http.get<any>(`${this.base}/summary`).subscribe({
            next: (res) => { this.data = res; this.loading = false; },
            error: () => { this.error = 'دریافت اطلاعات داشبورد شخصی انجام نشد.'; this.loading = false; },
        });
    }

    formatDate(iso?: string | null): string {
        return iso ? jalaliDateOnly(iso) : '-';
    }

    go(route: string): void {
        void this.router.navigateByUrl(route);
    }

    logout(): void {
        this.auth.logout();
    }
}
