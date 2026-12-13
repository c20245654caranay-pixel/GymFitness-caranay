import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { formatPhp } from '@/lib/currency';
import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

type Plan = { id: number; name: string; monthly_fee: string; duration_months: number; is_active?: boolean };
type Member = {
    id: number;
    member_code: string;
    name: string;
    email: string | null;
    phone: string | null;
    membership_plan_id: number;
};

const fieldClass = 'mt-1 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm';

export default function MemberForm({ member, membershipPlans, nextMemberCode }: { member: Member | null; membershipPlans: Plan[]; nextMemberCode?: string }) {
    const form = useForm({
        member_code: member?.member_code ?? nextMemberCode ?? '',
        name: member?.name ?? '',
        email: member?.email ?? '',
        phone: member?.phone ?? '',
        membership_plan_id: member ? String(member.membership_plan_id) : String(membershipPlans[0]?.id ?? ''),
    });

    function submit(event: FormEvent) {
        event.preventDefault();
        if (member) {
            form.put(route('members.update', member.id));
        } else {
            form.post(route('members.store'));
        }
    }

    return (
        <AppLayout breadcrumbs={[{ title: 'Members', href: route('members.index') }, { title: member ? 'Edit member' : 'Add member', href: route('members.create') }]}>
            <Head title={member ? 'Edit member' : 'Add member'} />
            <main className="mx-auto max-w-2xl space-y-6 p-6">
                <header>
                    <h1 className="text-2xl font-semibold">{member ? 'Edit member' : 'Add member'}</h1>
                    <p className="text-muted-foreground">Member names are title-cased and contact details are normalized when saved.</p>
                </header>
                <form className="space-y-4 rounded-lg border p-6" onSubmit={submit}>
                    <label className="block text-sm font-medium">
                        Member code
                        <input
                            className={`${fieldClass} cursor-not-allowed opacity-70`}
                            required
                            readOnly
                            value={form.data.member_code}
                        />
                        {form.errors.member_code && <span className="text-sm text-destructive">{form.errors.member_code}</span>}
                    </label>
                    <label className="block text-sm font-medium">
                        Full name
                        <input className={fieldClass} value={form.data.name} onChange={(event) => form.setData('name', event.target.value)} />
                        {form.errors.name && <span className="text-sm text-destructive">{form.errors.name}</span>}
                    </label>
                    <label className="block text-sm font-medium">
                        Email
                        <input className={fieldClass} type="email" value={form.data.email} onChange={(event) => form.setData('email', event.target.value)} />
                        {form.errors.email && <span className="text-sm text-destructive">{form.errors.email}</span>}
                    </label>
                    <label className="block text-sm font-medium">
                        Phone
                        <input
                            className={fieldClass}
                            type="tel"
                            inputMode="numeric"
                            pattern="[0-9]{11}"
                            maxLength={11}
                            placeholder="09171234567"
                            value={form.data.phone}
                            onChange={(event) => form.setData('phone', event.target.value.replace(/\D/g, '').slice(0, 11))}
                        />
                        {form.errors.phone && <span className="text-sm text-destructive">{form.errors.phone}</span>}
                    </label>
                    <div className="block text-sm font-medium">
                        <div className="flex items-center justify-between">
                            <Label htmlFor="membership_plan_id">Membership plan</Label>
                            <Link
                                className="text-xs font-semibold text-primary underline underline-offset-4"
                                href={route('membership-plans.create')}
                            >
                                + Add new plan
                            </Link>
                        </div>
                        <select
                            id="membership_plan_id"
                            className={fieldClass}
                            required
                            value={form.data.membership_plan_id}
                            onChange={(event) => form.setData('membership_plan_id', event.target.value)}
                        >
                            <option value="">Select a plan</option>
                            {membershipPlans.map((plan) => (
                                <option key={plan.id} value={plan.id}>
                                    {plan.name} - {formatPhp(plan.monthly_fee)} / month - {plan.duration_months} {plan.duration_months === 1 ? 'month' : 'months'}
                                    {plan.is_active === false ? ' (inactive)' : ''}
                                </option>
                            ))}
                        </select>
                        {form.errors.membership_plan_id && <span className="text-sm text-destructive">{form.errors.membership_plan_id}</span>}
                        {membershipPlans.length === 0 && (
                            <span className="mt-2 block text-sm text-muted-foreground">
                                No active plans are available.{' '}
                                <Link className="font-medium text-primary underline" href={route('membership-plans.create')}>
                                    Add a membership plan
                                </Link>
                            </span>
                        )}
                    </div>
                    <div className="flex justify-end gap-2">
                        <Button asChild variant="outline"><Link href={route('members.index')}>Cancel</Link></Button>
                        <Button disabled={form.processing} type="submit">{form.processing ? 'Saving…' : 'Save member'}</Button>
                    </div>
                </form>
            </main>
        </AppLayout>
    );
}
