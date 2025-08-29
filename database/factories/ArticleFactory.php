<?php

namespace Database\Factories;

use App\Models\Article;
use App\Models\User;
use App\Models\Category;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Article>
 */
class ArticleFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $titleEn = fake()->sentence(6, true);
        $titleAr = $this->generateArabicTitle();
        
        return [
            'user_id' => User::factory(),
            'category_id' => Category::factory(),
            'title_en' => $titleEn,
            'title_ar' => $titleAr,
            'slug' => Str::slug($titleEn) . '-' . fake()->unique()->numberBetween(1000, 9999),
            'excerpt_en' => fake()->paragraph(2),
            'excerpt_ar' => $this->generateArabicExcerpt(),
            'content_en' => fake()->paragraphs(8, true),
            'content_ar' => $this->generateArabicContent(),
            'meta_title_en' => $titleEn,
            'meta_title_ar' => $titleAr,
            'meta_description_en' => fake()->sentence(15),
            'meta_description_ar' => $this->generateArabicMetaDescription(),
            'primary_language' => fake()->randomElement(['en', 'ar']),
            'status' => fake()->randomElement(['draft', 'published', 'archived']),
            'published_at' => fake()->optional(0.7)->dateTimeBetween('-1 year', 'now'),
        ];
    }

    /**
     * Indicate that the article should be published.
     */
    public function published(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'published',
            'published_at' => fake()->dateTimeBetween('-6 months', 'now'),
        ]);
    }

    /**
     * Indicate that the article should be a draft.
     */
    public function draft(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'draft',
            'published_at' => null,
        ]);
    }

    /**
     * Indicate that the article should be archived.
     */
    public function archived(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'archived',
        ]);
    }

    /**
     * Indicate that the article should be primarily in English.
     */
    public function englishPrimary(): static
    {
        return $this->state(fn (array $attributes) => [
            'primary_language' => 'en',
        ]);
    }

    /**
     * Indicate that the article should be primarily in Arabic.
     */
    public function arabicPrimary(): static
    {
        return $this->state(fn (array $attributes) => [
            'primary_language' => 'ar',
        ]);
    }

    /**
     * Indicate that the article should only have English content.
     */
    public function englishOnly(): static
    {
        return $this->state(fn (array $attributes) => [
            'title_ar' => null,
            'excerpt_ar' => null,
            'content_ar' => null,
            'meta_title_ar' => null,
            'meta_description_ar' => null,
            'primary_language' => 'en',
        ]);
    }

    /**
     * Indicate that the article should only have Arabic content.
     */
    public function arabicOnly(): static
    {
        return $this->state(fn (array $attributes) => [
            'title_en' => null,
            'excerpt_en' => null,
            'content_en' => null,
            'meta_title_en' => null,
            'meta_description_en' => null,
            'primary_language' => 'ar',
        ]);
    }

    /**
     * Indicate that the article should have incomplete translations.
     */
    public function incompleteTranslation(): static
    {
        return $this->state(function (array $attributes) {
            $missingFields = fake()->randomElements([
                'title_ar', 'excerpt_ar', 'content_ar', 'meta_title_ar', 'meta_description_ar'
            ], fake()->numberBetween(1, 3));
            
            $state = [];
            foreach ($missingFields as $field) {
                $state[$field] = null;
            }
            
            return $state;
        });
    }

    /**
     * Generate Arabic title.
     */
    private function generateArabicTitle(): string
    {
        $arabicTitles = [
            'مقال عن التكنولوجيا الحديثة',
            'أهمية التعليم في المجتمع',
            'تطوير المهارات الشخصية',
            'الابتكار في عالم الأعمال',
            'مستقبل الذكاء الاصطناعي',
            'التنمية المستدامة والبيئة',
            'الثقافة والتراث العربي',
            'الصحة والرياضة في الحياة اليومية',
            'التجارة الإلكترونية والتسوق الرقمي',
            'السفر واستكشاف العالم',
        ];
        
        return fake()->randomElement($arabicTitles) . ' ' . fake()->numberBetween(1, 100);
    }

    /**
     * Generate Arabic excerpt.
     */
    private function generateArabicExcerpt(): string
    {
        $arabicExcerpts = [
            'هذا المقال يتناول موضوعاً مهماً في عصرنا الحالي ويقدم نظرة شاملة على التطورات الحديثة.',
            'نستكشف في هذا المحتوى الجوانب المختلفة للموضوع ونقدم حلولاً عملية ومفيدة.',
            'يهدف هذا المقال إلى تقديم معلومات قيمة ومفيدة للقراء المهتمين بهذا المجال.',
            'من خلال هذا المحتوى، نسعى لتوضيح المفاهيم الأساسية وتقديم أمثلة عملية.',
        ];
        
        return fake()->randomElement($arabicExcerpts);
    }

    /**
     * Generate Arabic content.
     */
    private function generateArabicContent(): string
    {
        $arabicParagraphs = [
            'في عالمنا المعاصر، تلعب التكنولوجيا دوراً محورياً في تشكيل مستقبلنا. من خلال الابتكارات المستمرة، نشهد تطوراً هائلاً في مختلف المجالات.',
            'التعليم يعتبر حجر الأساس في بناء المجتمعات المتقدمة. إن الاستثمار في التعليم هو استثمار في المستقبل، حيث يساهم في تطوير القدرات البشرية.',
            'الصحة والرفاهية من أهم الأولويات في حياة الإنسان. من خلال اتباع نمط حياة صحي، يمكننا تحقيق التوازن المطلوب بين العمل والحياة الشخصية.',
            'البيئة والاستدامة موضوعان مترابطان يتطلبان اهتماماً خاصاً. يجب علينا جميعاً المساهمة في حماية البيئة للأجيال القادمة.',
            'الثقافة والتراث يشكلان هوية الشعوب. من المهم الحفاظ على التراث الثقافي ونقله للأجيال الجديدة بطرق مبتكرة ومعاصرة.',
            'التجارة الإلكترونية غيرت وجه التسوق التقليدي. أصبح بإمكان المستهلكين الوصول إلى منتجات من جميع أنحاء العالم بسهولة ويسر.',
            'السفر يوسع آفاق الإنسان ويثري تجاربه الحياتية. من خلال استكشاف ثقافات جديدة، نتعلم ونكتسب خبرات قيمة.',
            'الابتكار في مجال الأعمال يتطلب رؤية واضحة وخطة محكمة. الشركات الناجحة هي التي تتكيف مع التغييرات وتستثمر في التطوير المستمر.',
        ];
        
        $content = '';
        for ($i = 0; $i < fake()->numberBetween(4, 8); $i++) {
            $content .= fake()->randomElement($arabicParagraphs) . "\n\n";
        }
        
        return trim($content);
    }

    /**
     * Generate Arabic meta description.
     */
    private function generateArabicMetaDescription(): string
    {
        $arabicMeta = [
            'مقال شامل يتناول موضوعاً مهماً ويقدم معلومات قيمة ومفيدة للقراء المهتمين.',
            'محتوى تعليمي وثقافي يهدف إلى إثراء المعرفة وتقديم نظرة عميقة على الموضوع.',
            'دليل شامل يحتوي على معلومات مفصلة ونصائح عملية في هذا المجال المهم.',
        ];
        
        return fake()->randomElement($arabicMeta);
    }
}