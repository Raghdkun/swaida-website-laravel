<?php

namespace Database\Seeders;

use App\Models\Article;
use App\Models\Category;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ArticleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Ensure we have users and categories
        if (User::count() === 0) {
            User::factory(5)->create();
        }
        
        if (Category::count() === 0) {
            Category::factory(8)->create();
        }

        $users = User::all();
        $categories = Category::all();

        // Create articles with different multilingual scenarios
        $this->createMultilingualArticles($users, $categories);
        $this->createEnglishOnlyArticles($users, $categories);
        $this->createArabicOnlyArticles($users, $categories);
        $this->createIncompleteTranslationArticles($users, $categories);
    }

    /**
     * Create articles with complete multilingual content.
     */
    private function createMultilingualArticles($users, $categories): void
    {
        Article::factory(15)
            ->published()
            ->create([
                'user_id' => fn() => $users->random()->id,
                'category_id' => fn() => $categories->random()->id,
            ]);

        Article::factory(8)
            ->draft()
            ->create([
                'user_id' => fn() => $users->random()->id,
                'category_id' => fn() => $categories->random()->id,
            ]);

        Article::factory(3)
            ->archived()
            ->create([
                'user_id' => fn() => $users->random()->id,
                'category_id' => fn() => $categories->random()->id,
            ]);
    }

    /**
     * Create articles with English content only.
     */
    private function createEnglishOnlyArticles($users, $categories): void
    {
        Article::factory(10)
            ->englishOnly()
            ->published()
            ->create([
                'user_id' => fn() => $users->random()->id,
                'category_id' => fn() => $categories->random()->id,
            ]);

        Article::factory(5)
            ->englishOnly()
            ->draft()
            ->create([
                'user_id' => fn() => $users->random()->id,
                'category_id' => fn() => $categories->random()->id,
            ]);
    }

    /**
     * Create articles with Arabic content only.
     */
    private function createArabicOnlyArticles($users, $categories): void
    {
        Article::factory(8)
            ->arabicOnly()
            ->published()
            ->create([
                'user_id' => fn() => $users->random()->id,
                'category_id' => fn() => $categories->random()->id,
            ]);

        Article::factory(4)
            ->arabicOnly()
            ->draft()
            ->create([
                'user_id' => fn() => $users->random()->id,
                'category_id' => fn() => $categories->random()->id,
            ]);
    }

    /**
     * Create articles with incomplete translations.
     */
    private function createIncompleteTranslationArticles($users, $categories): void
    {
        Article::factory(12)
            ->incompleteTranslation()
            ->published()
            ->create([
                'user_id' => fn() => $users->random()->id,
                'category_id' => fn() => $categories->random()->id,
            ]);

        Article::factory(6)
            ->incompleteTranslation()
            ->draft()
            ->create([
                'user_id' => fn() => $users->random()->id,
                'category_id' => fn() => $categories->random()->id,
            ]);
    }
}