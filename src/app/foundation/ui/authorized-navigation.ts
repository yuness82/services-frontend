export interface NavigationLink {
    title: string;
    path: string;
}
// Registered ALMAS bookmarks which Angular redirects to the unified editors.
const editorPaths: Record<string, string> = {
    '/loan-rule-engine/rule-engine': '/loan/configuration/loan-policies',
    '/formula-management/formula': '/loan/configuration/formula-definitions',
};

export function canonicalMenuPath(path: string): string {
    return editorPaths[path] ?? path;
}

/** Presentation grouping only, never an IAM role or permission registry. */
export function navigationArea(path: string): string {
    if (/configuration/.test(path)) return 'مدیریت و پیکربندی';
    if (/readiness|evidence|collateral/.test(path)) return 'بررسی و تکمیل پرونده';
    if (/applications/.test(path)) return 'درخواست‌ها و اقدام‌ها';
    return 'سایر خدمات مجاز';
}
/** Extract only paths actually returned by the existing central menu. No fallback links. */
export function centralLinks(nodes: unknown): NavigationLink[] {
    if (!Array.isArray(nodes)) return [];
    const links: NavigationLink[] = [];
    for (const item of nodes) {
        if (!item || typeof item !== 'object') continue;
        if (
            typeof item.link === 'string' &&
            /^\/(?!\/)[a-zA-Z0-9/_-]+$/.test(item.link) &&
            typeof item.title === 'string'
        )
            links.push({ title: item.title, path: canonicalMenuPath(item.link) });
        links.push(...centralLinks(item.children));
    }
    return links.filter((v, i, all) => all.findIndex((x) => x.path === v.path) === i);
}
