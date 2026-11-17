<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('yard_placements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('container_id')
                ->constrained('containers')
                ->onDelete('cascade');
            $table->string('yard_block', 10);
            $table->unsignedTinyInteger('tier_level');
            $table->string('yard_status', 20)->default('in_yard');
            $table->unsignedInteger('dwell_days')->default(0);
            $table->decimal('demurrage_fee', 10, 2)->default(0);
            $table->timestamp('released_at')->nullable();
            $table->timestamps();

            $table->index(['yard_block', 'tier_level']);
            $table->index('yard_status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('yard_placements');
    }
};
