import { Head, Link } from '@inertiajs/react';
import PublicLayout from '@/components/public-layout';
import YardIllustration from '@/components/yard-illustration';

const users = [
    {
        title: 'Terminal administrators',
        text: 'Register containers, manage yard placements, link customer accounts to shipping lines and review reports.',
        accent: 'border-t-orange-500',
    },
    {
        title: 'Shipping line customers',
        text: "Sign in to see their own containers, dwell time and demurrage. They cannot see other lines' data.",
        accent: 'border-t-sky-500',
    },
];

const layers = [
    { title: 'Eloquent models', text: 'Mass-assignment protection with fillable attributes and belongsTo / hasMany relationships.', accent: 'border-t-emerald-500' },
    { title: 'Form Requests', text: 'Store and Update requests with validation rules, custom messages and authorization.', accent: 'border-t-violet-500' },
    { title: 'Service layer', text: 'TerminalYardService sanitizes input, calculates dwell and demurrage and wraps changes in DB transactions.', accent: 'border-t-orange-500' },
    { title: 'Resource controllers', text: 'Containers and yard placements implement index (paginated, eager-loaded), create, store and update. Controllers stay lean.', accent: 'border-t-sky-500' },
];

export default function About() {
    return (
        <PublicLayout>
            <Head title="About" />

            {/* Banner */}
            <section className="bg-gradient-to-br from-slate-900 via-blue-950 to-sky-900 text-white">
                <div className="mx-auto grid max-w-6xl items-center gap-8 px-6 py-14 lg:grid-cols-2">
                    <div>
                        <h1 className="text-3xl font-bold sm:text-4xl">About Seaport Yard</h1>
                        <p className="mt-4 text-slate-300">
                            Seaport Yard is a container terminal management system. It replaces a single flat spreadsheet of container data
                            with a normalized database and a web application that tracks containers from arrival to departure and
                            calculates the fees owed while they stay in the yard.
                        </p>
                    </div>
                    <YardIllustration className="w-full max-w-md justify-self-center" />
                </div>
            </section>

            <div className="mx-auto max-w-5xl px-6 py-14">
                <h2 className="text-xl font-semibold">Who uses it</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    {users.map((u) => (
                        <div key={u.title} className={`rounded-xl border border-t-4 border-slate-200 p-6 shadow-sm dark:border-slate-800 ${u.accent}`}>
                            <h3 className="font-semibold">{u.title}</h3>
                            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{u.text}</p>
                        </div>
                    ))}
                </div>

                <h2 className="mt-14 text-xl font-semibold">How it is built</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    {layers.map((l) => (
                        <div key={l.title} className={`rounded-xl border border-t-4 border-slate-200 p-6 shadow-sm dark:border-slate-800 ${l.accent}`}>
                            <h3 className="font-semibold">{l.title}</h3>
                            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{l.text}</p>
                        </div>
                    ))}
                </div>
                <p className="mt-4 text-sm text-slate-500">Built with Laravel, Inertia, React and Tailwind CSS.</p>
            </div>

            <section className="bg-gradient-to-r from-sky-700 to-blue-900 py-10 text-center text-white">
                <h2 className="text-xl font-semibold">Get started with Seaport Yard</h2>
                <div className="mt-5 flex justify-center gap-3">
                    <Link href="/register" className="rounded-md bg-white px-5 py-2.5 text-sm font-medium text-blue-900 hover:bg-sky-50">
                        Sign up
                    </Link>
                    <Link href="/login" className="rounded-md border border-white/40 px-5 py-2.5 text-sm font-medium hover:bg-white/10">
                        Log in
                    </Link>
                </div>
            </section>
        </PublicLayout>
    );
}
