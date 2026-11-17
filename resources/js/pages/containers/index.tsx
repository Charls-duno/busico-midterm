import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';

interface Container {
    id: number;
    container_id: string;
    iso_code: string;
    arrival_timestamp: string;
    shipping_line?: { name: string };
    vessel?: { name: string };
}

interface Props {
    containers: {
        data: Container[];
        links: { url: string | null; label: string; active: boolean }[];
    };
}

export default function Index({ containers }: Props) {
    return (
        <AppLayout>
            <Head title="Containers" />
            <div className="p-4">
                <div className="mb-4 flex items-center justify-between">
                    <h1 className="text-xl font-semibold">Containers</h1>
                    <Link href="/containers/create" className="rounded bg-blue-600 px-3 py-2 text-white">
                        Add Container
                    </Link>
                </div>

                <table className="w-full text-left text-sm">
                    <thead>
                        <tr>
                            <th className="px-3 py-2">Container ID</th>
                            <th className="px-3 py-2">ISO</th>
                            <th className="px-3 py-2">Shipping Line</th>
                            <th className="px-3 py-2">Vessel</th>
                            <th className="px-3 py-2">Arrival</th>
                        </tr>
                    </thead>
                    <tbody>
                        {containers.data.map((c) => (
                            <tr key={c.id}>
                                <td className="px-3 py-2">{c.container_id}</td>
                                <td className="px-3 py-2">{c.iso_code}</td>
                                <td className="px-3 py-2">{c.shipping_line?.name ?? '—'}</td>
                                <td className="px-3 py-2">{c.vessel?.name ?? '—'}</td>
                                <td className="px-3 py-2">{c.arrival_timestamp?.replace('T', ' ')}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                <div className="mt-4 flex gap-1">
                    {containers.links.map((l, i) =>
                        l.url ? (
                            <Link
                                key={i}
                                href={l.url}
                                className={`rounded px-3 py-1 ${l.active ? 'bg-blue-600 text-white' : 'bg-neutral-800'}`}
                                dangerouslySetInnerHTML={{ __html: l.label }}
                            />
                        ) : null,
                    )}
                </div>
            </div>
        </AppLayout>
    );
}