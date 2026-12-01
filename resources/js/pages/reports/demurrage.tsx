import { Head } from '@inertiajs/react';
import TerminalLayout from '@/components/terminal-layout';
import { statusLabel } from '@/types/terminal';

interface Row {
    id: number;
    container: string | null;
    vessel: string | null;
    status: string;
    dwell: number;
    free_left: number;
    fee: number;
}

export default function Demurrage({ rows, total, free_days }: { rows: Row[]; total: number; free_days: number }) {
    return (
        <TerminalLayout>
            <Head title="Demurrage" />
            <h1 className="text-2xl font-semibold">Demurrage</h1>
            <p className="text-sm text-gray-500">
                Fees start after {free_days} free days. Released containers stop counting when they left the yard.
            </p>

            <div className="overflow-x-auto rounded border">
                <table className="w-full text-left text-sm">
                    <thead className="text-xs uppercase text-gray-500">
                        <tr>
                            {['Container', 'Vessel', 'Status', 'Dwell (days)', 'Free days left', 'Fee'].map((h) => (
                                <th key={h} className="px-3 py-2">{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.length === 0 && (
                            <tr><td colSpan={6} className="px-3 py-6 text-center text-gray-500">No placements yet.</td></tr>
                        )}
                        {rows.map((r) => (
                            <tr key={r.id} className="border-t">
                                <td className="px-3 py-2">{r.container}</td>
                                <td className="px-3 py-2">{r.vessel}</td>
                                <td className="px-3 py-2 capitalize">{statusLabel(r.status)}</td>
                                <td className="px-3 py-2">{r.dwell}</td>
                                <td className="px-3 py-2">{r.free_left}</td>
                                <td className={`px-3 py-2 ${r.fee > 0 ? 'font-semibold text-red-600' : ''}`}>{r.fee.toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot>
                        <tr className="border-t font-bold">
                            <td colSpan={5} className="px-3 py-2 text-right">Total</td>
                            <td className="px-3 py-2">{total.toFixed(2)}</td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        </TerminalLayout>
    );
}
