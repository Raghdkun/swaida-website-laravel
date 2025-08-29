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
        Schema::table('categories', function (Blueprint $table) {
            // Add multilingual name fields
            $table->string('name_en')->nullable()->after('name');
            $table->string('name_ar')->nullable()->after('name_en');
            
            // Add slug fields for SEO-friendly URLs
            $table->string('slug')->nullable()->after('name_ar');
            $table->string('slug_en')->nullable()->after('slug');
            $table->string('slug_ar')->nullable()->after('slug_en');
            
            // Add multilingual description fields
            $table->text('description_en')->nullable()->after('description');
            $table->text('description_ar')->nullable()->after('description_en');
            
            // Add primary language field
            $table->enum('primary_language', ['en', 'ar'])->default('en')->after('description_ar');
            
            // Add color field for category styling
            $table->string('color', 7)->default('#3B82F6')->after('primary_language'); // Default blue color
            
            // Add active status field
            $table->boolean('is_active')->default(true)->after('color');
            
            // Add indexes for performance
            $table->index('slug');
            $table->index('slug_en');
            $table->index('slug_ar');
            $table->index('primary_language');
            $table->index('is_active');
            $table->index(['is_active', 'primary_language']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('categories', function (Blueprint $table) {
            // Drop indexes first
            $table->dropIndex(['slug']);
            $table->dropIndex(['slug_en']);
            $table->dropIndex(['slug_ar']);
            $table->dropIndex(['primary_language']);
            $table->dropIndex(['is_active']);
            $table->dropIndex(['is_active', 'primary_language']);
            
            // Drop multilingual columns
            $table->dropColumn([
                'name_en',
                'name_ar',
                'slug',
                'slug_en',
                'slug_ar',
                'description_en',
                'description_ar',
                'primary_language',
                'color',
                'is_active'
            ]);
        });
    }
};