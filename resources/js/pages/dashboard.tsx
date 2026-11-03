import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Dashboard', href: '/dashboard' }];

export default function Dashboard({ stats, placements }: any) {
    const cards = [
        { label: 'Containers', value: stats.containers },
        { label: 'In Yard', value: stats.in_yard },
        { label: 'On Hold', value: stats.on_hold },
        { label: 'Total Demurrage', value: `$${stats.demurrage.toFixed(2)}` },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Yard Dashboard" />
            <div className="flex flex-col gap-4 p-4">
                <div className="grid gap-4 md:grid-cols-4">
                    {cards.map((c) => (
                        <div key={c.label} className="rounded-xl border p-4">
                            <p className="text-sm text-muted-foreground">{c.label}</p>
                            <p className="text-2xl font-bold">{c.value}</p>
                        </div>
                    ))}
                </div>

                <div className="overflow-x-auto rounded-xl border">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b bg-muted/50">
                            <tr>
                                <th className="p-3">Container</th>
                                <th className="p-3">ISO</th>
                                <th className="p-3">Vessel</th>
                                <th className="p-3">Shipping Line</th>
                                <th className="p-3">Block</th>
                                <th className="p-3">Tier</th>
                                <th className="p-3">Status</th>
                                <th className="p-3">Dwell</th>
                                <th className="p-3">Demurrage</th>
                            </tr>
                        </thead>
                        <tbody>
                            {placements.data.map((p: any) => (
                                <tr key={p.id} className="border-b">
                                    <td className="p-3">{p.container.container_number}</td>
                                    <td className="p-3">{p.container.iso_code}</td>
                                    <td className="p-3">{p.container.vessel.vessel_name}</td>
                                    <td className="p-3">{p.container.vessel.shipping_line}</td>
                                    <td className="p-3">{p.yard_block}</td>
                                    <td className="p-3">{p.tier_level}</td>
                                    <td className="p-3">{p.yard_status}</td>
                                    <td className="p-3">{p.dwell_days} d</td>
                                    <td className="p-3">${p.demurrage_fee}</td>
                                </tr>
                            ))}
                            {placements.data.length === 0 && (
                                <tr>
                                    <td colSpan={9} className="p-6 text-center text-muted-foreground">
                                        No yard placements yet.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}