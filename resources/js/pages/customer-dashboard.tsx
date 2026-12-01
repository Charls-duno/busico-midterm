import { Head, usePage } from '@inertiajs/react';
import { AlertTriangle, Banknote, Check, Package, Warehouse } from 'lucide-react';
import TerminalLayout from '@/components/terminal-layout';
import { statusLabel } from '@/types/terminal';

interface Row {
    id: number;
    container: string;
    iso: string;
    vessel: string | null;
    block: string | null;
    tier: number | null;
    status: string | null;
    dwell: number;
    free_left: number;
    fee: number;
    alert: 'accruing' | 'soon' | null;
    arrived: string | null;
}

interface Props {
    line: string | null;
    rates: { free_days: number; tier1_limit: number; tier1_rate: number; tier2_rate: number };
    rows: Row[];
    vessels: { vessel: string | null; containers: number; in_yard: number; fee: number }[];
    summary: { containers: number; in_yard: number; released: number; accruing: number; soon: number; fee: number };
}

const pill = (s: string | null) =>
    s === 'in_yard'
        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
        : s === 'gated_out' || s === 'loaded'
          ? 'bg-slate-500/10 text-slate-600 dark:text-slate-300'
          : 'bg-amber-500/10 text-amber-700 dark:text-amber-400';

