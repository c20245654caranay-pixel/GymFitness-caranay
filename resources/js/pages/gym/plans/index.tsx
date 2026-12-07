import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { formatPhp } from '@/lib/currency';
import { Head, Link, router } from '@inertiajs/react';
import { BadgeDollarSign, CalendarDays, Plus, Users } from 'lucide-react';

type Plan = {
    id: number;
    name: string;
    monthly_fee: string;
    duration_months: number;
    is_active: boolean;
    members_count: number;
};

type Page<T> = {
    data: T[];
    current_page: number;
    last_page: number;
};

export default function MembershipPlansIndex({ plans }: { plans: Page<Plan> }) {
    function removePlan(plan: Plan) {
        if (window.confirm(`Delete the ${plan.name} membership plan?`)) {
            router.delete(route('membership-plans.destroy', plan.id));
        }
    }

    return (
        <AppLayout breadcrumbs={[{ title: 'Membership plans', href: route('membership-plans.index') }]}>
            <Head title="Membership plans" />
            <main className="space-y-6 p-4 md:p-6">
                <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <BadgeDollarSign className="size-4" aria-hidden="true" />
                            Gym management
                        </div>
                        <h1 className="text-2xl font-semibold tracking-tight">Membership plans</h1>
                        <p className="text-sm text-muted-foreground">Create and manage the plans available to gym members.</p>
                    </div>
                    <Button asChild>
                        <Link href={route('membership-plans.create')}>
                            <Plus className="size-4" aria-hidden="true" />
                            Add plan
                        </Link>
                    </Button>
                </header>

                <Card className="overflow-hidden">
                    <CardHeader className="border-b">
                        <CardTitle className="text-base">Available plans</CardTitle>
                        <CardDescription>{plans.data.length} plans on this page</CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                        {plans.data.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
                                        <tr>
                                            <th className="px-5 py-3 font-medium">Plan</th>
                                            <th className="px-5 py-3 font-medium">Monthly fee</th>
                                            <th className="px-5 py-3 font-medium">Duration</th>
                                            <th className="px-5 py-3 font-medium">Members</th>
                                            <th className="px-5 py-3 font-medium">Status</th>
                                            <th className="px-5 py-3 text-right font-medium">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {plans.data.map((plan) => (
                                            <tr className="border-t transition-colors hover:bg-muted/30" key={plan.id}>
                                                <td className="px-5 py-4 font-semibold">{plan.name}</td>
                                                <td className="px-5 py-4">{formatPhp(plan.monthly_fee)}</td>
                                                <td className="px-5 py-4">
                                                    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                                                        <CalendarDays className="size-4" aria-hidden="true" />
                                                        {plan.duration_months} {plan.duration_months === 1 ? 'month' : 'months'}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <span className="inline-flex items-center gap-1.5">
                                                        <Users className="size-4 text-muted-foreground" aria-hidden="true" />
                                                        {plan.members_count}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <Badge variant="outline" className={plan.is_active ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700' : 'text-muted-foreground'}>
                                                        {plan.is_active ? 'Active' : 'Inactive'}
                                                    </Badge>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <div className="flex justify-end gap-2">
                                                        <Button asChild variant="outline" size="sm">
                                                            <Link href={route('membership-plans.edit', plan.id)}>Edit</Link>
                                                        </Button>
                                                        <Button variant="outline" size="sm" onClick={() => removePlan(plan)}>
                                                            Delete
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="p-10 text-center">
                                <p className="font-medium">No membership plans yet.</p>
                                <Button asChild className="mt-4" size="sm">
                                    <Link href={route('membership-plans.create')}>Add your first plan</Link>
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </main>
        </AppLayout>
    );
}
