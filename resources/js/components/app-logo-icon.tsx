import { Ship } from 'lucide-react';
import { SVGAttributes } from 'react';

export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return <Ship {...(props as object)} style={{ fill: 'none' }} />;
}
