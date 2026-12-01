import { Head, Link, usePage } from '@inertiajs/react';
import PublicLayout from '@/components/public-layout';
import YardIllustration from '@/components/yard-illustration';

const steps = [
    { n: '1', title: 'Create an account', text: 'Sign up, then the terminal administrator links your account to your shipping line.', color: 'bg-sky-500' },
    { n: '2', title: 'Containers arrive', text: 'Terminal staff register arriving containers and place them in the yard.', color: 'bg-orange-500' },
    { n: '3', title: 'Track and settle', text: 'Follow dwell days and demurrage from your dashboard until the container leaves.', color: 'bg-emerald-500' },
];

export default function Welcome() {
    const props = usePage().props as unknown as { auth?: { user?: unknown } };
    const loggedIn = Boolean(props.auth?.user);

    return (
        <PublicLayout>
            <Head title="Seaport Yard" />

            {/* Hero */}
            <section className="bg-gradient-to-br from-slate-900 via-blue-950 to-sky-900 text-white">
                <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-16 lg:grid-cols-2 lg:py-24">
                    <div>
                        <span className="inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-medium tracking-wide text-sky-200">
                            CONTAINER TERMINAL MANAGEMENT
                        </span>
                        <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
                            Container yard management for the seaport
                        </h1>
                        <p className="mt-5 max-w-xl text-lg text-slate-300">
                            Register containers, manage yard placements and keep dwell time and demurrage fees accurate, all in one system.
                        </p>
                        <div className="mt-8 flex flex-wrap gap-3">
                            {loggedIn ? (
                                <Link href="/dashboard" className="rounded-md bg-orange-500 px-6 py-3 font-medium text-white hover:bg-orange-400">
                                    Go to dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link href="/register" className="rounded-md bg-orange-500 px-6 py-3 font-medium text-white hover:bg-orange-400">
                                        Sign up
                                    </Link>
                                    <Link href="/login" className="rounded-md border border-white/30 px-6 py-3 font-medium text-white hover:bg-white/10">
                                        Log in
                                    </Link>
                                </>
                            )}
                            <Link href="/about" className="rounded-md px-6 py-3 font-medium text-sky-200 hover:underline">
                                About the system
                            </Link>
                        </div>
                    </div>
                    <YardIllustration className="w-full" />
                </div>
            </section>

            {/* How it works */}
            <section className="mx-auto max-w-6xl px-6 py-16">
                <h2 className="text-center text-2xl font-semibold">How it works</h2>
                <div className="mt-10 grid gap-6 md:grid-cols-3">
                    {steps.map((s) => (
                        <div key={s.n} className="rounded-xl border border-slate-200 p-6 text-center shadow-sm dark:border-slate-800">
                            <div className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full text-lg font-bold text-white ${s.color}`}>
                                {s.n}
                            </div>
                            <h3 className="mt-4 font-semibold">{s.title}</h3>
                            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{s.text}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Call to action */}
            {!loggedIn && (
                <section className="bg-gradient-to-r from-sky-700 to-blue-900 py-12 text-center text-white">
                    <h2 className="text-2xl font-semibold">Ready to track your containers?</h2>
                    <p className="mt-2 text-sky-100">Create an account to get started.</p>
                    <Link href="/register" className="mt-6 inline-block rounded-md bg-white px-6 py-3 font-medium text-blue-900 hover:bg-sky-50">
                        Sign up
                    </Link>
                </section>
            )}
        </PublicLayout>
    );
}
