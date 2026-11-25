import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatPhp } from '@/lib/currency';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import { ArrowDownRight, ArrowLeft, ArrowRight, CalendarDays, Clock3, Dumbbell, Plus, Users } from 'lucide-react';

type Payment = { id: number; amount: string };
type Session = {
    id: number;
    session_date: string;
    session_time: string;
    duration_hours: string;
    session_fee: string;
    status: string;
    member: { name: string; member_code: string; membership_plan: { name: string } };
    trainer: { name: string; specialization: string };
    payments: Payment[];
};
type Page<T> = { data: T[]; current_page: number; last_page: number; total?: number };

const statusStyles: Record<string, string> = {
    pending: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400',
    confirmed: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
    completed: 'border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-400',
    cancelled: 'border-muted bg-muted text-muted-foreground',
};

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
    const date = new Date(`${value.slice(0, 10)}T00:00:00`);

    return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
}

function paidAmount(session: Session): number {
    return session.payments.reduce((total, payment) => total + Number(payment.amount), 0);
}

function StatCard({ label, value, detail, icon: Icon }: { label: string; value: string; detail: string; icon: typeof Users }) {
    return (
        <Card>
            <CardContent className="flex items-start justify-between p-5">
                <div className="space-y-2">
                    <p className="text-sm font-medium text-muted-foreground">{label}</p>
                    <p className="text-2xl font-semibold tracking-tight">{value}</p>
                    <p className="text-xs text-muted-foreground">{detail}</p>
                </div>
                <span className="rounded-lg border bg-muted/50 p-2.5 text-muted-foreground">
                    <Icon className="size-4" aria-hidden="true" />
                </span>
            </CardContent>
        </Card>
    );
}

