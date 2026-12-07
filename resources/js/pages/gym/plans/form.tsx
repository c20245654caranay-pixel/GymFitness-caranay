import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

type Plan = {
    id: number;
    name: string;
    monthly_fee: string;
    duration_months: number;
    is_active: boolean;
};

const fieldClass = 'mt-1 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm';

export default function MembershipPlanForm({ plan }: { plan: Plan | null }) {
    const form = useForm({
        name: plan?.name ?? '',
        monthly_fee: plan?.monthly_fee ?? '',
        duration_months: String(plan?.duration_months ?? 1),
        is_active: plan?.is_active ?? true,
    });

    function submit(event: FormEvent) {
        event.preventDefault();
        if (plan) {
            form.put(route('membership-plans.update', plan.id));
        } else {
            form.post(route('membership-plans.store'));
        }
    }

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Membership plans', href: route('membership-plans.index') },
                { title: plan ? 'Edit plan' : 'Add plan', href: route('membership-plans.create') },
            ]}
        >
            <Head title={plan ? 'Edit membership plan' : 'Add membership plan'} />
            <main className="mx-auto max-w-2xl space-y-6 p-6">
                <header>
                    <h1 className="text-2xl font-semibold">{plan ? 'Edit membership plan' : 'Add membership plan'}</h1>
                    <p className="text-muted-foreground">Set the fee, duration, and availability of this gym plan.</p>
                </header>
                <form className="space-y-5 rounded-lg border p-6" onSubmit={submit}>
                    <label className="block text-sm font-medium">
                        Plan name
                        <input
                            className={fieldClass}
                            value={form.data.name}
                            onChange={(event) => form.setData('name', event.target.value)}
                            placeholder="e.g. Monthly Pro"
                        />
                        {form.errors.name && <span className="text-sm text-destructive">{form.errors.name}</span>}
                    </label>
                    <div className="grid gap-5 sm:grid-cols-2">
                        <label className="block text-sm font-medium">
                            Monthly fee (PHP)
                            <input
                                className={fieldClass}
                                type="number"
                                min="0"
                                step="0.01"
                                value={form.data.monthly_fee}
                                onChange={(event) => form.setData('monthly_fee', event.target.value)}
                                placeholder="999.00"
                            />
                            {form.errors.monthly_fee && <span className="text-sm text-destructive">{form.errors.monthly_fee}</span>}
                        </label>
                        <label className="block text-sm font-medium">
                            Duration in months
                            <input
                                className={fieldClass}
                                type="number"
                                min="1"
                                max="120"
                                value={form.data.duration_months}
                                onChange={(event) => form.setData('duration_months', event.target.value)}
                            />
                            {form.errors.duration_months && <span className="text-sm text-destructive">{form.errors.duration_months}</span>}
                        </label>
                    </div>
                    <div className="flex items-center gap-3 rounded-md border p-4">
                        <Checkbox
                            id="is_active"
                            checked={form.data.is_active}
                            onCheckedChange={(checked) => form.setData('is_active', checked === true)}
                        />
                        <div>
                            <Label htmlFor="is_active" className="font-medium">Active plan</Label>
                            <p className="text-xs text-muted-foreground">Active plans can be assigned to members.</p>
                        </div>
                    </div>
                    {form.errors.is_active && <span className="text-sm text-destructive">{form.errors.is_active}</span>}
                    <div className="flex justify-end gap-2">
                        <Button asChild variant="outline">
                            <Link href={route('membership-plans.index')}>Cancel</Link>
                        </Button>
                        <Button disabled={form.processing} type="submit">
                            {form.processing ? 'Saving…' : plan ? 'Save plan' : 'Create plan'}
                        </Button>
                    </div>
                </form>
            </main>
        </AppLayout>
    );
}
