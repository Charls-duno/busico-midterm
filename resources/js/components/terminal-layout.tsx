import { usePage } from '@inertiajs/react';
import { PropsWithChildren } from 'react';
import AppLayout from '@/layouts/app-layout';

type SharedProps = {
    flash?: { success?: string | null };
    errors?: Record<string, string>;
};

export default function TerminalLayout({ children }: PropsWithChildren) {
    const { flash, errors } = usePage<SharedProps>().props;
    const errorList = Object.values(errors ?? {});

    return (
        <AppLayout>
            <div className="space-y-4 p-4">
                {flash?.success && (
                    <div className="rounded bg-green-100 px-4 py-2 text-green-800">{flash.success}</div>
                )}
                {errorList.length > 0 && (
                    <div className="rounded bg-red-100 px-4 py-2 text-red-800">
                        <ul className="list-disc pl-5">
                            {errorList.map((e, i) => (
                                <li key={i}>{e}</li>
                            ))}
                        </ul>
                    </div>
                )}

                {children}
            </div>
        </AppLayout>
    );
}