export default function CustomerDashboard({ line, rates, rows, vessels, summary }: Props) {
    const { auth } = usePage().props as unknown as { auth: { user: { name: string } } };
    const plural = (n: number) => (n === 1 ? 'container' : 'containers');

    const banner =
        summary.accruing > 0
            ? {
                  tone: 'border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-400',
                  Icon: AlertTriangle,
                  text: `${summary.accruing} ${plural(summary.accruing)} accruing demurrage. ${summary.fee.toFixed(2)} owed so far.`,
              }
            : summary.soon > 0
              ? {
                    tone: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400',
                    Icon: AlertTriangle,
                    text: `${summary.soon} ${plural(summary.soon)} will start accruing demurrage within 2 days.`,
                }
              : {
                    tone: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
                    Icon: Check,
                    text: summary.fee > 0 ? 'No active demurrage. ' + summary.fee.toFixed(2) + ' was billed on released containers.' : 'No demurrage owed. All containers are within free time.',
                };

    const stats = [
        { label: 'My containers', value: summary.containers, Icon: Package, tone: 'bg-blue-500/10 text-blue-600 dark:text-blue-400' },
        { label: 'In yard', value: summary.in_yard, Icon: Warehouse, tone: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' },
        { label: 'Released', value: summary.released, Icon: Check, tone: 'bg-slate-500/10 text-slate-600 dark:text-slate-300' },
    ];

    return (
        <TerminalLayout>
            <Head title="My Dashboard" />

            <div>
                <h1 className="text-2xl font-semibold tracking-tight">Welcome, {auth.user.name}</h1>
                <p className="text-sm text-muted-foreground">
                    {line ? `Shipping line: ${line}` : 'Your container overview'}
                </p>
            </div>

            {!line ? (
                <p className="rounded-xl border bg-card p-4 text-sm text-muted-foreground">
                    Your account is not linked to a shipping line yet. Please contact the terminal administrator.
                </p>
            ) : (
                <>
                    <div className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${banner.tone}`}>
                        <banner.Icon className="size-4 shrink-0" />
                        {banner.text}
                    </div>

                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                        {stats.map(({ label, value, Icon, tone }) => (
                            <div key={label} className="rounded-xl border bg-card p-4 shadow-sm">
                                <div className="flex items-center justify-between text-sm text-muted-foreground">
                                    {label}
                                    <span className={`flex size-8 items-center justify-center rounded-lg ${tone}`}>
                                        <Icon className="size-4" />
                                    </span>
                                </div>
                                <div className="mt-3 text-3xl font-semibold tracking-tight">{value}</div>
                            </div>
                        ))}
                        <div className="rounded-xl border bg-card p-4 shadow-sm">
                            <div className="flex items-center justify-between text-sm text-muted-foreground">
                                Demurrage owed
                                <span
                                    className={`flex size-8 items-center justify-center rounded-lg ${
                                        summary.fee > 0 ? 'bg-red-500/10 text-red-600 dark:text-red-400' : 'bg-slate-500/10 text-slate-600 dark:text-slate-300'
                                    }`}
                                >
                                    <Banknote className="size-4" />
                                </span>
                            </div>
                            <div className={`mt-3 text-3xl font-semibold tracking-tight ${summary.fee > 0 ? 'text-red-600 dark:text-red-400' : ''}`}>
                                {summary.fee.toFixed(2)}
                            </div>
                        </div>
                    </div>

                    <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
                        <div className="border-b px-4 py-3 font-medium">My containers</div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
                                    <tr>
                                        {['Container', 'Vessel', 'Location', 'Status', 'Free time', 'Dwell', 'Demurrage'].map((h) => (
                                            <th key={h} className="px-4 py-2.5 font-medium">{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {rows.length === 0 && (
                                        <tr><td colSpan={7} className="px-4 py-10 text-center text-muted-foreground">No containers yet.</td></tr>
                                    )}
                                    {rows.map((r) => {
                                        const closed = r.status === 'gated_out' || r.status === 'loaded';
                                        const pct = Math.min(100, Math.round((r.dwell / rates.free_days) * 100));
                                        const bar = r.alert === 'accruing' ? 'bg-red-500' : r.alert === 'soon' ? 'bg-amber-500' : 'bg-emerald-500';

                                        return (
                                            <tr key={r.id} className="transition hover:bg-muted/40">
                                                <td className="px-4 py-3">
                                                    <div className="font-medium">{r.container}</div>
                                                    <div className="text-xs text-muted-foreground">{r.iso}</div>
                                                </td>
                                                <td className="px-4 py-3">{r.vessel}</td>
                                                <td className="px-4 py-3">{r.block ? `${r.block} · Tier ${r.tier}` : 'On the way'}</td>
                                                <td className="px-4 py-3">
                                                    {r.status ? (
                                                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${pill(r.status)}`}>
                                                            <span className="size-1.5 rounded-full bg-current" />
                                                            {statusLabel(r.status)}
                                                        </span>
                                                    ) : (
                                                        <span className="text-xs text-muted-foreground">On the way</span>
                                                    )}
                                                </td>
                                                <td className="min-w-36 px-4 py-3">
                                                    {closed ? (
                                                        <span className="text-xs text-muted-foreground">Closed</span>
                                                    ) : (
                                                        <>
                                                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                                                                <div className={`h-full rounded-full ${bar}`} style={{ width: `${pct}%` }} />
                                                            </div>
                                                            <div className="mt-1 text-xs text-muted-foreground">
                                                                {r.alert === 'accruing' ? 'Fees running' : `${r.free_left} free days left`}
                                                            </div>
                                                        </>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3">{r.dwell} d</td>
                                                <td className={`px-4 py-3 ${r.fee > 0 ? 'font-semibold text-red-600 dark:text-red-400' : ''}`}>
                                                    {r.fee.toFixed(2)}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="grid gap-3 lg:grid-cols-2">
                        <div className="rounded-xl border bg-card p-4 shadow-sm">
                            <div className="mb-3 font-medium">My vessels</div>
                            {vessels.length === 0 && <p className="text-sm text-muted-foreground">No vessels yet.</p>}
                            <div className="divide-y">
                                {vessels.map((v) => (
                                    <div key={v.vessel ?? 'none'} className="flex items-center justify-between py-2 text-sm">
                                        <div>
                                            <div className="font-medium">{v.vessel}</div>
                                            <div className="text-xs text-muted-foreground">
                                                {v.containers} {plural(v.containers)} · {v.in_yard} in yard
                                            </div>
                                        </div>
                                        <div className={v.fee > 0 ? 'font-semibold text-red-600 dark:text-red-400' : 'text-muted-foreground'}>
                                            {v.fee.toFixed(2)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="rounded-xl border bg-card p-4 shadow-sm">
                            <div className="mb-3 font-medium">How demurrage works</div>
                            <ul className="space-y-2 text-sm text-muted-foreground">
                                <li>Days 1 to {rates.free_days}: free</li>
                                <li>Days {rates.free_days + 1} to {rates.tier1_limit}: {rates.tier1_rate.toFixed(2)} per day</li>
                                <li>After day {rates.tier1_limit}: {rates.tier2_rate.toFixed(2)} per day</li>
                                <li>The count stops when the container leaves the yard.</li>
                            </ul>
                        </div>
                    </div>
                </>
            )}
        </TerminalLayout>
    );
}
