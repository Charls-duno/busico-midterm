import { Head } from '@inertiajs/react';
import TerminalLayout from '@/components/terminal-layout';

interface Block { block: string; occupied: number; capacity: number; percent: number }

export default function Occupancy({ blocks }: { blocks: Block[] }) {
    return (
        <TerminalLayout>
            <Head title="Yard occupancy" />
            <h1 className="text-2xl font-semibold">Yard occupancy</h1>
            <div className="overflow-x-auto rounded border">
                <table className="w-full text-left text-sm">
                    <thead className="text-xs uppercase text-gray-500">
                        <tr>
                            <th className="px-3 py-2">Block</th>
                            <th className="px-3 py-2">Occupied</th>
                            <th className="px-3 py-2">Capacity</th>
                            <th className="w-2/5 px-3 py-2">Usage</th>
                        </tr>
                    </thead>
                    <tbody>
                        {blocks.length === 0 && (
                            <tr><td colSpan={4} className="px-3 py-6 text-center text-gray-500">No active placements.</td></tr>
                        )}
                        {blocks.map((b) => (
                            <tr key={b.block} className="border-t">
                                <td className="px-3 py-2">{b.block}</td>
                                <td className="px-3 py-2">{b.occupied}</td>
                                <td className="px-3 py-2">{b.capacity}</td>
                                <td className="px-3 py-2">
                                    <div className="h-5 w-full rounded bg-gray-200">
                                        <div className="h-5 rounded bg-blue-600 text-center text-xs leading-5 text-white"
                                            style={{ width: `${Math.min(b.percent, 100)}%` }}>
                                            {b.percent}%
                                        </div>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </TerminalLayout>
    );
}
