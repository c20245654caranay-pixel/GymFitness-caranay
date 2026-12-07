import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, CalendarCheck, Dumbbell, ShieldCheck, UsersRound } from 'lucide-react';

export default function Welcome() {
    const { auth } = usePage<SharedData>().props;

    return (
        <>
            <Head title="GymFitness" />
            <div className="min-h-screen bg-[#f7f8fa] text-slate-950">
                <header className="border-b border-slate-200/80 bg-white/95 backdrop-blur">
                    <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between px-5 sm:px-8">
                        <Link href="/" className="flex items-center gap-3" aria-label="GymFitness home">
                            <span className="flex size-11 items-center justify-center rounded-xl bg-slate-950 text-amber-400 shadow-sm">
                                <Dumbbell aria-hidden="true" className="size-6" />
                            </span>
                            <span>
                                <span className="block text-lg font-black leading-none tracking-tight">GymFitness</span>
                                <span className="mt-1 block text-[10px] font-bold tracking-[0.22em] text-slate-500 uppercase">Train smarter</span>
                            </span>
                        </Link>
                        <nav className="flex items-center gap-2 sm:gap-4" aria-label="Main navigation">
                            {auth.user ? (
                                <Link
                                    href={route('dashboard')}
                                    className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800"
                                >
                                    Dashboard
                                    <ArrowRight aria-hidden="true" className="size-4" />
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={route('login')}
                                        className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 transition hover:text-slate-950"
                                    >
                                        Log in
                                    </Link>
                                    <Link
                                        href={route('register')}
                                        className="rounded-lg bg-slate-950 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800"
                                    >
                                        Register
                                    </Link>
                                </>
                            )}
                        </nav>
                    </div>
                </header>

                <main>
                    <section className="relative overflow-hidden border-b border-slate-200 bg-slate-950 text-white">
                        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_75%_35%,rgba(251,191,36,0.14),transparent_28%),linear-gradient(115deg,#020617_0%,#0f172a_62%,#172554_100%)]" />
                        <div className="relative mx-auto grid min-h-[620px] w-full max-w-7xl items-center gap-8 px-5 py-16 sm:px-8 lg:grid-cols-[1fr_0.92fr] lg:py-20">
                            <div className="max-w-2xl">
                                <p className="mb-5 inline-flex rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-2 text-xs font-bold tracking-[0.18em] text-amber-300 uppercase">
                                    Gym membership & session management
                                </p>
                                <h1 className="text-5xl font-black leading-[0.98] tracking-tight sm:text-6xl lg:text-7xl">
                                    Stronger teams.
                                    <span className="block text-amber-400">Stronger members.</span>
                                </h1>
                                <p className="mt-6 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
                                    GymFitness brings members, trainers, memberships, training schedules, and payments together in one organized system.
                                </p>
                                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                                    <Link
                                        href={auth.user ? route('dashboard') : route('register')}
                                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-amber-400 px-6 py-3.5 text-sm font-black text-slate-950 shadow-lg shadow-amber-400/10 transition hover:bg-amber-300"
                                    >
                                        {auth.user ? 'Open GymFitness dashboard' : 'Start with GymFitness'}
                                        <ArrowRight aria-hidden="true" className="size-4" />
                                    </Link>
                                    {auth.user ? null : (
                                        <Link
                                            href={route('login')}
                                            className="inline-flex items-center justify-center rounded-lg border border-slate-600 bg-white/5 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/10"
                                        >
                                            Member log in
                                        </Link>
                                    )}
                                </div>
                                <div className="mt-10 grid max-w-xl grid-cols-3 gap-3 border-t border-white/10 pt-6">
                                    <div>
                                        <p className="text-2xl font-black text-white">Members</p>
                                        <p className="mt-1 text-xs text-slate-400">All in one place</p>
                                    </div>
                                    <div>
                                        <p className="text-2xl font-black text-white">Sessions</p>
                                        <p className="mt-1 text-xs text-slate-400">Easy to schedule</p>
                                    </div>
                                    <div>
                                        <p className="text-2xl font-black text-white">Payments</p>
                                        <p className="mt-1 text-xs text-slate-400">Clearly tracked</p>
                                    </div>
                                </div>
                            </div>
                            <div className="relative mx-auto w-full max-w-xl">
                                <div className="absolute -inset-4 rounded-[2rem] border border-amber-400/10" />
                                <img
                                    src="/gymfitness.svg"
                                    alt="GymFitness barbell training illustration"
                                    className="relative aspect-[3/2] w-full rounded-[2rem] border border-white/10 object-cover shadow-2xl"
                                />
                            </div>
                        </div>
                    </section>

                    <section id="features" className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
                        <div className="mb-10 max-w-2xl">
                            <p className="text-xs font-black tracking-[0.2em] text-amber-600 uppercase">Built for the gym floor</p>
                            <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Everything your fitness team needs.</h2>
                        </div>
                        <div className="grid gap-5 md:grid-cols-3">
                            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                                <span className="flex size-12 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
                                    <UsersRound aria-hidden="true" className="size-6" />
                                </span>
                                <h3 className="mt-5 text-lg font-black">Member management</h3>
                                <p className="mt-2 text-sm leading-6 text-slate-600">
                                    Keep member profiles, membership plans, and account status organized and easy to find.
                                </p>
                            </article>
                            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                                <span className="flex size-12 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                                    <CalendarCheck aria-hidden="true" className="size-6" />
                                </span>
                                <h3 className="mt-5 text-lg font-black">Training sessions</h3>
                                <p className="mt-2 text-sm leading-6 text-slate-600">
                                    Schedule sessions, assign trainers, and monitor confirmed or completed bookings.
                                </p>
                            </article>
                            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                                <span className="flex size-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                                    <ShieldCheck aria-hidden="true" className="size-6" />
                                </span>
                                <h3 className="mt-5 text-lg font-black">Clear gym operations</h3>
                                <p className="mt-2 text-sm leading-6 text-slate-600">
                                    Track attendance and session payments through a clean GymFitness dashboard.
                                </p>
                            </article>
                        </div>
                    </section>

                    <section className="mx-auto w-full max-w-7xl px-5 pb-16 sm:px-8 sm:pb-20">
                        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-slate-950 px-6 py-8 text-white sm:px-10 lg:flex-row lg:items-center">
                            <div>
                                <p className="text-xs font-bold tracking-[0.18em] text-amber-400 uppercase">Your gym, connected</p>
                                <h2 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">Ready to manage your next session?</h2>
                            </div>
                            <Link
                                href={auth.user ? route('dashboard') : route('register')}
                                className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-5 py-3 text-sm font-black text-slate-950"
                            >
                                {auth.user ? 'Go to dashboard' : 'Create an account'}
                                <ArrowRight aria-hidden="true" className="size-4" />
                            </Link>
                        </div>
                    </section>
                </main>

                <footer className="border-t border-slate-200 bg-white">
                    <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-5 py-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8">
                        <span className="font-bold text-slate-900">GymFitness</span>
                        <span>Membership and trainer session management</span>
                    </div>
                </footer>
            </div>
        </>
    );
}
