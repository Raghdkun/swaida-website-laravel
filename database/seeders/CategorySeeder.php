<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class CategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categories = [
            [
                'name' => 'Technology',
                'description' => 'Articles about technology, software, and digital innovations.',
                'color' => '#3B82F6',
                'is_active' => true,
            ],
            [
                'name' => 'Education',
                'description' => 'Educational content and learning resources.',
                'color' => '#10B981',
                'is_active' => true,
            ],
            [
                'name' => 'Health & Wellness',
                'description' => 'Health tips, wellness advice, and medical information.',
                'color' => '#EF4444',
                'is_active' => true,
            ],
            [
                'name' => 'Business',
                'description' => 'Business strategies, entrepreneurship, and market insights.',
                'color' => '#F59E0B',
                'is_active' => true,
            ],
            [
                'name' => 'Travel',
                'description' => 'Travel guides, destinations, and adventure stories.',
                'color' => '#8B5CF6',
                'is_active' => true,
            ],
            [
                'name' => 'Culture',
                'description' => 'Cultural topics, traditions, and social discussions.',
                'color' => '#EC4899',
                'is_active' => true,
            ],
            [
                'name' => 'Sports',
                'description' => 'Sports news, fitness tips, and athletic achievements.',
                'color' => '#06B6D4',
                'is_active' => true,
            ],
            [
                'name' => 'Food & Cooking',
                'description' => 'Recipes, cooking tips, and culinary experiences.',
                'color' => '#84CC16',
                'is_active' => true,
            ],
            [
                'name' => 'Science',
                'description' => 'Scientific discoveries, research, and innovations.',
                'color' => '#6366F1',
                'is_active' => true,
            ],
            [
                'name' => 'Arts & Entertainment',
                'description' => 'Art, music, movies, and entertainment content.',
                'color' => '#F97316',
                'is_active' => true,
            ],
        ];

        foreach ($categories as $categoryData) {
            Category::firstOrCreate(
                ['name' => $categoryData['name']], // Search criteria
                [
                    'name' => $categoryData['name'],
                    'name_en' => $categoryData['name'],
                    'name_ar' => $this->getArabicTranslation($categoryData['name']),
                    'slug' => Str::slug($categoryData['name']),
                    'slug_en' => Str::slug($categoryData['name']),
                    'slug_ar' => Str::slug($this->getArabicTranslation($categoryData['name'])),
                    'description' => $categoryData['description'],
                    'description_en' => $categoryData['description'],
                    'description_ar' => $this->getArabicDescription($categoryData['name']),
                    'primary_language' => 'en',
                    'color' => $categoryData['color'],
                    'is_active' => $categoryData['is_active'],
                ] // Data to create if not found
            );
        }

        // Create additional random categories using factory
        Category::factory(5)->create();
    }

    /**
     * Get Arabic translation for category names
     */
    private function getArabicTranslation(string $name): string
    {
        $translations = [
            'Technology' => 'التكنولوجيا',
            'Education' => 'التعليم',
            'Health & Wellness' => 'الصحة والعافية',
            'Business' => 'الأعمال',
            'Travel' => 'السفر',
            'Culture' => 'الثقافة',
            'Sports' => 'الرياضة',
            'Food & Cooking' => 'الطعام والطبخ',
            'Science' => 'العلوم',
            'Arts & Entertainment' => 'الفنون والترفيه',
        ];

        return $translations[$name] ?? $name;
    }

    /**
     * Get Arabic description for categories
     */
    private function getArabicDescription(string $name): string
    {
        $descriptions = [
            'Technology' => 'مقالات حول التكنولوجيا والبرمجيات والابتكارات الرقمية.',
            'Education' => 'محتوى تعليمي وموارد التعلم.',
            'Health & Wellness' => 'نصائح صحية ونصائح العافية والمعلومات الطبية.',
            'Business' => 'استراتيجيات الأعمال وريادة الأعمال ورؤى السوق.',
            'Travel' => 'أدلة السفر والوجهات وقصص المغامرة.',
            'Culture' => 'المواضيع الثقافية والتقاليد والمناقشات الاجتماعية.',
            'Sports' => 'أخبار الرياضة ونصائح اللياقة البدنية والإنجازات الرياضية.',
            'Food & Cooking' => 'الوصفات ونصائح الطبخ والتجارب الطهوية.',
            'Science' => 'الاكتشافات العلمية والبحوث والابتكارات.',
            'Arts & Entertainment' => 'الفن والموسيقى والأفلام ومحتوى الترفيه.',
        ];

        return $descriptions[$name] ?? 'وصف باللغة العربية';
    }
}