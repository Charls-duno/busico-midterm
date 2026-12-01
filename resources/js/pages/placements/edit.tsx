import { Head } from '@inertiajs/react';
import TerminalLayout from '@/components/terminal-layout';
import { YardPlacement } from '@/types/terminal';
import PlacementForm from './placement-form';

export default function EditPlacement({ placement, statuses }: { placement: YardPlacement; statuses: string[] }) {
    return (
        <TerminalLayout>
            <Head title="Update placement" />
            <h1 className="text-2xl font-semibold">Update placement</h1>
            <PlacementForm placement={placement} statuses={statuses} />
        </TerminalLayout>
    );
}
