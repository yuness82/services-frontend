import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, ElementRef, OnDestroy, OnInit, ViewChild, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';
import { Subscription, firstValueFrom } from 'rxjs';
import { AuthService } from '../../@services/auth-service/auth.service';
import { environment } from '../../../environments/environment';
import { MenuService } from '../menu/app.menu.service';
import { NavigationLink, centralLinks, navigationArea } from '../../foundation/ui/authorized-navigation';

export interface AssistantAction extends NavigationLink {
    area: string;
}

export interface AssistantCitation {
    title: string;
    section?: string;
    page?: number;
}

export interface AssistantNav {
    title: string;
    route: string;
}

export interface AssistantMessage {
    sender: 'user' | 'assistant';
    text: string;
    streaming?: boolean;
    actions?: AssistantAction[];
    citations?: AssistantCitation[];
    navs?: AssistantNav[];
    timestamp: string;
}

@Component({
    selector: 'loan-assistant',
    standalone: true,
    imports: [CommonModule, FormsModule, ButtonModule, InputTextModule, TooltipModule],
    templateUrl: './loan-assistant.component.html',
    styleUrls: ['./loan-assistant.component.scss'],
})
export class LoanAssistantComponent implements OnInit, OnDestroy {
    private readonly menuService = inject(MenuService);
    private readonly router = inject(Router);
    private readonly auth = inject(AuthService);
    private readonly http = inject(HttpClient);
    private readonly subscriptions = new Subscription();

    @ViewChild('messagesContainer') private messagesContainer?: ElementRef<HTMLElement>;

    open = false;
    sending = false;
    inputText = '';
    conversationId: string | null = null;
    conversations: Array<{ id: string; title: string; updatedAt: string }> = [];
    historyOpen = false;

    tourActive = false;
    tourStep = 0;
    readonly tourSteps = [
        {
            title: '۱. دستیار هوشمند سازمانی',
            body: 'در این پنجره می‌توانید پرسش‌های خود را به زبان فارسی درباره فرآیندها، بخشنامه‌ها، بودجه و منوهای سامانه بپرسید.',
        },
        {
            title: '۲. پاسخ مستند و مسیرهای مستقیم',
            body: 'پاسخ‌ها همراه با استناد به مستندات سامانه و دکمه‌های هدایت مستقیم به صفحه مورد نظر نمایش داده می‌شوند.',
        },
        {
            title: '۳. پاسخ‌دهی زنده و ذخیره گفتگو',
            body: 'پاسخ‌ها به‌صورت لحظه‌ای (Streaming) نمایش داده می‌شوند و سابقه گفتگوهای شما در سامانه نگهداری می‌گردد.',
        },
    ];

    authorizedLinks: AssistantAction[] = [];
    messages: AssistantMessage[] = [];

    readonly quickPrompts = [
        'چطور درخواست وام جدید ثبت کنم؟',
        'عملکرد معاونت‌ها و منابع تأمین مالی چطور کار می‌کند؟',
        'فرآیند امتیازبندی و اولویت‌بندی چیست؟',
        'نحوه طراحی گردش‌کار و پست‌های سازمانی',
    ];

    private readonly apiBase = `${environment.apiUrl.replace(/\/$/, '')}/ai-assistant`;

    ngOnInit(): void {
        this.subscriptions.add(
            this.menuService.getCurrentMenu().subscribe((items) => {
                const links = centralLinks(items).map((link) => ({
                    ...link,
                    area: navigationArea(link.path),
                }));
                this.authorizedLinks = links;
            }),
        );
        this.resetConversation(false);
    }

    ngOnDestroy(): void {
        this.subscriptions.unsubscribe();
    }

    toggle(): void {
        this.open = !this.open;
        if (this.open) {
            void this.loadConversations();
            this.scrollToBottom();
        }
    }

    toggleTour(): void {
        this.tourActive = !this.tourActive;
        this.tourStep = 0;
    }

    nextTourStep(): void {
        if (this.tourStep < this.tourSteps.length - 1) {
            this.tourStep += 1;
        } else {
            this.tourActive = false;
        }
    }

    resetConversation(openHistory = false): void {
        this.conversationId = null;
        this.historyOpen = openHistory;
        this.messages = [
            {
                sender: 'assistant',
                text: 'سلام! من «همیار» دستیار هوشمند سازمانی سامانه جامع خدمات رفاهی هستم. سوال خود را درباره وام‌ها، بودجه، عملکرد معاونت‌ها، امتیازبندی یا گردش‌کار بپرسید.',
                timestamp: this.nowTime(),
            },
        ];
    }

