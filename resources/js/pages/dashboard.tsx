<<<<<<< HEAD
import { Head, Link, router } from '@inertiajs/react';
import { Banknote, Check, Package, Pause, Warehouse } from 'lucide-react';
import { useState } from 'react';
import Pagination from '@/components/pagination';
import TerminalLayout from '@/components/terminal-layout';
import { ActivityRow, Paginated, statusLabel } from '@/types/terminal';
=======
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { FormEvent, ReactNode, useState } from 'react';
>>>>>>> d51ebba6aeccfc3e392624c3dd51cebdf4b6775a

interface Props {
    summary: { containers: number; in_yard: number; on_hold: number; released: number; demurrage: number };
    activity: Paginated<ActivityRow>;
    statuses: string[];
    filters: { status: string | null };
}

<<<<<<< HEAD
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
=======
type FormValues = {
    container_id: string;
    iso_code: string;
    shipping_line: string;
    vessel_name: string;
    cargo_description: string;
    gross_weight_tons: string;
    arrival_timestamp: string;
};

type Status = 'in_yard' | 'on_hold' | 'departed';

type Row = FormValues & {
    id: number;
    location: string | null;
    status: Status | null;
    placement_id: number | null;
    dwell_days: number;
    overdue_days: number;
    demurrage_fee: number;
};

type Action = 'held' | 'released' | 'departed' | 'returned';

type Movement = {
    id: number;
    container_id: string;
    action: Action;
    location: string;
    at: string;
};

type Filters = { search?: string; status?: string; block?: string };
type PageLink = { url: string | null; label: string; active: boolean };

type Props = {
    stats: { containers: number; in_yard: number; on_hold: number; total_demurrage: number };
    containers: { data: Row[]; links: PageLink[] };
    history: Movement[];
    filters: Filters;
    shippingLines: string[];
    vessels: string[];
};

const blank: FormValues = {
    container_id: '',
    iso_code: '',
    shipping_line: '',
    vessel_name: '',
    cargo_description: '',
    gross_weight_tons: '',
    arrival_timestamp: '',
};

const badge: Record<Status, string> = {
    in_yard: 'bg-green-100 text-green-800',
    on_hold: 'bg-yellow-100 text-yellow-800',
    departed: 'bg-gray-200 text-gray-700',
};

const actionBadge: Record<Action, string> = {
    held: 'bg-yellow-100 text-yellow-800',
    released: 'bg-green-100 text-green-800',
    departed: 'bg-purple-100 text-purple-800',
    returned: 'bg-gray-200 text-gray-700',
};

const input =
    'w-full rounded border border-neutral-300 bg-white px-3 py-2 text-black dark:border-neutral-600 dark:bg-neutral-800 dark:text-white';

const cleanParams = (f: Filters): Record<string, string> =>
    Object.fromEntries(Object.entries(f).filter(([, v]) => v !== undefined && v !== '')) as Record<string, string>;

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
    return (
        <div>
            <label className="mb-1 block text-sm font-medium">{label}</label>
            {children}
            {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
        </div>
    );
}

function AddContainerForm({
    shippingLines,
    vessels,
    onDone,
}: {
    shippingLines: string[];
    vessels: string[];
    onDone: () => void;
}) {
    const form = useForm<FormValues>(blank);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post('/containers', { preserveScroll: true, onSuccess: () => onDone() });
    };

    const set = (key: keyof FormValues) => (e: { target: { value: string } }) => form.setData(key, e.target.value);

    return (
        <form
            onSubmit={submit}
            className="border-sidebar-border/70 dark:border-sidebar-border grid gap-4 rounded-xl border p-6 md:grid-cols-2"
        >
            <Field label="Container ID" error={form.errors.container_id}>
                <input className={input} placeholder="MSCU1234567" value={form.data.container_id} onChange={set('container_id')} />
            </Field>
            <Field label="ISO Code" error={form.errors.iso_code}>
                <input className={input} placeholder="22G1" value={form.data.iso_code} onChange={set('iso_code')} />
            </Field>
            <Field label="Shipping Line" error={form.errors.shipping_line}>
                <input className={input} list="lines" value={form.data.shipping_line} onChange={set('shipping_line')} />
                <datalist id="lines">{shippingLines.map((n) => <option key={n} value={n} />)}</datalist>
            </Field>
            <Field label="Vessel Name" error={form.errors.vessel_name}>
                <input className={input} list="vessels" value={form.data.vessel_name} onChange={set('vessel_name')} />
                <datalist id="vessels">{vessels.map((n) => <option key={n} value={n} />)}</datalist>
            </Field>
            <div className="md:col-span-2">
                <Field label="Cargo Description" error={form.errors.cargo_description}>
                    <input className={input} value={form.data.cargo_description} onChange={set('cargo_description')} />
                </Field>
            </div>
            <Field label="Gross Weight (tons)" error={form.errors.gross_weight_tons}>
                <input type="number" step="0.01" className={input} value={form.data.gross_weight_tons} onChange={set('gross_weight_tons')} />
            </Field>
            <Field label="Arrival Timestamp" error={form.errors.arrival_timestamp}>
                <input type="datetime-local" className={input} value={form.data.arrival_timestamp} onChange={set('arrival_timestamp')} />
            </Field>
            <div className="flex gap-2 md:col-span-2">
                <button disabled={form.processing} className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50">
                    Save
                </button>
                <button type="button" onClick={onDone} className="rounded bg-neutral-200 px-4 py-2 text-black">
                    Cancel
                </button>
            </div>
        </form>
    );
}

