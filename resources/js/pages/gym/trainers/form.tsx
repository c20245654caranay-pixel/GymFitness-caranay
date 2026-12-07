import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

type Trainer = {
    id: number;
    trainer_code: string;
    name: string;
    specialization: string;
    is_active: boolean;
};

const fieldClass = 'mt-1 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm';

export default function TrainerForm({ trainer }: { trainer: Trainer | null }) {
    const form = useForm({
        trainer_code: trainer?.trainer_code ?? '',
        name: trainer?.name ?? '',
        specialization: trainer?.specialization ?? '',
        is_active: trainer?.is_active ?? true,
    });

    function submit(event: FormEvent) {
        event.preventDefault();
        if (trainer) {
            form.put(route('trainers.update', trainer.id));
        } else {
            form.post(route('trainers.store'));
        }
    }

    return (
        <AppLayout breadcrumbs={[
            { title: 'Trainers', href: route('trainers.index') },
            { title: trainer ? 'Edit trainer' : 'Add trainer', href: route('trainers.create') },
        ]}>
            <Head title={trainer ? 'Edit trainer' : 'Add trainer'} />
            <main className="mx-auto max-w-2xl space-y-6 p-6">
                <header>
                    <h1 className="text-2xl font-semibold">{trainer ? 'Edit trainer' : 'Add trainer'}</h1>
                    <p className="text-muted-foreground">Create a trainer profile for training sessions.</p>
                </header>
                <form className="space-y-5 rounded-lg border p-6" onSubmit={submit}>
                    <label className="block text-sm font-medium">
                        Trainer code
                        <input className={fieldClass} required value={form.data.trainer_code} onChange={(event) => form.setData('trainer_code', event.target.value)} placeholder="e.g. T-001" />
                        {form.errors.trainer_code && <span className="text-sm text-destructive">{form.errors.trainer_code}</span>}
                    </label>
                    <label className="block text-sm font-medium">
                        Full name
                        <input className={fieldClass} required value={form.data.name} onChange={(event) => form.setData('name', event.target.value)} placeholder="Trainer name" />
                        {form.errors.name && <span className="text-sm text-destructive">{form.errors.name}</span>}
                    </label>
                    <label className="block text-sm font-medium">
                        Specialization
                        <input className={fieldClass} required value={form.data.specialization} onChange={(event) => form.setData('specialization', event.target.value)} placeholder="e.g. Strength training" />
                        {form.errors.specialization && <span className="text-sm text-destructive">{form.errors.specialization}</span>}
                    </label>
                    <div className="flex items-center gap-3 rounded-md border p-4">
                        <Checkbox id="is_active" checked={form.data.is_active} onCheckedChange={(checked) => form.setData('is_active', checked === true)} />
                        <div>
                            <Label htmlFor="is_active" className="font-medium">Active trainer</Label>
                            <p className="text-xs text-muted-foreground">Active trainers can be assigned to sessions.</p>
                        </div>
                    </div>
                    <div className="flex justify-end gap-2">
                        <Button asChild variant="outline"><Link href={route('trainers.index')}>Cancel</Link></Button>
                        <Button disabled={form.processing} type="submit">{form.processing ? 'Saving…' : trainer ? 'Save trainer' : 'Create trainer'}</Button>
                    </div>
                </form>
            </main>
        </AppLayout>
    );
}
