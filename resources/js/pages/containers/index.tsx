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
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <Pagination links={containers.links} />
        </TerminalLayout>
    );
}
