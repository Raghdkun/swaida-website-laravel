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
        Schema::create('translations', function (Blueprint $table) {
            $table->id();
            $table->string('locale', 10)->index(); // Language code (en, es, fr, etc.)
            $table->string('group')->nullable()->index(); // Translation group (auth, validation, etc.)
            $table->string('key')->index(); // Translation key
            $table->text('value'); // Translation value
            $table->string('source')->default('static')->index(); // Source type: static, dynamic
            $table->unsignedBigInteger('translatable_id')->nullable()->index(); // For polymorphic relations
            $table->string('translatable_type')->nullable()->index(); // For polymorphic relations
            $table->json('metadata')->nullable(); // Additional metadata (context, notes, etc.)
            $table->boolean('is_active')->default(true)->index();
            $table->timestamp('last_used_at')->nullable();
            $table->timestamps();
            
            // Composite indexes for performance
            $table->unique(['locale', 'group', 'key'], 'translations_locale_group_key_unique');
            $table->index(['translatable_type', 'translatable_id'], 'translations_polymorphic_index');
            $table->index(['source', 'is_active'], 'translations_source_active_index');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('translations');
    }
};
