import { Link } from '@inertiajs/react';
import { Paginated } from '@/types/terminal';

export default function Pagination({ links }: { links: Paginated<unknown>['links'] }) {
    if (links.length <= 3) return null;

    return (
        <div className="mt-4 flex flex-wrap gap-1">
            {links.map((l, i) =>
                l.url ? (
                    <Link
                        key={i}
                        href={l.url}
                        preserveScroll
                        className={`rounded border px-3 py-1 text-sm ${l.active ? 'bg-gray-900 text-white' : 'bg-white hover:bg-gray-100'}`}
                        dangerouslySetInnerHTML={{ __html: l.label }}
                    />
                ) : (
                    <span
                        key={i}
                        className="rounded border px-3 py-1 text-sm text-gray-400"
                        dangerouslySetInnerHTML={{ __html: l.label }}
                    />
                ),
            )}
        </div>
    );
}
