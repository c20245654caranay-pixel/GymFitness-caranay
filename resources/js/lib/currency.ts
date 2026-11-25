const phpFormatter = new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
});

export function formatPhp(amount: number | string): string {
    const value = typeof amount === 'string' ? Number(amount) : amount;

    return phpFormatter.format(Number.isFinite(value) ? value : 0);
}
