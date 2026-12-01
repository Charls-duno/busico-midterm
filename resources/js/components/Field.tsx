import { PropsWithChildren } from 'react';
import InputError from '@/components/input-error';

export const inputClass =
    'w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20';

interface FieldProps extends PropsWithChildren {
    label: string;
    error?: string;
}

export default function Field({ label, error, children }: FieldProps) {
    return (
        <label className="grid gap-1.5 text-sm font-medium">
            <span>{label}</span>
            {children}
            <InputError message={error} />
        </label>
    );
}

export { Field };
