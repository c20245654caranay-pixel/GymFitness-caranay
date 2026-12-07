import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

type MemberOption = {
    id: number;
    member_code: string;
    name: string;
    membership_plan: { name: string; is_active: boolean };
};
type TrainerOption = { id: number; name: string; specialization: string };
type TrainingSession = {
    id: number;
    member_id: number;
    trainer_id: number;
    session_date: string;
    session_time: string;
    duration_hours: string;
    session_fee: string;
    status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
};

const fieldClass = 'mt-1 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm';

export default function SessionForm({
    session,
    members,
    trainers,
}: {
    session: TrainingSession | null;
    members: MemberOption[];
    trainers: TrainerOption[];
}) {
    const today = new Date();
    const defaultDate = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, '0'),
        String(today.getDate()).padStart(2, '0'),
    ].join('-');
    const defaultTime = `${String(today.getHours()).padStart(2, '0')}:00`;

    const form = useForm({
        member_id: session ? String(session.member_id) : String(members[0]?.id ?? ''),
        trainer_id: session ? String(session.trainer_id) : String(trainers[0]?.id ?? ''),
        session_date: session?.session_date.slice(0, 10) ?? defaultDate,
        session_time: session?.session_time.slice(0, 5) ?? defaultTime,
        duration_hours: session?.duration_hours ?? '1',
        session_fee: session?.session_fee ?? '0',
        status: session?.status ?? 'pending',
    });

    function submit(event: FormEvent) {
        event.preventDefault();
        if (session) {
            form.put(route('training-sessions.update', session.id));
        } else {
            form.post(route('training-sessions.store'));
        }
    }

    return (
        <AppLayout breadcrumbs={[{ title: 'Training sessions', href: route('training-sessions.index') }, { title: session ? 'Edit session' : 'Schedule session', href: route('training-sessions.create') }]}>
            <Head title={session ? 'Edit session' : 'Schedule session'} />
            <main className="mx-auto max-w-2xl space-y-6 p-6">
                <header>
                    <h1 className="text-2xl font-semibold">{session ? 'Edit session' : 'Schedule a session'}</h1>
                    <p className="text-muted-foreground">Trainer conflicts are checked automatically. A member must have an active plan to confirm a session.</p>
                </header>
                <form className="space-y-4 rounded-lg border p-6" onSubmit={submit}>
                    <label className="block text-sm font-medium">
                        <span className="flex items-center justify-between">
                            <span>Member</span>
                            <Link className="text-xs font-semibold text-primary underline underline-offset-4" href={route('members.create')}>
                                + Add member
                            </Link>
                        </span>
                        <select required className={fieldClass} value={form.data.member_id} onChange={(event) => form.setData('member_id', event.target.value)}>
                            <option value="">Select a member</option>
                            {members.map((member) => (
                                <option key={member.id} value={member.id}>
                                    {member.name} ({member.member_code}) — {member.membership_plan.name}{member.membership_plan.is_active ? '' : ' (inactive plan)'}
                                </option>
                            ))}
                        </select>
                        {form.errors.member_id && <span className="text-sm text-destructive">{form.errors.member_id}</span>}
                        {members.length === 0 && (
                            <Link className="mt-2 block text-sm font-medium text-primary underline" href={route('members.create')}>
                                Add a member first
                            </Link>
                        )}
                    </label>
                    <label className="block text-sm font-medium">
                        <span className="flex items-center justify-between">
                            <span>Trainer</span>
                            <Link className="text-xs font-semibold text-primary underline underline-offset-4" href={route('trainers.create')}>
                                + Add trainer
                            </Link>
                        </span>
                        <select required className={fieldClass} value={form.data.trainer_id} onChange={(event) => form.setData('trainer_id', event.target.value)}>
                            <option value="">Select a trainer</option>
                            {trainers.map((trainer) => <option key={trainer.id} value={trainer.id}>{trainer.name} — {trainer.specialization}</option>)}
                        </select>
                        {form.errors.trainer_id && <span className="text-sm text-destructive">{form.errors.trainer_id}</span>}
                        {trainers.length === 0 && (
                            <span className="mt-2 block text-sm text-muted-foreground">No active trainers are available.</span>
                        )}
                    </label>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <label className="block text-sm font-medium">
                            Date
                            <input required className={fieldClass} type="date" value={form.data.session_date} onChange={(event) => form.setData('session_date', event.target.value)} />
                            {form.errors.session_date && <span className="text-sm text-destructive">{form.errors.session_date}</span>}
                        </label>
                        <label className="block text-sm font-medium">
                            Start time
                            <input required className={fieldClass} type="time" value={form.data.session_time} onChange={(event) => form.setData('session_time', event.target.value)} />
                            {form.errors.session_time && <span className="text-sm text-destructive">{form.errors.session_time}</span>}
                        </label>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <label className="block text-sm font-medium">
                            Duration (hours)
                            <input className={fieldClass} min="0.25" max="12" step="0.25" type="number" value={form.data.duration_hours} onChange={(event) => form.setData('duration_hours', event.target.value)} />
                            {form.errors.duration_hours && <span className="text-sm text-destructive">{form.errors.duration_hours}</span>}
                        </label>
                        <label className="block text-sm font-medium">
                            Session fee (PHP)
                            <input className={fieldClass} min="0" step="0.01" type="number" value={form.data.session_fee} onChange={(event) => form.setData('session_fee', event.target.value)} />
                            {form.errors.session_fee && <span className="text-sm text-destructive">{form.errors.session_fee}</span>}
                        </label>
                    </div>
                    <label className="block text-sm font-medium">
                        Status
                        <select className={fieldClass} value={form.data.status} onChange={(event) => form.setData('status', event.target.value as typeof form.data.status)}>
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                        {form.errors.status && <span className="text-sm text-destructive">{form.errors.status}</span>}
                    </label>
                    <div className="flex justify-end gap-2">
                        <Button asChild variant="outline"><Link href={route('training-sessions.index')}>Cancel</Link></Button>
                        <Button disabled={form.processing} type="submit">{form.processing ? 'Saving…' : 'Save session'}</Button>
                    </div>
                </form>
            </main>
        </AppLayout>
    );
}
