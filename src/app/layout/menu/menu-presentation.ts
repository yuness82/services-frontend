import { MenuItem } from 'primeng/api';

export function normalizeMenuSearch(value: string): string {
    return value.normalize('NFKC').replace(/ي/g, 'ی').replace(/ك/g, 'ک')
        .replace(/[\u064b-\u065f\u0670]/g, '').replace(/[\u200c\s]+/g, ' ').trim().toLowerCase();
}

/** Filter presentation only: retain ancestors without changing the permission tree. */
export function filterMenu(items: MenuItem[], query: string): MenuItem[] {
    const term = normalizeMenuSearch(query);
    if (!term) return items;
    return items.reduce<MenuItem[]>((result, item) => {
        const matches = normalizeMenuSearch(item.label ?? '').includes(term);
        const children = item.items ? filterMenu(item.items, matches ? '' : query) : undefined;
        if (matches || children?.length) result.push({ ...item, items: children, expanded: true });
        return result;
    }, []);
}
