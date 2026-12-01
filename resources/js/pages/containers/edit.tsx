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
