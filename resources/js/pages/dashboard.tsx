import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { formatPhp } from '@/lib/currency';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ArrowRight, CalendarCheck, CalendarDays, Clock3, CreditCard, Dumbbell, Plus, TrendingUp, UserRound, Users } from 'lucide-react';

type DashboardStats = {
    members: number;
    activeMembers: number;
    activePlans: number;
    activeTrainers: number;
    sessionsToday: number;
    pendingSessions: number;
    confirmedSessions: number;
    completedSessions: number;
    cancelledSessions: number;
    attendanceRate: number;
    monthlyPayments: number;
};

type DayActivity = {
    label: string;
    count: number;
};

type DayPayment = {
    label: string;
    amount: number;
};

type UpcomingSession = {
    id: number;
    session_date: string;
    session_time: string;
    duration_hours: string;
    status: string;
    member: { id: number; name: string; member_code: string };
    trainer: { id: number; name: string; specialization: string };
};

const breadcrumbs: BreadcrumbItem[] = [{ title: 'GymFitness', href: route('dashboard') }];

const statusStyles: Record<string, string> = {
    pending: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400',
    confirmed: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
    completed: 'border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-400',
    cancelled: 'border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-400',
};

function statusLabel(status: string): string {
    return status === 'completed' ? 'Completed' : 'Not complete';
}

function initials(name: string): string {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase();
}

function formatDate(value: string): string {
    return new Intl.DateTimeFormat(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    }).format(new Date(`${value.slice(0, 10)}T00:00:00`));
}

function MetricCard({ title, value, detail, icon: Icon }: { title: string; value: string; detail: string; icon: typeof Users }) {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                <Icon aria-hidden="true" className="text-muted-foreground size-4" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold tracking-tight">{value}</div>
                <p className="text-muted-foreground pt-1 text-xs">{detail}</p>
            </CardContent>
        </Card>
    );
}

