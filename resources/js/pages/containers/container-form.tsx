import { Link, useForm } from '@inertiajs/react';
import Field, { inputClass } from '@/components/field';
import { Container } from '@/types/terminal';

export default function ContainerForm({ container }: { container?: Container }) {
    const { data, setData, post, put, processing, errors } = useForm({
        container_number: container?.container_number ?? '',
        iso_code: container?.iso_code ?? '',
        vessel_name: container?.vessel?.vessel_name ?? '',
        shipping_line: container?.vessel?.shipping_line ?? '',
        cargo_description: container?.cargo_description ?? '',
        gross_weight_tons: container?.gross_weight_tons ?? '',
        arrival_timestamp: container?.arrival_timestamp?.slice(0, 16) ?? '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (container) put(`/containers/${container.id}`);
        else post('/containers');
    };

    return (
        <form onSubmit={submit} className="grid gap-4 rounded border p-6 md:grid-cols-2">
            <Field label="Container number" error={errors.container_number}>
                <input className={inputClass} maxLength={11} value={data.container_number}
                    onChange={(e) => setData('container_number', e.target.value)} />
            </Field>
            <Field label="ISO code" error={errors.iso_code}>
                <input className={inputClass} maxLength={10} value={data.iso_code}
                    onChange={(e) => setData('iso_code', e.target.value)} />
            </Field>
            <Field label="Vessel name" error={errors.vessel_name}>
                <input className={inputClass} value={data.vessel_name}
                    onChange={(e) => setData('vessel_name', e.target.value)} />
            </Field>
            <Field label="Shipping line" error={errors.shipping_line}>
                <input className={inputClass} value={data.shipping_line}
                    onChange={(e) => setData('shipping_line', e.target.value)} />
            </Field>
            <div className="md:col-span-2">
                <Field label="Cargo description" error={errors.cargo_description}>
                    <input className={inputClass} value={data.cargo_description}
                        onChange={(e) => setData('cargo_description', e.target.value)} />
                </Field>
            </div>
            <Field label="Gross weight (tons)" error={errors.gross_weight_tons}>
                <input type="number" step="0.01" className={inputClass} value={data.gross_weight_tons}
                    onChange={(e) => setData('gross_weight_tons', e.target.value)} />
            </Field>
            <Field label="Arrival time" error={errors.arrival_timestamp}>
                <input type="datetime-local" className={inputClass} value={data.arrival_timestamp}
                    onChange={(e) => setData('arrival_timestamp', e.target.value)} />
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
