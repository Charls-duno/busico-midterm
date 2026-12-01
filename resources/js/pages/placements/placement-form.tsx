import { Link, useForm } from '@inertiajs/react';
import Field, { inputClass } from '@/components/field';
import { YardPlacement } from '@/types/terminal';

interface Props {
    statuses: string[];
    containers?: { id: number; container_number: string }[];
    placement?: YardPlacement;
}

export default function PlacementForm({ statuses, containers = [], placement }: Props) {
    const preselected =
        typeof window !== 'undefined' ? Number(new URLSearchParams(window.location.search).get('container_id')) || '' : '';

    const { data, setData, post, put, processing, errors } = useForm({
        container_id: placement?.container_id ?? (preselected as number | ''),
        yard_block: placement?.yard_block ?? '',
        tier_level: placement?.tier_level ?? ('' as number | ''),
        yard_status: placement?.yard_status ?? statuses[0] ?? '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (placement) put(`/placements/${placement.id}`);
        else post('/placements');
    };

    return (
        <form onSubmit={submit} className="grid gap-4 rounded border p-6 md:grid-cols-2">
            <Field label="Container" error={errors.container_id}>
                {placement ? (
                    <input className={inputClass} disabled value={placement.container?.container_number ?? ''} />
                ) : (
                    <select className={inputClass} value={data.container_id}
                        onChange={(e) => setData('container_id', e.target.value ? Number(e.target.value) : '')}>
                        <option value="">Select container</option>
                        {containers.map((c) => (
                            <option key={c.id} value={c.id}>{c.container_number}</option>
                        ))}
                    </select>
                )}
            </Field>
            <Field label="Status" error={errors.yard_status}>
                <select className={inputClass} value={data.yard_status}
                    onChange={(e) => setData('yard_status', e.target.value)}>
                    {statuses.map((s) => (
                        <option key={s} value={s}>{s === 'gated_out' ? 'Departed' : s.replace('_', ' ')}</option>
                    ))}
                </select>
            </Field>
            <Field label="Yard block (e.g. A1)" error={errors.yard_block}>
                <input className={inputClass} maxLength={10} value={data.yard_block}
                    onChange={(e) => setData('yard_block', e.target.value)} />
            </Field>
            <Field label="Tier level (1-5)" error={errors.tier_level}>
                <input type="number" min={1} max={5} className={inputClass} value={data.tier_level}
                    onChange={(e) => setData('tier_level', e.target.value ? Number(e.target.value) : '')} />
            </Field>

            <div className="flex gap-2 md:col-span-2">
                <button disabled={processing} className="rounded bg-blue-600 px-4 py-2 text-sm text-white disabled:opacity-50">
                    Save
                </button>
                <Link href="/dashboard" className="rounded border px-4 py-2 text-sm">Cancel</Link>
            </div>
        </form>
    );
}
