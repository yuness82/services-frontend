import { AuthService } from '@/@services/auth-service/auth.service';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({ template: '' })
export class SignOutOidcComponent implements OnInit {
    constructor(private auth: AuthService, private router: Router) {}

    async ngOnInit() {
        await this.auth.completeLogout();
    }
}
