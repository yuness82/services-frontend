import { Injectable } from '@angular/core';
import * as jwt from 'jwt-decode';
import { BehaviorSubject } from 'rxjs';
import { UserSecurityContext } from '../@models/user-security-context.model';
import { LocalstorageService } from './localstorage.service';
import { AuthService } from './auth-service/auth.service';

@Injectable({
    providedIn: 'root',
})
export class SecurityContextService {
    userSecurityContext$: BehaviorSubject<any> = new BehaviorSubject(null);
    constructor(private localStorageService: LocalstorageService, private authService: AuthService) { }

    decodeJwtToken(shouldReturn: boolean = false): UserSecurityContext {
        const token = `${this.authService.accessToken}`;
        if (token === null || token === '' || token === 'null') return;
        const decodedToken: any = jwt.jwtDecode(token);
        const userSecurityContext = new UserSecurityContext();
        userSecurityContext.id = decodedToken.id;
        userSecurityContext.userSeq = decodedToken.userSeq;
        userSecurityContext.organTitle = decodedToken.organTitle;
        userSecurityContext.clientId = decodedToken.aud;
        userSecurityContext.organId = decodedToken.organId;
        userSecurityContext.username = decodedToken.username;
        userSecurityContext.name = decodedToken.name;
        userSecurityContext.type = decodedToken.type;
        userSecurityContext.postId = decodedToken.postId;
        userSecurityContext.roles = decodedToken.roles;
        userSecurityContext.permissions = decodedToken.permissions;
        userSecurityContext.expiration = decodedToken.exp * 1000;
        if (shouldReturn) return userSecurityContext;
        this.userSecurityContext$.next(userSecurityContext);
        return;
    }

    get userSecurityContext(): UserSecurityContext {
        return this.userSecurityContext$.getValue();
    }
    get userSecurityContextSubscriber(): BehaviorSubject<UserSecurityContext> {
        return this.userSecurityContext$;
    }

    logout(): void {
        this.authService.logout();
    }

    checkTokenExpiration(): void {
        const token = `${this.localStorageService.getToken()?.split(' ')[1]}`;
        const decodedToken: any = jwt.jwtDecode(token);
        const time = decodedToken.exp * 1000 - Math.floor(new Date().getTime());
        if (time > 0) {
            setTimeout(() => {
                this.logout();
            }, time);
        } else {
            this.logout();
        }
    }
}
