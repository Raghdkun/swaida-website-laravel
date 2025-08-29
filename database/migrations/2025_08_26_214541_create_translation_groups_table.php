<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('translation_groups', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique(); // Group name (auth, validation, common, etc.)
            $table->string('display_name'); // Human readable name
            $table->text('description')->nullable();
            $table->string('namespace')->nullable(); // For organizing groups
            $table->unsignedBigInteger('parent_id')->nullable(); // For hierarchical groups
            $table->integer('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->json('settings')->nullable(); // Group-specific settings
            $table->timestamps();
            
            $table->foreign('parent_id')->references('id')->on('translation_groups')->onDelete('cascade');
            $table->index(['namespace', 'sort_order']);
            $table->index(['is_active', 'sort_order']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('translation_groups');
    }
};
