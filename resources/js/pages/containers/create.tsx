import { Head } from '@inertiajs/react';
import TerminalLayout from '@/components/terminal-layout';
import ContainerForm from './container-form';

export default function CreateContainer() {
    return (
        <TerminalLayout>
            <Head title="New container" />
            <h1 className="text-2xl font-semibold">New container</h1>
            <ContainerForm />
        </TerminalLayout>
    );
}
