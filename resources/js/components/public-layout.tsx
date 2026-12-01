import { Link, usePage } from '@inertiajs/react';
import { PropsWithChildren } from 'react';

export default function PublicLayout({ children }: PropsWithChildren) {
    const props = usePage().props as unknown as { auth?: { user?: unknown } };
    const loggedIn = Boolean(props.auth?.user);

    const link = 'text-sm text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white';

    return (
        <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
            <header className="border-b border-slate-200 dark:border-slate-800">
                <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
                    <Link href="/" className="text-lg font-semibold">
                        Seaport Yard
                    </Link>
                    <nav className="flex items-center gap-5">
                        <Link href="/" className={link}>Home</Link>
                        <Link href="/about" className={link}>About</Link>
                        {loggedIn ? (
                            <Link href="/dashboard" className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-slate-900">
                                Dashboard
                            </Link>
                        ) : (
                            <>
                                <Link href="/login" className={link}>Log in</Link>
                                <Link href="/register" className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-slate-900">
                                    Sign up
                                </Link>
                            </>
                        )}
                    </nav>
                </div>
            </header>
            <main>{children}</main>
            <footer className="border-t border-slate-200 py-6 text-center text-sm text-slate-500 dark:border-slate-800">
                Seaport Yard Container Management System
            </footer>
        </div>
    );
}
