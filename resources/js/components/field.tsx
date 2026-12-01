import { PropsWithChildren } from 'react';

export const inputClass = 'w-full rounded border border-gray-300 px-3 py-2 text-sm';

export default function Field({
    label,
    error,
    children,
}: PropsWithChildren<{ label: string; error?: string }>) {
    return (
        <label className="block text-sm">
            <span className="mb-1 block font-medium">{label}</span>
            {children}
            {error && <span className="mt-1 block text-red-600">{error}</span>}
        </label>
    );
}