    async loadConversations(): Promise<void> {
        if (!this.auth.accessToken) return;
        try {
            this.conversations = await firstValueFrom(
                this.http.get<Array<{ id: string; title: string; updatedAt: string }>>(
                    `${this.apiBase}/conversations`,
                ),
            );
        } catch {
            // keep quiet if endpoint unavailable
        }
    }

    async openConversation(id: string): Promise<void> {
        try {
            const rows = await firstValueFrom(
                this.http.get<any[]>(`${this.apiBase}/conversations/${encodeURIComponent(id)}/messages`),
            );
            this.conversationId = id;
            this.historyOpen = false;
            this.messages = rows.map((r) => ({
                sender: r.role === 'USER' ? 'user' : 'assistant',
                text: r.text,
                citations: Array.isArray(r.citations) ? r.citations : [],
                navs: Array.isArray(r.navs) ? r.navs : [],
                timestamp: this.nowTime(),
            }));
            this.scrollToBottom();
        } catch {
            // ignore
        }
    }

    async send(prompt?: string): Promise<void> {
        const text = (prompt ?? this.inputText).trim();
        if (!text || this.sending) return;
        this.inputText = '';
        this.historyOpen = false;

        this.messages.push({
            sender: 'user',
            text,
            timestamp: this.nowTime(),
        });

        const assistantMsg: AssistantMessage = {
            sender: 'assistant',
            text: '',
            streaming: true,
            citations: [],
            navs: [],
            timestamp: this.nowTime(),
        };
        this.messages.push(assistantMsg);
        this.sending = true;
        this.scrollToBottom();

        const token = this.auth.accessToken;
        if (!token) {
            this.applyLocalFallback(text, assistantMsg);
            this.sending = false;
            this.scrollToBottom();
            return;
        }

        try {
            const resp = await fetch(`${this.apiBase}/chat/stream`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    conversationId: this.conversationId,
                    message: text,
                    context: {
                        applicationCode: 'LOAN',
                        currentRoute: this.router.url,
                        pageTitle: document.title,
                    },
                }),
            });

            if (!resp.ok || !resp.body) {
                throw new Error(`HTTP_${resp.status}`);
            }

            const reader = resp.body.getReader();
            const decoder = new TextDecoder('utf-8');
            let buffer = '';

            while (true) {
                const { value, done } = await reader.read();
                if (done) break;
                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                buffer = lines.pop() ?? '';
                for (const line of lines) {
                    const trimmed = line.trim();
                    if (!trimmed.startsWith('data:')) continue;
                    const payloadStr = trimmed.slice(5).trim();
                    if (!payloadStr) continue;
                    try {
                        const ev = JSON.parse(payloadStr);
                        if (ev.type === 'conversation' && ev.conversationId) {
                            this.conversationId = ev.conversationId;
                        } else if (ev.type === 'token' && typeof ev.text === 'string') {
                            assistantMsg.text += ev.text;
                            this.scrollToBottom();
                        } else if (ev.type === 'citations' && Array.isArray(ev.items)) {
                            assistantMsg.citations = ev.items;
                        } else if (ev.type === 'navigation' && Array.isArray(ev.items)) {
                            assistantMsg.navs = ev.items;
                        }
                    } catch {
                        // ignore partial JSON chunk
                    }
                }
            }
            assistantMsg.streaming = false;
            void this.loadConversations();
        } catch {
            this.applyLocalFallback(text, assistantMsg);
        } finally {
            assistantMsg.streaming = false;
            this.sending = false;
            this.scrollToBottom();
        }
    }

    private applyLocalFallback(query: string, target: AssistantMessage): void {
        const q = query.toLocaleLowerCase('fa');
        const matched = this.authorizedLinks
            .filter((l) => l.title.toLocaleLowerCase('fa').includes(q) || l.area.toLocaleLowerCase('fa').includes(q))
            .slice(0, 4);
        target.text = matched.length
            ? 'مسیرهای مرتبط قابل دسترس شما در سامانه:'
            : 'برای هدایت سریع به بخش‌های سامانه می‌توانید از گزینه‌های زیر استفاده کنید:';
        target.navs = (matched.length ? matched : this.authorizedLinks.slice(0, 4)).map((m) => ({
            title: m.title,
            route: m.path,
        }));
        target.streaming = false;
    }

    navigate(route: string): void {
        this.open = false;
        void this.router.navigateByUrl(route);
    }

    openAdminPanel(): void {
        this.open = false;
        window.open('/ai-admin/', '_blank', 'noopener');
    }

    private nowTime(): string {
        return new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
    }

    private scrollToBottom(): void {
        setTimeout(() => {
            const el = this.messagesContainer?.nativeElement;
            if (el) el.scrollTop = el.scrollHeight;
        }, 40);
    }
}
