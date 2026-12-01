<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('containers', function (Blueprint $table) {
            $table->id();
            $table->string('container_id', 11)->unique();
            $table->string('iso_code', 4)->index();
            $table->foreignId('shipping_line_id')->constrained('shipping_lines')->onDelete('restrict');
            $table->foreignId('vessel_id')->constrained('vessels')->onDelete('restrict');
            $table->string('cargo_description', 255)->nullable();
            $table->decimal('gross_weight_tons', 8, 2);
            $table->dateTime('arrival_timestamp')->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('containers');
    }
};