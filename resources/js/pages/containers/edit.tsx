<<<<<<< HEAD
import { Head } from '@inertiajs/react';
import TerminalLayout from '@/components/terminal-layout';
import { Container } from '@/types/terminal';
import ContainerForm from './container-form';

export default function EditContainer({ container }: { container: Container }) {
    return (
        <TerminalLayout>
            <Head title="Edit container" />
            <h1 className="text-2xl font-semibold">Edit {container.container_number}</h1>
            <ContainerForm container={container} />
        </TerminalLayout>
    );
}
=======
import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEvent } from 'react';

interface Option {
    id: number;
    name: string;
}

interface ContainerData {
    id: number;
    container_id: string;
    iso_code: string;
    shipping_line_id: number | null;
    vessel_id: number | null;
    cargo_description: string | null;
    gross_weight: string | number | null;
    arrival_timestamp: string | null;
}

interface Props {
    container: ContainerData;
    shippingLines: Option[];
    vessels: Option[];
}

export default function Edit({ container, shippingLines, vessels }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        container_id: container.container_id ?? '',
        iso_code: container.iso_code ?? '',
        shipping_line_id: String(container.shipping_line_id ?? ''),
        vessel_id: String(container.vessel_id ?? ''),
        cargo_description: container.cargo_description ?? '',
        gross_weight: String(container.gross_weight ?? ''),
        arrival_timestamp: container.arrival_timestamp?.slice(0, 16) ?? '',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        put(`/containers/${container.id}`);
    };

    const input = 'w-full rounded bg-neutral-800 px-3 py-2';

    return (
        <AppLayout>
            <Head title="Edit Container" />
            <form onSubmit={submit} className="grid grid-cols-2 gap-4 p-4">
                <div>
                    <label>Container ID</label>
                    <input className={input} value={data.container_id} onChange={(e) => setData('container_id', e.target.value)} />
                    {errors.container_id && <p className="text-red-500">{errors.container_id}</p>}
                </div>
                <div>
                    <label>ISO Code</label>
                    <input className={input} value={data.iso_code} onChange={(e) => setData('iso_code', e.target.value)} />
                    {errors.iso_code && <p className="text-red-500">{errors.iso_code}</p>}
                </div>
                <div>
                    <label>Shipping Line</label>
                    <select className={input} value={data.shipping_line_id} onChange={(e) => setData('shipping_line_id', e.target.value)}>
                        <option value="">Select…</option>
                        {shippingLines.map((s) => (
                            <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label>Vessel Name</label>
                    <select className={input} value={data.vessel_id} onChange={(e) => setData('vessel_id', e.target.value)}>
                        <option value="">Select…</option>
                        {vessels.map((v) => (
                            <option key={v.id} value={v.id}>{v.name}</option>
                        ))}
                    </select>
                </div>
                <div className="col-span-2">
                    <label>Cargo Description</label>
                    <input className={input} value={data.cargo_description} onChange={(e) => setData('cargo_description', e.target.value)} />
                </div>
                <div>
                    <label>Gross Weight (tons)</label>
                    <input type="number" step="0.01" className={input} value={data.gross_weight} onChange={(e) => setData('gross_weight', e.target.value)} />
                </div>
                <div>
                    <label>Arrival Timestamp</label>
                    <input type="datetime-local" className={input} value={data.arrival_timestamp} onChange={(e) => setData('arrival_timestamp', e.target.value)} />
                </div>
                <div className="col-span-2 flex gap-2">
                    <button type="submit" disabled={processing} className="rounded bg-blue-600 px-4 py-2 text-white">
                        Update
                    </button>
                    <Link href="/containers" className="rounded bg-neutral-200 px-4 py-2 text-black">
                        Cancel
                    </Link>
                </div>
            </form>
        </AppLayout>
    );
}
>>>>>>> d51ebba6aeccfc3e392624c3dd51cebdf4b6775a
