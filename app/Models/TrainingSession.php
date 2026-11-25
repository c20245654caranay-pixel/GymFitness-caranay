<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TrainingSession extends Model
{
    protected $fillable = [
        'member_id',
        'trainer_id',
        'session_date',
        'session_time',
        'duration_hours',
        'session_fee',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'session_date' => 'date',
            'duration_hours' => 'decimal:2',
            'session_fee' => 'decimal:2',
        ];
    }

    public function member(): BelongsTo 
    {
        return $this->belongsTo(Member::class);
    }

    public function trainer(): BelongsTo
    {
        return $this->belongsTo(Trainer::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(SessionPayment::class);
    }
}
