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
        Schema::table('articles', function (Blueprint $table) {
            // Make original columns nullable since we're using multilingual fields
            $table->string('title')->nullable()->change();
            $table->string('slug')->nullable()->change();
            $table->text('excerpt')->nullable()->change();
            $table->longText('content')->nullable()->change();
            
            // Drop the unique constraint on slug since we have multilingual slugs
            $table->dropUnique(['slug']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('articles', function (Blueprint $table) {
            // Restore original constraints
            $table->string('title')->nullable(false)->change();
            $table->string('slug')->nullable(false)->change();
            $table->text('excerpt')->nullable()->change(); // This was already nullable
            $table->longText('content')->nullable(false)->change();
            
            // Restore unique constraint on slug
            $table->unique('slug');
        });
    }
};