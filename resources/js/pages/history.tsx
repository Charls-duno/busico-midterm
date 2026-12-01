import { Head } from '@inertiajs/react';
import Pagination from '@/components/pagination';
import TerminalLayout from '@/components/terminal-layout';
import { HistoryRow, Paginated, statusBadge, statusLabel } from '@/types/terminal';

export default function History({ history }: { history: Paginated<HistoryRow> }) {
    return (
        <TerminalLayout>
            <Head title="History" />
            <h1 className="text-2xl font-semibold">History</h1>

            <div className="overflow-x-auto rounded border">
                <table className="w-full text-left text-sm">
                    <thead className="text-xs uppercase text-gray-500">
                        <tr>
                            {['Container', 'Vessel', 'Block', 'Tier', 'Status', 'Placed', 'Released', 'Dwell', 'Fee'].map((h) => (
                                <th key={h} className="px-3 py-2">{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {history.data.length === 0 && (
                            <tr><td colSpan={9} className="px-3 py-6 text-center text-gray-500">No history yet.</td></tr>
                        )}
                        {history.data.map((h) => (
                            <tr key={h.id} className="border-t">
                                <td className="px-3 py-2 font-medium">{h.container}</td>
                                <td className="px-3 py-2">{h.vessel}</td>
                                <td className="px-3 py-2">{h.block}</td>
                                <td className="px-3 py-2">{h.tier}</td>
                                <td className="px-3 py-2">
                                    <span className={`rounded px-2 py-0.5 text-xs capitalize ${statusBadge(h.status)}`}>
                                        {statusLabel(h.status)}
                                    </span>
                                </td>
                                <td className="px-3 py-2">{h.placed ?? '-'}</td>
                                <td className="px-3 py-2">{h.released ?? '-'}</td>
                                <td className="px-3 py-2">{h.dwell} d</td>
                                <td className="px-3 py-2">{h.fee.toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <Pagination links={history.links} />
        </TerminalLayout>
    );
}
