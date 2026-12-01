import { Head } from '@inertiajs/react';
import TerminalLayout from '@/components/terminal-layout';
import PlacementForm from './placement-form';

interface Props {
    containers: { id: number; container_number: string }[];
    statuses: string[];
}

export default function CreatePlacement({ containers, statuses }: Props) {
    return (
        <TerminalLayout>
            <Head title="New placement" />
            <h1 className="text-2xl font-semibold">Place container in yard</h1>
            <PlacementForm containers={containers} statuses={statuses} />
        </TerminalLayout>
    );
}