export default function SessionsIndex({ sessions }: { sessions: Page<Session> }) {
    const pageSessions = sessions.data;
    const pendingCount = pageSessions.filter((session) => session.status === 'pending').length;
    const confirmedCount = pageSessions.filter((session) => session.status === 'confirmed').length;
    const collected = pageSessions.reduce((total, session) => total + paidAmount(session), 0);

    return (
        <AppLayout breadcrumbs={[{ title: 'Training sessions', href: route('training-sessions.index') }]}>
            <Head title="Training sessions" />
            <main className="space-y-6 p-4 md:p-6">
                <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Dumbbell className="size-4" aria-hidden="true" />
                            Gym management
                        </div>
                        <h1 className="text-2xl font-semibold tracking-tight">Training sessions</h1>
                        <p className="text-sm text-muted-foreground">Manage schedules, trainers, and session payments.</p>
                    </div>
                    <Button asChild>
                        <Link href={route('training-sessions.create')}>
                            <Plus className="size-4" aria-hidden="true" />
                            Schedule session
                        </Link>
                    </Button>
                </header>

                <section aria-label="Session overview" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard label="Sessions on this page" value={String(pageSessions.length)} detail="Current page" icon={CalendarDays} />
                    <StatCard label="Awaiting confirmation" value={String(pendingCount)} detail="Pending sessions" icon={Clock3} />
                    <StatCard label="Confirmed" value={String(confirmedCount)} detail="On this page" icon={Users} />
                    <StatCard label="Payments collected" value={formatPhp(collected)} detail="On this page" icon={ArrowDownRight} />
                </section>

                <Card className="overflow-hidden">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b px-5 py-4">
                        <div className="space-y-1">
                            <CardTitle className="text-base">Session schedule</CardTitle>
                            <CardDescription>
                                {sessions.total ?? pageSessions.length} {sessions.total === 1 ? 'session' : 'sessions'} in the schedule
                            </CardDescription>
                        </div>
                        <Button asChild size="sm" variant="outline">
                            <Link href={route('members.index')}>
                                <Users className="size-4" aria-hidden="true" />
                                Members
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent className="p-0">
                        {pageSessions.length > 0 ? (
                            <>
                                <div className="hidden overflow-x-auto md:block">
                                    <table className="w-full text-left text-sm">
                                        <thead className="bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
                                            <tr>
                                                <th className="px-5 py-3 font-medium">Member</th>
                                                <th className="px-5 py-3 font-medium">Trainer</th>
                                                <th className="px-5 py-3 font-medium">Schedule</th>
                                                <th className="px-5 py-3 font-medium">Payment</th>
                                                <th className="px-5 py-3 font-medium">Status</th>
                                                <th className="px-5 py-3 text-right font-medium"> </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {pageSessions.map((session) => (
                                                <tr className="border-t transition-colors hover:bg-muted/30" key={session.id}>
                                                    <td className="px-5 py-4">
                                                        <div className="flex items-center gap-3">
                                                            <Avatar className="size-9">
                                                                <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                                                                    {initials(session.member.name)}
                                                                </AvatarFallback>
                                                            </Avatar>
                                                            <div className="min-w-0">
                                                                <p className="truncate font-medium">{session.member.name}</p>
                                                                <p className="text-xs text-muted-foreground">
                                                                    {session.member.member_code} · {session.member.membership_plan.name}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-5 py-4">
                                                        <p className="font-medium">{session.trainer.name}</p>
                                                        <p className="text-xs text-muted-foreground">{session.trainer.specialization}</p>
                                                    </td>
                                                    <td className="px-5 py-4">
                                                        <p className="font-medium">{formatDate(session.session_date)}</p>
                                                        <p className="text-xs text-muted-foreground">
                                                            {session.session_time.slice(0, 5)} · {session.duration_hours} hr
                                                        </p>
                                                    </td>
                                                    <td className="px-5 py-4">
                                                        <p className="font-medium">{formatPhp(session.session_fee)}</p>
                                                        <p className="text-xs text-muted-foreground">{formatPhp(paidAmount(session))} paid</p>
                                                    </td>
                                                    <td className="px-5 py-4">
                                                        <Badge className={statusStyles[session.status] ?? statusStyles.pending} variant="outline">
                                                            <span className="mr-1.5 size-1.5 rounded-full bg-current" />
                                                            {session.status}
                                                        </Badge>
                                                    </td>
                                                    <td className="px-5 py-4 text-right">
                                                        <Button asChild size="sm" variant="outline">
                                                            <Link href={route('training-sessions.edit', session.id)}>Edit</Link>
                                                        </Button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="divide-y md:hidden">
                                    {pageSessions.map((session) => (
                                        <article className="space-y-4 p-4" key={session.id}>
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="flex min-w-0 items-center gap-3">
                                                    <Avatar className="size-10">
                                                        <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                                                            {initials(session.member.name)}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <div className="min-w-0">
                                                        <p className="truncate font-medium">{session.member.name}</p>
                                                        <p className="truncate text-xs text-muted-foreground">
                                                            {session.member.member_code} · {session.member.membership_plan.name}
                                                        </p>
                                                    </div>
                                                </div>
                                                <Badge className={statusStyles[session.status] ?? statusStyles.pending} variant="outline">
                                                    <span className="mr-1.5 size-1.5 rounded-full bg-current" />
                                                    {session.status}
                                                </Badge>
                                            </div>
                                            <div className="grid grid-cols-2 gap-3 rounded-lg bg-muted/40 p-3 text-sm">
                                                <div>
                                                    <p className="text-xs text-muted-foreground">Trainer</p>
                                                    <p className="mt-1 font-medium">{session.trainer.name}</p>
                                                    <p className="text-xs text-muted-foreground">{session.trainer.specialization}</p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-muted-foreground">Schedule</p>
                                                    <p className="mt-1 font-medium">{formatDate(session.session_date)}</p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {session.session_time.slice(0, 5)} · {session.duration_hours} hr
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-muted-foreground">Session fee</p>
                                                    <p className="mt-1 font-medium">{formatPhp(session.session_fee)}</p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-muted-foreground">Paid</p>
                                                    <p className="mt-1 font-medium">{formatPhp(paidAmount(session))}</p>
                                                </div>
                                            </div>
                                            <Button asChild className="w-full" size="sm" variant="outline">
                                                <Link href={route('training-sessions.edit', session.id)}>Edit session</Link>
                                            </Button>
                                        </article>
                                    ))}
                                </div>
                            </>
                        ) : (
                            <div className="flex flex-col items-center px-6 py-16 text-center">
                                <span className="mb-4 rounded-full bg-primary/10 p-4 text-primary">
                                    <CalendarDays className="size-6" aria-hidden="true" />
                                </span>
                                <h2 className="font-semibold">No training sessions yet</h2>
                                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                                    Schedule a session to start organizing your members’ training and trainer availability.
                                </p>
                                <Button asChild className="mt-5">
                                    <Link href={route('training-sessions.create')}>
                                        <Plus className="size-4" aria-hidden="true" />
                                        Schedule your first session
                                    </Link>
                                </Button>
                            </div>
                        )}
                    </CardContent>
                    {sessions.last_page > 1 && (
                        <footer className="flex flex-col gap-3 border-t px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm text-muted-foreground">
                                Page {sessions.current_page} of {sessions.last_page}
                                {sessions.total ? ` · ${sessions.total} sessions` : ''}
                            </p>
                            <div className="flex gap-2">
                                {sessions.current_page > 1 ? (
                                    <Button asChild size="sm" variant="outline">
                                        <Link href={`${route('training-sessions.index')}?page=${sessions.current_page - 1}`}>
                                            <ArrowLeft className="size-4" aria-hidden="true" />
                                            Previous
                                        </Link>
                                    </Button>
                                ) : (
                                    <Button disabled size="sm" variant="outline">
                                        <ArrowLeft className="size-4" aria-hidden="true" />
                                        Previous
                                    </Button>
                                )}
                                {sessions.current_page < sessions.last_page ? (
                                    <Button asChild size="sm" variant="outline">
                                        <Link href={`${route('training-sessions.index')}?page=${sessions.current_page + 1}`}>
                                            Next
                                            <ArrowRight className="size-4" aria-hidden="true" />
                                        </Link>
                                    </Button>
                                ) : (
                                    <Button disabled size="sm" variant="outline">
                                        Next
                                        <ArrowRight className="size-4" aria-hidden="true" />
                                    </Button>
                                )}
                            </div>
                        </footer>
                    )}
                </Card>
            </main>
        </AppLayout>
    );
}
