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
            // Add multilingual title fields
            $table->string('title_en')->nullable()->after('title');
            $table->string('title_ar')->nullable()->after('title_en');
            
            // Add multilingual slug fields
            $table->string('slug_en')->nullable()->after('slug');
            $table->string('slug_ar')->nullable()->after('slug_en');
            
            // Add multilingual excerpt fields
            $table->text('excerpt_en')->nullable()->after('excerpt');
            $table->text('excerpt_ar')->nullable()->after('excerpt_en');
            
            // Add multilingual content fields
            $table->longText('content_en')->nullable()->after('content');
            $table->longText('content_ar')->nullable()->after('content_en');
            
            // Add SEO meta fields for multilingual support
            $table->string('meta_title_en')->nullable()->after('content_ar');
            $table->string('meta_title_ar')->nullable()->after('meta_title_en');
            $table->text('meta_description_en')->nullable()->after('meta_title_ar');
            $table->text('meta_description_ar')->nullable()->after('meta_description_en');
            
            // Add language preference field
            $table->enum('primary_language', ['en', 'ar'])->default('en')->after('meta_description_ar');
            
            // Add indexes for better performance
            $table->index(['slug_en']);
            $table->index(['slug_ar']);
            $table->index(['primary_language']);
            $table->index(['status', 'primary_language']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('articles', function (Blueprint $table) {
            // Drop indexes first
            $table->dropIndex(['slug_en']);
            $table->dropIndex(['slug_ar']);
            $table->dropIndex(['primary_language']);
            $table->dropIndex(['status', 'primary_language']);
            
            // Drop multilingual columns
            $table->dropColumn([
                'title_en',
                'title_ar',
                'slug_en',
                'slug_ar',
                'excerpt_en',
                'excerpt_ar',
                'content_en',
                'content_ar',
                'meta_title_en',
                'meta_title_ar',
                'meta_description_en',
                'meta_description_ar',
                'primary_language'
            ]);
        });
    }
};
