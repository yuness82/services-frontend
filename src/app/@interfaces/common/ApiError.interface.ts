/**
 * Shared shape of backend JSON error bodies (HTTP 4xx/5xx).
 * `message` stays `unknown` because different endpoints return either a
 * plain string or an array of toast items; callers narrow it before use.
 */
export interface ApiErrorBody {
    statusCode?: number;
    error?: string;
    code?: string;
    message?: unknown;
    candidateRuleIds?: number[];
    [key: string]: unknown;
}
