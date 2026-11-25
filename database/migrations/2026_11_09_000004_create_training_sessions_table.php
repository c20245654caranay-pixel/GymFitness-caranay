<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('training_sessions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('member_id')->constrained()->restrictOnDelete();
            $table->foreignId('trainer_id')->constrained()->restrictOnDelete();
            $table->date('session_date');
            $table->time('session_time');
            $table->decimal('duration_hours', 4, 2);
            $table->decimal('session_fee', 10, 2);
            $table->string('status', 20)->default('pending')->index();
            $table->timestamps();
            $table->index(['trainer_id', 'session_date']);
            $table->index(['member_id', 'session_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('training_sessions');
    }
};
