import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, router } from '@inertiajs/react';
import { Plus, UserRound } from 'lucide-react';

type Trainer = {
    id: number;
    trainer_code: string;
    name: string;
    specialization: string;
    is_active: boolean;
    training_sessions_count: number;
};

type Page<T> = { data: T[]; current_page: number; last_page: number };

export default function TrainersIndex({ trainers }: { trainers: Page<Trainer> }) {
    function removeTrainer(trainer: Trainer) {
        if (window.confirm(`Delete trainer ${trainer.name}?`)) {
            router.delete(route('trainers.destroy', trainer.id));
        }
    }

    return (
        <AppLayout breadcrumbs={[{ title: 'Trainers', href: route('trainers.index') }]}>
            <Head title="Trainers" />
            <main className="space-y-6 p-4 md:p-6">
                <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <UserRound className="size-4" aria-hidden="true" />
                            Gym management
                        </div>
                        <h1 className="mt-1 text-2xl font-semibold">Trainers</h1>
                        <p className="text-sm text-muted-foreground">Manage trainer profiles and availability.</p>
                    </div>
                    <Button asChild>
                        <Link href={route('trainers.create')}><Plus className="size-4" /> Add trainer</Link>
                    </Button>
                </header>
                <Card className="overflow-hidden">
                    <CardHeader className="border-b">
                        <CardTitle className="text-base">Trainer directory</CardTitle>
                        <CardDescription>{trainers.data.length} trainers on this page</CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                        {trainers.data.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
                                        <tr>
                                            <th className="px-5 py-3 font-medium">Trainer</th>
                                            <th className="px-5 py-3 font-medium">Specialization</th>
                                            <th className="px-5 py-3 font-medium">Sessions</th>
                                            <th className="px-5 py-3 font-medium">Status</th>
                                            <th className="px-5 py-3 text-right font-medium">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {trainers.data.map((trainer) => (
                                            <tr className="border-t" key={trainer.id}>
                                                <td className="px-5 py-4">
                                                    <p className="font-medium">{trainer.name}</p>
                                                    <p className="text-xs text-muted-foreground">{trainer.trainer_code}</p>
                                                </td>
                                                <td className="px-5 py-4">{trainer.specialization}</td>
                                                <td className="px-5 py-4">{trainer.training_sessions_count}</td>
                                                <td className="px-5 py-4">
                                                    <Badge variant="outline" className={trainer.is_active ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700' : 'text-muted-foreground'}>
                                                        {trainer.is_active ? 'Active' : 'Inactive'}
                                                    </Badge>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <div className="flex justify-end gap-2">
                                                        <Button asChild variant="outline" size="sm"><Link href={route('trainers.edit', trainer.id)}>Edit</Link></Button>
                                                        <Button variant="outline" size="sm" onClick={() => removeTrainer(trainer)}>Delete</Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="p-10 text-center">
                                <p className="font-medium">No trainers yet.</p>
                                <Button asChild className="mt-4" size="sm"><Link href={route('trainers.create')}>Add your first trainer</Link></Button>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </main>
        </AppLayout>
    );
}
