import { Head } from '@inertiajs/react';
import Pagination from '@/components/pagination';
import TerminalLayout from '@/components/terminal-layout';
import { Paginated, VesselRow } from '@/types/terminal';

export default function Vessels({ vessels }: { vessels: Paginated<VesselRow> }) {
    return (
        <TerminalLayout>
            <Head title="Vessels" />
            <h1 className="text-2xl font-semibold">Vessels</h1>

            <div className="overflow-x-auto rounded border">
                <table className="w-full text-left text-sm">
                    <thead className="text-xs uppercase text-gray-500">
                        <tr>
                            {['Vessel', 'Shipping line', 'Containers', 'In yard', 'Departed', 'Demurrage'].map((h) => (
                                <th key={h} className="px-3 py-2">{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {vessels.data.length === 0 && (
                            <tr><td colSpan={6} className="px-3 py-6 text-center text-gray-500">No vessels yet.</td></tr>
                        )}
                        {vessels.data.map((v) => (
                            <tr key={v.id} className="border-t">
                                <td className="px-3 py-2 font-medium">{v.vessel}</td>
                                <td className="px-3 py-2">{v.line}</td>
                                <td className="px-3 py-2">{v.containers}</td>
                                <td className="px-3 py-2">{v.in_yard}</td>
                                <td className="px-3 py-2">{v.departed}</td>
                                <td className={`px-3 py-2 ${v.demurrage > 0 ? 'font-semibold text-red-600' : ''}`}>
                                    {v.demurrage.toFixed(2)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <Pagination links={vessels.links} />
        </TerminalLayout>
    );
}
