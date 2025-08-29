<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // First, migrate existing slug data to the main slug column
        // Priority: slug_en > slug_ar > existing slug
        DB::statement("
            UPDATE articles 
            SET slug = COALESCE(
                NULLIF(slug_en, ''),
                NULLIF(slug_ar, ''),
                NULLIF(slug, ''),
                CONCAT('article-', id)
            )
            WHERE slug IS NULL OR slug = ''
        ");
        
        // Ensure all slugs are unique by appending numbers if needed
        $articles = DB::table('articles')->select('id', 'slug')->get();
        $slugCounts = [];
        
        foreach ($articles as $article) {
            $baseSlug = $article->slug;
            $finalSlug = $baseSlug;
            
            if (isset($slugCounts[$baseSlug])) {
                $slugCounts[$baseSlug]++;
                $finalSlug = $baseSlug . '-' . $slugCounts[$baseSlug];
            } else {
                $slugCounts[$baseSlug] = 0;
            }
            
            if ($finalSlug !== $baseSlug) {
                DB::table('articles')
                    ->where('id', $article->id)
                    ->update(['slug' => $finalSlug]);
            }
        }
        
        Schema::table('articles', function (Blueprint $table) {
            // Drop multilingual slug columns
            $table->dropColumn(['slug_en', 'slug_ar']);
            
            // Make slug required and unique
            $table->string('slug')->nullable(false)->change();
            $table->unique('slug');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('articles', function (Blueprint $table) {
            // Drop unique constraint
            $table->dropUnique(['slug']);
            
            // Make slug nullable
            $table->string('slug')->nullable()->change();
            
            // Add back multilingual slug columns
            $table->string('slug_en')->nullable()->after('slug');
            $table->string('slug_ar')->nullable()->after('slug_en');
            
            // Add indexes for multilingual slugs
            $table->index('slug_en');
            $table->index('slug_ar');
        });
        
        // Migrate slug data back to multilingual columns
        DB::statement("
            UPDATE articles 
            SET slug_en = slug, slug_ar = slug
            WHERE slug IS NOT NULL
        ");
    }
};