export default function Dashboard({ stats, containers, history, filters, shippingLines, vessels }: Props) {
    const { flash } = usePage<{ flash?: { success?: string | null } }>().props;
    const [adding, setAdding] = useState(false);
    const [actionError, setActionError] = useState<string | null>(null);
    const [filter, setFilter] = useState<Required<Filters>>({
        search: filters.search ?? '',
        status: filters.status ?? '',
        block: filters.block ?? '',
    });

    const cards: [string, string | number][] = [
        ['Containers', stats.containers],
        ['In yard', stats.in_yard],
        ['On hold', stats.on_hold],
        ['Total demurrage', `$${Number(stats.total_demurrage).toFixed(2)}`],
    ];

    const applyFilters = (e: FormEvent) => {
        e.preventDefault();
        router.get('/dashboard', cleanParams(filter), { preserveState: true, preserveScroll: true, replace: true });
    };

    const clearFilters = () => {
        setFilter({ search: '', status: '', block: '' });
        router.get('/dashboard', {}, { preserveState: true, preserveScroll: true, replace: true });
    };

    const remove = (c: Row) => {
        if (confirm(`Delete ${c.container_id} and its yard placements?`)) {
            router.delete(`/containers/${c.id}`, { preserveScroll: true });
        }
    };

    const changeStatus = (c: Row, status: Status) => {
        if (c.placement_id === null) return;
        if (status === 'departed' && !confirm(`Mark ${c.container_id} as departed?`)) return;

        setActionError(null);
        router.patch(
            `/yard-placements/${c.placement_id}/status`,
            { yard_status: status },
            {
                preserveScroll: true,
                onError: (errs) => setActionError(Object.values(errs).join(' ')),
            },
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                {flash?.success && (
                    <div className="rounded border border-green-300 bg-green-100 px-4 py-2 text-green-800">{flash.success}</div>
                )}
                {actionError && (
                    <div className="rounded border border-red-300 bg-red-100 px-4 py-2 text-red-800">{actionError}</div>
                )}

                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                    {cards.map(([label, value]) => (
                        <div
                            key={label}
                            className="border-sidebar-border/70 dark:border-sidebar-border rounded-xl border p-4 text-center"
                        >
                            <div className="text-sm opacity-70">{label}</div>
                            <div className="text-2xl font-bold">{value}</div>
>>>>>>> d51ebba6aeccfc3e392624c3dd51cebdf4b6775a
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

<<<<<<< HEAD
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
=======
                <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xl font-semibold">Containers</h2>
                    <button onClick={() => setAdding(true)} className="rounded bg-blue-600 px-4 py-2 text-white">
                        + Add Container
                    </button>
                </div>

                <form onSubmit={applyFilters} className="grid gap-2 md:grid-cols-5">
                    <input
                        className={`${input} md:col-span-2`}
                        placeholder="Search ID, ISO, vessel, line, cargo"
                        value={filter.search}
                        onChange={(e) => setFilter({ ...filter, search: e.target.value })}
                    />
                    <select className={input} value={filter.status} onChange={(e) => setFilter({ ...filter, status: e.target.value })}>
                        <option value="">All statuses</option>
                        <option value="in_yard">in_yard</option>
                        <option value="on_hold">on_hold</option>
                        <option value="departed">departed</option>
                    </select>
                    <input
                        className={input}
                        placeholder="Block (e.g. A2)"
                        value={filter.block}
                        onChange={(e) => setFilter({ ...filter, block: e.target.value })}
                    />
                    <div className="flex gap-2">
                        <button className="flex-1 rounded bg-neutral-800 px-4 py-2 text-white dark:bg-neutral-200 dark:text-black">
                            Search
                        </button>
                        <button type="button" onClick={clearFilters} className="rounded border px-4 py-2">
                            Clear
                        </button>
                    </div>
                </form>

                {adding && (
                    <div>
                        <h3 className="mb-2 font-medium">Add Container</h3>
                        <AddContainerForm shippingLines={shippingLines} vessels={vessels} onDone={() => setAdding(false)} />
                    </div>
                )}

                <div className="border-sidebar-border/70 dark:border-sidebar-border overflow-x-auto rounded-xl border">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-neutral-100 dark:bg-neutral-800">
                            <tr>
                                {['Container ID', 'ISO', 'Line', 'Vessel', 'Cargo', 'Weight (t)', 'Arrival', 'Location', 'Status', 'Dwell', 'Fee', ''].map((h, i) => (
                                    <th key={i} className="px-3 py-2">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {containers.data.length === 0 && (
                                <tr>
                                    <td colSpan={12} className="px-3 py-6 text-center opacity-60">
                                        No containers found.
                                    </td>
                                </tr>
                            )}
                            {containers.data.map((c) => (
                                <tr
                                    key={c.id}
                                    className={`border-sidebar-border/70 dark:border-sidebar-border border-t ${
                                        c.overdue_days > 0 ? 'bg-red-50 dark:bg-red-950/30' : ''
                                    }`}
                                >
                                    <td className="px-3 py-2">{c.container_id}</td>
                                    <td className="px-3 py-2">{c.iso_code}</td>
                                    <td className="px-3 py-2">{c.shipping_line}</td>
                                    <td className="px-3 py-2">{c.vessel_name}</td>
                                    <td className="px-3 py-2">{c.cargo_description}</td>
                                    <td className="px-3 py-2">{c.gross_weight_tons}</td>
                                    <td className="px-3 py-2">{c.arrival_timestamp.replace('T', ' ')}</td>
                                    <td className="px-3 py-2">{c.location ?? '—'}</td>
                                    <td className="px-3 py-2">
                                        {c.status ? (
                                            <span className={`rounded px-2 py-0.5 text-xs ${badge[c.status]}`}>{c.status}</span>
                                        ) : (
                                            '—'
                                        )}
                                    </td>
                                    <td className="px-3 py-2">
                                        {c.status ? `${c.dwell_days}d` : '—'}
                                        {c.overdue_days > 0 && (
                                            <span className="ml-2 rounded bg-red-600 px-2 py-0.5 text-xs text-white">
                                                {c.overdue_days}d overdue
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-3 py-2">{c.status ? `$${Number(c.demurrage_fee).toFixed(2)}` : '—'}</td>
                                    <td className="space-x-2 whitespace-nowrap px-3 py-2">
                                        {c.placement_id !== null && c.status === 'in_yard' && (
                                            <button onClick={() => changeStatus(c, 'on_hold')} className="text-yellow-600">Hold</button>
                                        )}
                                        {c.placement_id !== null && c.status === 'on_hold' && (
                                            <button onClick={() => changeStatus(c, 'in_yard')} className="text-green-600">Release</button>
                                        )}
                                        {c.placement_id !== null && c.status !== 'departed' && (
                                            <button onClick={() => changeStatus(c, 'departed')} className="text-purple-500">Depart</button>
                                        )}
                                        <button onClick={() => remove(c)} className="text-red-500">Delete</button>
>>>>>>> d51ebba6aeccfc3e392624c3dd51cebdf4b6775a
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {containers.links.length > 3 && (
                    <div className="flex flex-wrap gap-1">
                        {containers.links.map((l, i) =>
                            l.url ? (
                                <Link
                                    key={i}
                                    href={l.url}
                                    preserveScroll
                                    className={`rounded border px-3 py-1 text-sm ${l.active ? 'border-blue-600 bg-blue-600 text-white' : ''}`}
                                    dangerouslySetInnerHTML={{ __html: l.label }}
                                />
                            ) : (
                                <span
                                    key={i}
                                    className="rounded border px-3 py-1 text-sm opacity-40"
                                    dangerouslySetInnerHTML={{ __html: l.label }}
                                />
                            ),
                        )}
                    </div>
                )}

                <div>
                    <h2 className="mb-2 text-xl font-semibold">Recent History</h2>
                    <div className="border-sidebar-border/70 dark:border-sidebar-border overflow-x-auto rounded-xl border">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-neutral-100 dark:bg-neutral-800">
                                <tr>
                                    {['Date & time', 'Container', 'Action', 'Location'].map((h) => (
                                        <th key={h} className="px-3 py-2">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {history.length === 0 && (
                                    <tr>
                                        <td colSpan={4} className="px-3 py-6 text-center opacity-60">
                                            No history yet. Hold, release or depart a container to see it here.
                                        </td>
                                    </tr>
                                )}
                                {history.map((m) => (
                                    <tr key={m.id} className="border-sidebar-border/70 dark:border-sidebar-border border-t">
                                        <td className="px-3 py-2">{m.at}</td>
                                        <td className="px-3 py-2">{m.container_id}</td>
                                        <td className="px-3 py-2">
                                            <span className={`rounded px-2 py-0.5 text-xs ${actionBadge[m.action]}`}>{m.action}</span>
                                        </td>
                                        <td className="px-3 py-2">{m.location}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <Pagination links={activity.links} />
        </TerminalLayout>
    );
}
