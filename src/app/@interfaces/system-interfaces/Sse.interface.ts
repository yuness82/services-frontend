import { EventSourcePollyfill } from 'event-source-polyfill';

export interface SystemNotification {
    data: string;
    lastEventId: string;
    target: EventSourcePollyfill;
    type: string;
}

export interface SystemMessage {
    userId: number;
    systemResourceId: number;
    id: number;
    startTime: string;
    endTime: string;
    isSuccess: boolean;
    isRead: boolean;
}