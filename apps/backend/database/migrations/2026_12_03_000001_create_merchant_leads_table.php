<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('merchant_leads', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('owner_name');
            $table->string('store_name');
            $table->string('phone', 30);
            $table->enum('merchant_type', ['HOME_KITCHEN', 'RESTAURANT', 'RETAIL_SHOP'])->default('RESTAURANT');
            $table->string('city')->nullable();
            $table->text('notes')->nullable();
            $table->enum('status', ['NEW', 'CONTACTED', 'APPROVED', 'REJECTED'])->default('NEW');
            $table->text('admin_notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('merchant_leads');
    }
};
