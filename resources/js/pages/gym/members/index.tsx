import { Button } from '@/components/ui/button';
import { formatPhp } from '@/lib/currency';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

type Plan = {
    id: number;
    name: string;
    monthly_fee: string;
    is_active: boolean;
};

type Member = {
    id: number;
    member_code: string;
    name: string;
    email: string | null;
    phone: string | null;
    membership_plan: Plan;
};

type Page<T> = {
    data: T[];
    current_page: number;
    last_page: number;
};

export default function MembersIndex({ members }: { members: Page<Member> }) {
    return (
        <AppLayout breadcrumbs={[{ title: 'Members', href: route('members.index') }]}>
            <Head title="Members" />
            <main className="space-y-6 p-6">
                <header className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold">Members</h1>
                        <p className="text-muted-foreground">Manage gym members and their membership plans.</p>
                    </div>
                    <Button asChild>
                        <Link href={route('members.create')}>Add member</Link>
                    </Button>
                </header>
                <section className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-muted/50">
                            <tr>
                                <th className="p-3">Member</th>
                                <th className="p-3">Contact</th>
                                <th className="p-3">Plan</th>
                                <th className="p-3">Monthly fee</th>
                                <th className="p-3"> </th>
                            </tr>
                        </thead>
                        <tbody>
                            {members.data.map((member) => (
                                <tr className="border-t" key={member.id}>
                                    <td className="p-3">
                                        <div className="font-medium">{member.name}</div>
                                        <div className="text-muted-foreground">{member.member_code}</div>
                                    </td>
                                    <td className="p-3">
                                        <div>{member.email ?? '—'}</div>
                                        <div className="text-muted-foreground">{member.phone ?? ''}</div>
                                    </td>
                                    <td className="p-3">{member.membership_plan.name}</td>
                                    <td className="p-3">{formatPhp(member.membership_plan.monthly_fee)}</td>
                                    <td className="p-3 text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button asChild variant="outline" size="sm">
                                                <Link href={route('members.show', member.id)}>View</Link>
                                            </Button>
                                            <Button asChild variant="outline" size="sm">
                                                <Link href={route('members.edit', member.id)}>Edit</Link>
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {members.data.length === 0 && (
                                <tr>
                                    <td className="p-6 text-center text-muted-foreground" colSpan={5}>
                                        No members yet.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </section>
                {members.last_page > 1 && (
                    <div className="flex items-center justify-between text-sm">
                        <span>
                            Page {members.current_page} of {members.last_page}
                        </span>
                        <div className="flex gap-2">
                            {members.current_page > 1 ? (
                                <Button asChild size="sm" variant="outline">
                                    <Link href={`${route('members.index')}?page=${members.current_page - 1}`}>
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
                            {members.current_page < members.last_page ? (
                                <Button asChild size="sm" variant="outline">
                                    <Link href={`${route('members.index')}?page=${members.current_page + 1}`}>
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
                    </div>
                )}
                <nav className="flex gap-4 border-t pt-4 text-sm">
                    <Link className="underline" href={route('training-sessions.index')}>Training sessions</Link>
                </nav>
            </main>
        </AppLayout>
    );
}
