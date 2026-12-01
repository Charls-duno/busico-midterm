import { Head, Link, router } from '@inertiajs/react';
import { Banknote, Check, Package, Pause, Warehouse } from 'lucide-react';
import { useState } from 'react';
import Pagination from '@/components/pagination';
import TerminalLayout from '@/components/terminal-layout';
import { ActivityRow, Paginated, statusLabel } from '@/types/terminal';

interface Props {
    summary: { containers: number; in_yard: number; on_hold: number; released: number; demurrage: number };
    activity: Paginated<ActivityRow>;
    statuses: string[];
    filters: { status: string | null };
}

const pill = (s: string | null) =>
    s === 'in_yard'
        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
        : s === 'gated_out' || s === 'loaded'
          ? 'bg-slate-500/10 text-slate-600 dark:text-slate-300'
          : 'bg-amber-500/10 text-amber-700 dark:text-amber-400';

export default function Dashboard({ summary, activity, statuses, filters }: Props) {
    const [status, setStatus] = useState(filters.status ?? '');

    const applyFilter = (value: string) => {
        setStatus(value);
        router.get('/dashboard', value ? { status: value } : {}, { preserveState: true, replace: true });
    };

    const destroy = (id: number) => {
        if (confirm('Delete this container?')) router.delete(`/containers/${id}`, { preserveScroll: true });
    };

    const stats = [
        { label: 'Containers', value: summary.containers, icon: Package, tone: 'bg-blue-500/10 text-blue-600 dark:text-blue-400' },
        { label: 'In yard', value: summary.in_yard, icon: Warehouse, tone: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' },
        { label: 'On hold', value: summary.on_hold, icon: Pause, tone: 'bg-amber-500/10 text-amber-600 dark:text-amber-400' },
        { label: 'Released', value: summary.released, icon: Check, tone: 'bg-slate-500/10 text-slate-600 dark:text-slate-300' },
    ];

    const tabs = [{ value: '', label: 'All' }, ...statuses.map((s) => ({ value: s, label: statusLabel(s) }))];
    const owing = summary.demurrage > 0;

    return (
        <TerminalLayout>
            <Head title="Dashboard" />

            <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
                    <p className="text-sm text-muted-foreground">Container yard overview</p>
                </div>
                <div className="flex gap-2">
                    <Link href="/reports/occupancy" className="rounded-lg border bg-card px-3.5 py-2 text-sm font-medium transition hover:bg-muted">
                        Occupancy
                    </Link>
                    <Link href="/containers/create" className="rounded-lg bg-primary px-3.5 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90">
                        + Container
                    </Link>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
                {stats.map(({ label, value, icon: Icon, tone }) => (
                    <div key={label} className="rounded-xl border bg-card p-4 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">{label}</span>
                            <span className={`flex size-8 items-center justify-center rounded-lg ${tone}`}>
                                <Icon className="size-4" />
                            </span>
                        </div>
                        <div className="mt-3 text-3xl font-semibold tracking-tight">{value}</div>
                    </div>
                ))}

                <Link
                    href="/reports/demurrage"
                    className="col-span-2 rounded-xl border bg-card p-4 shadow-sm transition hover:bg-muted/50 lg:col-span-1"
                >
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Demurrage</span>
                        <span
                            className={`flex size-8 items-center justify-center rounded-lg ${
                                owing ? 'bg-red-500/10 text-red-600 dark:text-red-400' : 'bg-slate-500/10 text-slate-600 dark:text-slate-300'
                            }`}
                        >
                            <Banknote className="size-4" />
                        </span>
                    </div>
                    <div className={`mt-3 text-3xl font-semibold tracking-tight ${owing ? 'text-red-600 dark:text-red-400' : ''}`}>
                        {summary.demurrage.toFixed(2)}
                    </div>
                </Link>
            </div>

            <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3">
                    <h2 className="font-medium">Container activity</h2>
                    <div className="inline-flex rounded-lg bg-muted p-1">
                        {tabs.map((t) => (
                            <button
                                key={t.value}
                                onClick={() => applyFilter(t.value)}
                                className={`rounded-md px-3 py-1 text-sm capitalize transition ${
                                    status === t.value ? 'bg-background font-medium shadow-sm' : 'text-muted-foreground hover:text-foreground'
                                }`}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
                            <tr>
                                {['Container', 'Vessel', 'Location', 'Status', 'Dwell', 'Demurrage', 'Arrived', ''].map((h) => (
                                    <th key={h} className="px-4 py-2.5 font-medium">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {activity.data.length === 0 && (
                                <tr>
                                    <td colSpan={8} className="px-4 py-10 text-center text-muted-foreground">No containers found.</td>
                                </tr>
                            )}
                            {activity.data.map((r) => (
                                <tr key={r.id} className="transition hover:bg-muted/40">
                                    <td className="px-4 py-3">
                                        <div className="font-medium">{r.container}</div>
                                        <div className="text-xs text-muted-foreground">{r.iso}</div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div>{r.vessel}</div>
                                        <div className="text-xs text-muted-foreground">{r.line}</div>
                                    </td>
                                    <td className="px-4 py-3">{r.block ? `${r.block} · Tier ${r.tier}` : '-'}</td>
                                    <td className="px-4 py-3">
                                        {r.status ? (
                                            <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${pill(r.status)}`}>
                                                <span className="size-1.5 rounded-full bg-current" />
                                                {statusLabel(r.status)}
                                            </span>
                                        ) : (
                                            <span className="text-xs text-muted-foreground">Not placed</span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3">{r.dwell !== null ? `${r.dwell} d` : '-'}</td>
                                    <td className={`px-4 py-3 ${r.demurrage ? 'font-semibold text-red-600 dark:text-red-400' : ''}`}>
                                        {r.demurrage !== null ? r.demurrage.toFixed(2) : '-'}
                                    </td>
                                    <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{r.arrived}</td>
                                    <td className="whitespace-nowrap px-4 py-3 text-right">
                                        <div className="flex justify-end gap-3 text-sm">
                                            {r.placement_id ? (
                                                <Link href={`/placements/${r.placement_id}/edit`} className="font-medium text-emerald-600 hover:underline dark:text-emerald-400">
                                                    Update placement
                                                </Link>
                                            ) : (
                                                <Link href={`/placements/create?container_id=${r.id}`} className="font-medium text-emerald-600 hover:underline dark:text-emerald-400">
                                                    Place
                                                </Link>
                                            )}
                                            <Link href={`/containers/${r.id}/edit`} className="font-medium text-blue-600 hover:underline dark:text-blue-400">
                                                Edit
                                            </Link>
                                            <button onClick={() => destroy(r.id)} className="font-medium text-red-600 hover:underline dark:text-red-400">
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <Pagination links={activity.links} />
        </TerminalLayout>
    );
}
