<<<<<<< HEAD
import { Head, Link, router } from '@inertiajs/react';
import Pagination from '@/components/pagination';
import TerminalLayout from '@/components/terminal-layout';
import { Container, Paginated } from '@/types/terminal';

export default function ContainersIndex({ containers }: { containers: Paginated<Container> }) {
    const destroy = (id: number) => {
        if (confirm('Delete this container?')) router.delete(`/containers/${id}`, { preserveScroll: true });
    };

    return (
        <TerminalLayout>
            <Head title="Containers" />

            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold">Containers</h1>
                <Link href="/containers/create" className="rounded bg-blue-600 px-3 py-2 text-sm text-white">
                    + New container
                </Link>
            </div>

            <div className="overflow-x-auto rounded border">
                <table className="w-full text-left text-sm">
                    <thead className="text-xs uppercase text-gray-500">
                        <tr>
                            {['Number', 'ISO', 'Vessel', 'Line', 'Cargo', 'Weight (t)', 'Arrived', ''].map((h) => (
                                <th key={h} className="px-3 py-2">{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {containers.data.length === 0 && (
                            <tr><td colSpan={8} className="px-3 py-6 text-center text-gray-500">No containers yet.</td></tr>
                        )}
                        {containers.data.map((c) => (
                            <tr key={c.id} className="border-t">
                                <td className="px-3 py-2">{c.container_number}</td>
                                <td className="px-3 py-2">{c.iso_code}</td>
                                <td className="px-3 py-2">{c.vessel?.vessel_name}</td>
                                <td className="px-3 py-2">{c.vessel?.shipping_line}</td>
                                <td className="px-3 py-2">{c.cargo_description ?? '-'}</td>
                                <td className="px-3 py-2">{c.gross_weight_tons}</td>
                                <td className="px-3 py-2">{String(c.arrival_timestamp).slice(0, 16).replace('T', ' ')}</td>
                                <td className="space-x-2 whitespace-nowrap px-3 py-2 text-right">
                                    <Link href={`/containers/${c.id}/edit`} className="text-blue-600">Edit</Link>
                                    <button onClick={() => destroy(c.id)} className="text-red-600">Delete</button>
                                </td>
=======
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
>>>>>>> d51ebba6aeccfc3e392624c3dd51cebdf4b6775a
                            </tr>
                        ))}
                    </tbody>
                </table>
<<<<<<< HEAD
            </div>

            <Pagination links={containers.links} />
        </TerminalLayout>
    );
}
=======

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
>>>>>>> d51ebba6aeccfc3e392624c3dd51cebdf4b6775a
