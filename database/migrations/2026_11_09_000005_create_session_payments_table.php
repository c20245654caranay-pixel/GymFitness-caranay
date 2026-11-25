<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('session_payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('training_session_id')->constrained()->cascadeOnDelete();
            $table->decimal('amount', 10, 2);
            $table->timestamp('paid_at')->useCurrent();
            $table->string('payment_method', 40)->nullable();
            $table->string('reference_code')->nullable()->unique();
            $table->timestamps();
            $table->index(['training_session_id', 'paid_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('session_payments');
    }
};
