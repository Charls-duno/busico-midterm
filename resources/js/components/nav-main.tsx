import { SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';

type Item = NavItem & { url?: string; href?: string };

export function NavMain({ items = [] }: { items: NavItem[] }) {
    const page = usePage();
    const current = page.url.split('?')[0];
    const { auth } = page.props as unknown as { auth?: { user?: { role?: string } } };
    const isAdmin = auth?.user?.role === 'admin';

    const links = (items as Item[])
        .map((item) => ({ item, to: String(item.url ?? item.href ?? '/dashboard') }))
        .filter(({ to }) => isAdmin || to === '/dashboard');

    return (
        <SidebarGroup className="px-2 py-0">
            <SidebarGroupLabel>Platform</SidebarGroupLabel>
            <SidebarMenu>
                {links.map(({ item, to }) => (
                    <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton asChild isActive={current === to || current.startsWith(to + '/')}>
                            <Link href={to} prefetch>
                                {item.icon && <item.icon />}
                                <span>{isAdmin ? item.title : 'My Dashboard'}</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                ))}
            </SidebarMenu>
        </SidebarGroup>
    );
}
