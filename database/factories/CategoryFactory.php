<?php

namespace Database\Factories;

use App\Models\Category;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Category>
 */
class CategoryFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $nameEn = fake()->words(2, true);
        $nameAr = $this->generateArabicCategoryName();
        
        return [
            'name' => $nameEn,
            'name_en' => $nameEn,
            'name_ar' => $nameAr,
            'slug' => Str::slug($nameEn),
            'slug_en' => Str::slug($nameEn),
            'slug_ar' => Str::slug($nameAr),
            'description' => fake()->optional(0.7)->paragraph(),
            'description_en' => fake()->optional(0.7)->paragraph(),
            'description_ar' => fake()->optional(0.7)->paragraph(),
            'primary_language' => fake()->randomElement(['en', 'ar']),
            'color' => fake()->hexColor(),
            'is_active' => fake()->boolean(90), // 90% chance of being active
        ];
    }

    /**
     * Indicate that the category should be active.
     */
    public function active(): static
    {
        return $this->state(fn (array $attributes) => [
            'is_active' => true,
        ]);
    }

    /**
     * Indicate that the category should be inactive.
     */
    public function inactive(): static
    {
        return $this->state(fn (array $attributes) => [
            'is_active' => false,
        ]);
    }

    /**
     * Generate Arabic category name.
     */
    private function generateArabicCategoryName(): string
    {
        $arabicCategories = [
            'التكنولوجيا',
            'التعليم',
            'الصحة',
            'الرياضة',
            'السفر',
            'الطعام',
            'الثقافة',
            'الأعمال',
            'العلوم',
            'الفنون',
            'السياسة',
            'الاقتصاد',
            'البيئة',
            'التاريخ',
            'الأدب',
        ];
        
        return fake()->randomElement($arabicCategories);
    }
}