export default function Dashboard({
    stats,
    upcomingSessions,
    weeklySessions,
    weeklyPayments,
}: {
    stats: DashboardStats;
    upcomingSessions: UpcomingSession[];
    weeklySessions: DayActivity[];
    weeklyPayments: DayPayment[];
}) {
    const today = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date());
    const maxSessionCount = Math.max(1, ...weeklySessions.map((day) => day.count));

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="GymFitness" />
            <main className="space-y-6 p-4 md:p-8">
                <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                        <h1 className="text-2xl font-semibold tracking-tight">GymFitness Dashboard</h1>
                        <p className="text-muted-foreground text-sm">Your gym at a glance. Here&apos;s what&apos;s happening today.</p>
                    </div>
                    <div className="flex flex-col gap-3 sm:items-end">
                        <p className="text-muted-foreground flex items-center gap-2 text-sm">
                            <CalendarDays aria-hidden="true" className="size-4" />
                            {today}
                        </p>
                        <Button asChild>
                            <Link href={route('training-sessions.create')}>
                                <Plus aria-hidden="true" className="size-4" />
                                Schedule a session
                            </Link>
                        </Button>
                    </div>
                </header>

                <section
                    aria-label="GymFitness"
                    className="relative isolate overflow-hidden rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 px-6 py-8 text-white shadow-sm sm:px-8 sm:py-10"
                >
                    <img
                        src="/gymfitness-banner.svg"
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 right-0 h-full w-[62%] object-contain object-right opacity-90"
                    />
                    <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent" />
                    <div className="relative max-w-xl space-y-4">
                        <div className="text-xs font-semibold tracking-[0.2em] text-sky-300 uppercase">GymFitness management</div>
                        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Make every session count.</h2>
                        <p className="max-w-md text-sm leading-6 text-slate-300">
                            Keep your members connected, your training on track, and your gym moving forward.
                        </p>
                        <Button asChild className="bg-amber-400 font-semibold text-slate-950 hover:bg-amber-300">
                            <Link href={route('members.index')}>
                                Manage members
                                <ArrowRight aria-hidden="true" className="size-4" />
                            </Link>
                        </Button>
                    </div>
                </section>

                <section aria-label="Gym overview" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <MetricCard title="Total members" value={String(stats.members)} detail={`${stats.activeMembers} on active plans`} icon={Users} />
                    <MetricCard
                        title="Sessions today"
                        value={String(stats.sessionsToday)}
                        detail={`${stats.pendingSessions} awaiting confirmation`}
                        icon={CalendarCheck}
                    />
                    <MetricCard
                        title="Active trainers"
                        value={String(stats.activeTrainers)}
                        detail={`${stats.activePlans} active membership plans`}
                        icon={UserRound}
                    />
                    <MetricCard
                        title="Payments this month"
                        value={formatPhp(stats.monthlyPayments)}
                        detail="Recorded session payments (PHP)"
                        icon={CreditCard}
                    />
                </section>

                <section aria-label="Gym insights" className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.65fr)]">
                    <Card className="overflow-hidden">
                        <CardHeader className="border-b">
                            <div className="flex items-start justify-between gap-4">
                                <div className="space-y-1">
                                    <CardTitle className="text-base">7-day activity</CardTitle>
                                    <CardDescription>Training sessions scheduled this week</CardDescription>
                                </div>
                                <span className="rounded-lg bg-violet-500/10 p-2 text-violet-600 dark:text-violet-400">
                                    <TrendingUp aria-hidden="true" className="size-4" />
                                </span>
                            </div>
                        </CardHeader>
                        <CardContent className="p-5">
                            <div className="flex h-40 items-end gap-3 sm:gap-5">
                                {weeklySessions.map((day) => (
                                    <div className="flex h-full flex-1 flex-col items-center justify-end gap-2" key={day.label}>
                                        <span className="text-muted-foreground text-xs font-medium">{day.count}</span>
                                        <div
                                            className="bg-primary/80 w-full max-w-10 rounded-t-md transition-all"
                                            style={{ height: `${Math.max(day.count > 0 ? 12 : 4, (day.count / maxSessionCount) * 112)}px` }}
                                            title={`${day.count} sessions`}
                                        />
                                        <span className="text-muted-foreground text-xs">{day.label}</span>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="overflow-hidden">
                        <CardHeader className="border-b">
                            <CardTitle className="text-base">Session health</CardTitle>
                            <CardDescription>Confirmed and completed overview</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-5 p-5">
                            <div className="flex items-end justify-between">
                                <div>
                                    <p className="text-3xl font-semibold">{stats.attendanceRate}%</p>
                                    <p className="text-muted-foreground text-xs">Completion rate</p>
                                </div>
                                <Badge variant="outline" className="border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                                    {stats.completedSessions} completed
                                </Badge>
                            </div>
                            <div className="space-y-3 text-sm">
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground flex items-center gap-2">
                                        <span className="size-2 rounded-full bg-emerald-500" />
                                        Confirmed
                                    </span>
                                    <span className="font-medium">{stats.confirmedSessions}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground flex items-center gap-2">
                                        <span className="size-2 rounded-full bg-sky-500" />
                                        Completed
                                    </span>
                                    <span className="font-medium">{stats.completedSessions}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground flex items-center gap-2">
                                        <span className="size-2 rounded-full bg-red-500" />
                                        Cancelled
                                    </span>
                                    <span className="font-medium">{stats.cancelledSessions}</span>
                                </div>
                            </div>
                            {weeklyPayments.length > 0 && (
                                <div className="border-t pt-4">
                                    <p className="text-muted-foreground text-xs">Today&apos;s payment activity</p>
                                    <p className="mt-1 font-semibold">{formatPhp(weeklyPayments[weeklyPayments.length - 1].amount)}</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </section>

                <section className="grid gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.8fr)]">
                    <Card className="overflow-hidden">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b px-5 py-4">
                            <div className="space-y-1">
                                <CardTitle className="text-base">Coming up</CardTitle>
                                <CardDescription>Your next training sessions</CardDescription>
                            </div>
                            <Button asChild size="sm" variant="outline">
                                <Link href={route('training-sessions.index')}>
                                    All sessions
                                    <ArrowRight aria-hidden="true" className="size-4" />
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent className="p-0">
                            {upcomingSessions.length > 0 ? (
                                <div className="divide-y">
                                    {upcomingSessions.map((session, index) => (
                                        <article
                                            className="group hover:bg-muted/40 flex flex-col gap-4 p-4 transition-colors sm:flex-row sm:items-center sm:justify-between"
                                            key={session.id}
                                        >
                                            <div className="flex min-w-0 items-center gap-3">
                                                <div className="relative">
                                                    <Avatar className="size-10">
                                                        <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                                                            {initials(session.member.name)}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    {index === 0 && (
                                                        <span className="border-background absolute -right-0.5 -bottom-0.5 size-3 rounded-full border-2 bg-lime-500" />
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="truncate font-medium">{session.member.name}</p>
                                                    <p className="text-muted-foreground truncate text-xs">
                                                        {session.member.member_code} <span className="px-1">·</span> with {session.trainer.name}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between gap-4 sm:justify-end">
                                                <div className="text-sm sm:text-right">
                                                    <p className="font-medium">{formatDate(session.session_date)}</p>
                                                    <p className="text-muted-foreground flex items-center gap-1 text-xs sm:justify-end">
                                                        <Clock3 aria-hidden="true" className="size-3" />
                                                        {session.session_time.slice(0, 5)} · {session.duration_hours} hr
                                                    </p>
                                                </div>
                                                <Badge
                                                    className={statusStyles[session.status] ?? 'border-muted bg-muted text-muted-foreground'}
                                                    variant="outline"
                                                >
                                                    <span className="mr-1.5 size-1.5 rounded-full bg-current" />
                                                    {statusLabel(session.status)}
                                                </Badge>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            ) : (
                                <div className="flex flex-col items-center px-6 py-12 text-center">
                                    <span className="bg-primary/10 text-primary mb-4 rounded-full p-4">
                                        <CalendarDays aria-hidden="true" className="size-6" />
                                    </span>
                                    <h2 className="font-semibold">Your schedule is clear</h2>
                                    <p className="text-muted-foreground mt-1 max-w-sm text-sm">
                                        New sessions will show up here. Schedule one to get started.
                                    </p>
                                    <Button asChild className="mt-5" variant="outline">
                                        <Link href={route('training-sessions.create')}>
                                            <Plus aria-hidden="true" className="size-4" />
                                            Add a session
                                        </Link>
                                    </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="overflow-hidden">
                        <CardHeader className="bg-muted/20 border-b">
                            <CardTitle className="text-base">Quick actions</CardTitle>
                            <CardDescription>Everything you need to keep moving</CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-3 p-4">
                            <Button asChild className="h-auto justify-between py-4" variant="outline">
                                <Link href={route('members.create')}>
                                    <span className="flex items-center gap-3">
                                        <span className="rounded-lg bg-blue-500/10 p-2.5 text-blue-600 dark:text-blue-400">
                                            <Users aria-hidden="true" className="size-4" />
                                        </span>
                                        <span className="text-left">
                                            <span className="block font-medium">Add a member</span>
                                            <span className="text-muted-foreground block text-xs font-normal">Welcome someone new</span>
                                        </span>
                                    </span>
                                    <ArrowRight aria-hidden="true" className="text-muted-foreground size-4" />
                                </Link>
                            </Button>
                            <Button asChild className="h-auto justify-between py-4" variant="outline">
                                <Link href={route('members.index')}>
                                    <span className="flex items-center gap-3">
                                        <span className="rounded-lg bg-emerald-500/10 p-2.5 text-emerald-600 dark:text-emerald-400">
                                            <UserRound aria-hidden="true" className="size-4" />
                                        </span>
                                        <span className="text-left">
                                            <span className="block font-medium">Manage members</span>
                                            <span className="text-muted-foreground block text-xs font-normal">Plans and member details</span>
                                        </span>
                                    </span>
                                    <ArrowRight aria-hidden="true" className="text-muted-foreground size-4" />
                                </Link>
                            </Button>
                            <Button asChild className="h-auto justify-between py-4" variant="outline">
                                <Link href={route('training-sessions.index')}>
                                    <span className="flex items-center gap-3">
                                        <span className="rounded-lg bg-violet-500/10 p-2.5 text-violet-600 dark:text-violet-400">
                                            <CalendarDays aria-hidden="true" className="size-4" />
                                        </span>
                                        <span className="text-left">
                                            <span className="block font-medium">View schedule</span>
                                            <span className="text-muted-foreground block text-xs font-normal">Browse all sessions</span>
                                        </span>
                                    </span>
                                    <ArrowRight aria-hidden="true" className="text-muted-foreground size-4" />
                                </Link>
                            </Button>
                        </CardContent>
                        <div className="from-primary/10 via-primary/5 mx-4 mb-4 rounded-xl bg-gradient-to-br to-transparent p-4">
                            <div className="flex items-start gap-3">
                                <span className="bg-background text-primary rounded-lg p-2 shadow-sm">
                                    <Dumbbell aria-hidden="true" className="size-4" />
                                </span>
                                <div>
                                    <p className="text-sm font-semibold">Keep the momentum</p>
                                    <p className="text-muted-foreground mt-1 text-xs leading-5">
                                        {stats.pendingSessions > 0
                                            ? `${stats.pendingSessions} session${stats.pendingSessions === 1 ? '' : 's'} need${stats.pendingSessions === 1 ? 's' : ''} your confirmation.`
                                            : 'Your schedule is up to date. Keep building great habits.'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </Card>
                </section>
            </main>
        </AppLayout>
    );
}
