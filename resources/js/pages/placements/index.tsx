import { Head, Link, router } from '@inertiajs/react';
import Pagination from '@/components/pagination';
import TerminalLayout from '@/components/terminal-layout';
import { Paginated, YardPlacement } from '@/types/terminal';

export default function PlacementsIndex({ placements }: { placements: Paginated<YardPlacement> }) {
    const destroy = (id: number) => {
        if (confirm('Delete this placement?')) router.delete(`/placements/${id}`, { preserveScroll: true });
    };

    return (
        <TerminalLayout>
            <Head title="Yard placements" />

            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold">Yard placements</h1>
                <Link href="/placements/create" className="rounded bg-blue-600 px-3 py-2 text-sm text-white">
                    + New placement
                </Link>
            </div>

            <div className="overflow-x-auto rounded border">
                <table className="w-full text-left text-sm">
                    <thead className="text-xs uppercase text-gray-500">
                        <tr>
                            {['Container', 'Vessel', 'Block', 'Tier', 'Status', 'Dwell', 'Fee', 'Released', ''].map((h) => (
                                <th key={h} className="px-3 py-2">{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {placements.data.length === 0 && (
                            <tr><td colSpan={9} className="px-3 py-6 text-center text-gray-500">No placements yet.</td></tr>
                        )}
                        {placements.data.map((p) => (
                            <tr key={p.id} className="border-t">
                                <td className="px-3 py-2">{p.container?.container_number}</td>
                                <td className="px-3 py-2">{p.container?.vessel?.vessel_name}</td>
                                <td className="px-3 py-2">{p.yard_block}</td>
                                <td className="px-3 py-2">{p.tier_level}</td>
                                <td className="px-3 py-2">{p.yard_status}</td>
                                <td className="px-3 py-2">{p.dwell_days}</td>
                                <td className="px-3 py-2">{Number(p.demurrage_fee).toFixed(2)}</td>
                                <td className="px-3 py-2">{p.released_at ? String(p.released_at).slice(0, 16).replace('T', ' ') : '-'}</td>
                                <td className="space-x-2 whitespace-nowrap px-3 py-2 text-right">
                                    <Link href={`/placements/${p.id}/edit`} className="text-blue-600">Edit</Link>
                                    <button onClick={() => destroy(p.id)} className="text-red-600">Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <Pagination links={placements.links} />
        </TerminalLayout>
    );
}
