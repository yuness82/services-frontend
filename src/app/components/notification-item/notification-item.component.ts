import { SseService } from '@/@services/sse/sse.service';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import moment from 'jalali-moment';

@Component({
    selector: 'aja-notification-item',
    templateUrl: './notification-item.component.html',
    styleUrls: ['./notification-item.component.scss'],
})
export class NotificationItemComponent {
    @Input('id') id: string = '';
    @Input('time') time: string = '';
    @Input('title') title: string = '';
    @Input('description') description: string = '';
    @Input('status') status: string = null;
    @Input('isLastItem') isLastItem: boolean = false;
    @Input('resourceId') resourceId: number;
    @Input('IsSuccess') IsSuccess: any;

    @Output() onClick = new EventEmitter();

    isLoading: boolean = false;

    constructor(private readonly sseService: SseService) {}

    generateReadableTime() {
        return moment(this.time).locale('fa').fromNow();
    }

    handleClickNotif() {
        this.isLoading = true;
        this.sseService.notificationChecked(this.id).subscribe({
            next: (response) => {
                const value = this.sseService.systemMessage.value.filter((item) => item.Id !== this.id);
                this.sseService.systemMessage.next(value)
                this.onClick.emit({
                    id: this.id,
                    resourceId: this.resourceId,
                });
                this.isLoading = false;
            },
            error: (err) => {
                console.log(err);
                this.isLoading = false;
            },
        });
    }
}
