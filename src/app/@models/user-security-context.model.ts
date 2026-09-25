export class UserSecurityContext {
    clientId: number;
    userSeq: number;
    id: number;
    username: string;
    type: string;
    permissions: string[];
    expiration: number;
    organId: number;
    postId: number;
    roles: number[];
    organTitle: string
    name?: string
}