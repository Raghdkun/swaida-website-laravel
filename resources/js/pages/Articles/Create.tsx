import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save, Globe, Languages } from 'lucide-react';
import { FormEventHandler } from 'react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { useLocalization } from '@/hooks/use-localization';
import { route } from 'ziggy-js';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import QuillEditorAdvanced from '@/components/ui/QuillEditorAdvanced';

interface Category {
  id: number;
  name: string;
  description?: string;
}

interface Props {
  categories: Category[];
}

interface ArticleFormData {
  title_en: string;
  title_ar: string;
  slug: string;
  excerpt_en: string;
  excerpt_ar: string;
  content_en: string;
  content_ar: string;
  meta_title_en: string;
  meta_title_ar: string;
  meta_description_en: string;
  meta_description_ar: string;
  primary_language: 'en' | 'ar';
  category_id: string;
  status: 'draft' | 'published';
  featured_image?: string;
  featured_image_alt?: string;
}

export default function ArticlesCreate({ categories }: Props) {
  const { t, locale } = useLocalization();
  const [activeTab, setActiveTab] = useState<'en' | 'ar'>('en');
  
  const { data, setData, post, processing, errors } = useForm<ArticleFormData>({
    title_en: '',
    title_ar: '',
    slug: '',
    excerpt_en: '',
    excerpt_ar: '',
    content_en: '',
    content_ar: '',
    meta_title_en: '',
    meta_title_ar: '',
    meta_description_en: '',
    meta_description_ar: '',
    primary_language: 'en',
    category_id: '',
    status: 'draft',
    featured_image: '',
    featured_image_alt: '',
  });

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9 -]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  };

  const handleTitleChange = (value: string, lang: 'en' | 'ar') => {
    const titleField = `title_${lang}` as keyof ArticleFormData;
    
    setData(titleField, value);
    
    // Auto-generate slug from English title only
    if (lang === 'en') {
      const currentSlug = data.slug;
      const currentTitle = data.title_en;
      
      if (!currentSlug || currentSlug === generateSlug(currentTitle)) {
        setData('slug', generateSlug(value));
      }
    }
  };

  const calculateCompletionPercentage = () => {
    const fields = [
      data.title_en, data.title_ar,
      data.excerpt_en, data.excerpt_ar,
      data.content_en, data.content_ar
    ];
    const filledFields = fields.filter(field => field && field.trim().length > 0).length;
    return Math.round((filledFields / fields.length) * 100);
  };

  const getLanguageCompletionStatus = (lang: 'en' | 'ar') => {
    const fields = [
      data[`title_${lang}` as keyof ArticleFormData],
      data[`excerpt_${lang}` as keyof ArticleFormData],
      data[`content_${lang}` as keyof ArticleFormData]
    ];
    const filledFields = fields.filter(field => field && String(field).trim().length > 0).length;
    return filledFields === fields.length;
  };

  const breadcrumbs: BreadcrumbItem[] = [
    {
      title: t('dashboard.articles.title'),
      href: route('dashboard.articles.index', { locale }),
    },
    {
      title: t('dashboard.articles.create_article'),
      href: route('dashboard.articles.create', { locale }),
    },
  ];

  const submit: FormEventHandler = (e) => {
    e.preventDefault();
    post(route('dashboard.articles.store', { locale }));
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title={t('dashboard.articles.create_article')} />
      
      <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" asChild>
            <Link href={route('dashboard.articles.index', { locale })}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t('dashboard.articles.back_to_articles')}
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{t('dashboard.articles.create_article')}</h1>
            <p className="text-muted-foreground">
              {t('dashboard.articles.create_description')}
            </p>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-6">
          {/* Progress and Language Status */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Languages className="h-5 w-5" />
                    {t('dashboard.articles.create.multilingual_content')}
                  </CardTitle>
                  <CardDescription>
                    {t('dashboard.articles.create.multilingual_description')}
                  </CardDescription>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium mb-1">
                    {t('dashboard.articles.create.completion')}: {calculateCompletionPercentage()}%
                  </div>
                  <Progress value={calculateCompletionPercentage()} className="w-32" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4">
                <div className="flex items-center gap-2">
                  <Badge variant={getLanguageCompletionStatus('en') ? 'default' : 'secondary'}>
                    <Globe className="h-3 w-3 mr-1" />
                    English
                  </Badge>
                  {getLanguageCompletionStatus('en') && (
                    <span className="text-xs text-green-600">✓ Complete</span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={getLanguageCompletionStatus('ar') ? 'default' : 'secondary'}>
                    <Globe className="h-3 w-3 mr-1" />
                    العربية
                  </Badge>
                  {getLanguageCompletionStatus('ar') && (
                    <span className="text-xs text-green-600">✓ Complete</span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>{t('dashboard.articles.create.article_details')}</CardTitle>
                  <CardDescription>
                    {t('dashboard.articles.create.article_details_description')}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'en' | 'ar')} className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="en" className="flex items-center gap-2">
                        <Globe className="h-4 w-4" />
                        English
                        {getLanguageCompletionStatus('en') && (
                          <span className="text-green-600">✓</span>
                        )}
                      </TabsTrigger>
                      <TabsTrigger value="ar" className="flex items-center gap-2">
                        <Globe className="h-4 w-4" />
                        العربية
                        {getLanguageCompletionStatus('ar') && (
                          <span className="text-green-600">✓</span>
                        )}
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="en" className="space-y-4 mt-6">
                      <div className="space-y-2">
                        <Label htmlFor="title_en">{t('dashboard.articles.fields.title')} (English)</Label>
                        <Input
                          id="title_en"
                          value={data.title_en}
                          onChange={(e) => handleTitleChange(e.target.value, 'en')}
                          placeholder={t('dashboard.articles.placeholders.title')}
                          className={errors.title_en ? 'border-destructive' : ''}
                        />
                        {errors.title_en && (
                          <p className="text-sm text-destructive">{errors.title_en}</p>
                        )}
                      </div>



                      <div className="space-y-2">
                        <Label htmlFor="excerpt_en">{t('dashboard.articles.fields.excerpt')} (English)</Label>
                        <Textarea
                          id="excerpt_en"
                          value={data.excerpt_en}
                          onChange={(e) => setData('excerpt_en', e.target.value)}
                          placeholder={t('dashboard.articles.placeholders.excerpt')}
                          rows={3}
                          className={errors.excerpt_en ? 'border-destructive' : ''}
                        />
                        {errors.excerpt_en && (
                          <p className="text-sm text-destructive">{errors.excerpt_en}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="meta_title_en">{t('dashboard.articles.fields.meta_title')} (English)</Label>
                        <Input
                          id="meta_title_en"
                          value={data.meta_title_en}
                          onChange={(e) => setData('meta_title_en', e.target.value)}
                          placeholder={t('dashboard.articles.placeholders.meta_title')}
                          className={errors.meta_title_en ? 'border-destructive' : ''}
                        />
                        {errors.meta_title_en && (
                          <p className="text-sm text-destructive">{errors.meta_title_en}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="meta_description_en">{t('dashboard.articles.fields.meta_description')} (English)</Label>
                        <Textarea
                          id="meta_description_en"
                          value={data.meta_description_en}
                          onChange={(e) => setData('meta_description_en', e.target.value)}
                          placeholder={t('dashboard.articles.placeholders.meta_description')}
                          rows={2}
                          className={errors.meta_description_en ? 'border-destructive' : ''}
                        />
                        {errors.meta_description_en && (
                          <p className="text-sm text-destructive">{errors.meta_description_en}</p>
                        )}
                      </div>
                    </TabsContent>

                    <TabsContent value="ar" className="space-y-4 mt-6">
                      <div className="space-y-2">
                        <Label htmlFor="title_ar">{t('dashboard.articles.fields.title')} (العربية)</Label>
                        <Input
                          id="title_ar"
                          value={data.title_ar}
                          onChange={(e) => handleTitleChange(e.target.value, 'ar')}
                          placeholder={t('dashboard.articles.placeholders.title')}
                          className={errors.title_ar ? 'border-destructive' : ''}
                          dir="rtl"
                        />
                        {errors.title_ar && (
                          <p className="text-sm text-destructive">{errors.title_ar}</p>
                        )}
                      </div>



                      <div className="space-y-2">
                        <Label htmlFor="excerpt_ar">{t('dashboard.articles.fields.excerpt')} (العربية)</Label>
                        <Textarea
                          id="excerpt_ar"
                          value={data.excerpt_ar}
                          onChange={(e) => setData('excerpt_ar', e.target.value)}
                          placeholder={t('dashboard.articles.placeholders.excerpt')}
                          rows={3}
                          className={errors.excerpt_ar ? 'border-destructive' : ''}
                          dir="rtl"
                        />
                        {errors.excerpt_ar && (
                          <p className="text-sm text-destructive">{errors.excerpt_ar}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="meta_title_ar">{t('dashboard.articles.fields.meta_title')} (العربية)</Label>
                        <Input
                          id="meta_title_ar"
                          value={data.meta_title_ar}
                          onChange={(e) => setData('meta_title_ar', e.target.value)}
                          placeholder={t('dashboard.articles.placeholders.meta_title')}
                          className={errors.meta_title_ar ? 'border-destructive' : ''}
                          dir="rtl"
                        />
                        {errors.meta_title_ar && (
                          <p className="text-sm text-destructive">{errors.meta_title_ar}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="meta_description_ar">{t('dashboard.articles.fields.meta_description')} (العربية)</Label>
                        <Textarea
                          id="meta_description_ar"
                          value={data.meta_description_ar}
                          onChange={(e) => setData('meta_description_ar', e.target.value)}
                          placeholder={t('dashboard.articles.placeholders.meta_description')}
                          rows={2}
                          className={errors.meta_description_ar ? 'border-destructive' : ''}
                          dir="rtl"
                        />
                        {errors.meta_description_ar && (
                          <p className="text-sm text-destructive">{errors.meta_description_ar}</p>
                        )}
                      </div>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>

              {/* Single Slug Field */}
              <Card>
                <CardHeader>
                  <CardTitle>{t('dashboard.articles.create.url_settings')}</CardTitle>
                  <CardDescription>
                    {t('dashboard.articles.create.url_settings_description')}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <Label htmlFor="slug">{t('dashboard.articles.fields.slug')}</Label>
                    <Input
                      id="slug"
                      value={data.slug}
                      onChange={(e) => setData('slug', e.target.value)}
                      placeholder={t('dashboard.articles.placeholders.slug')}
                      className={errors.slug ? 'border-destructive' : ''}
                    />
                    {errors.slug && (
                      <p className="text-sm text-destructive">{errors.slug}</p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {t('dashboard.articles.fields.slug_description')}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>{t('dashboard.articles.create.publish_settings')}</CardTitle>
                  <CardDescription>
                    {t('dashboard.articles.create.publish_settings_description')}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="primary_language">{t('dashboard.articles.fields.primary_language')}</Label>
                    <Select
                      value={data.primary_language}
                      onValueChange={(value: 'en' | 'ar') => setData('primary_language', value)}
                    >
                      <SelectTrigger className={errors.primary_language ? 'border-destructive' : ''}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="en">
                          <div className="flex items-center gap-2">
                            <Globe className="h-4 w-4" />
                            English
                          </div>
                        </SelectItem>
                        <SelectItem value="ar">
                          <div className="flex items-center gap-2">
                            <Globe className="h-4 w-4" />
                            العربية
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.primary_language && (
                      <p className="text-sm text-destructive">{errors.primary_language}</p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {t('dashboard.articles.fields.primary_language_description')}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="category">{t('dashboard.articles.fields.category')}</Label>
                    <Select
                      value={data.category_id}
                      onValueChange={(value) => setData('category_id', value)}
                    >
                      <SelectTrigger className={errors.category_id ? 'border-destructive' : ''}>
                        <SelectValue placeholder={t('dashboard.articles.placeholders.category')} />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category.id} value={category.id.toString()}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.category_id && (
                      <p className="text-sm text-destructive">{errors.category_id}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="status">{t('dashboard.articles.fields.status')}</Label>
                    <Select
                      value={data.status}
                      onValueChange={(value: 'draft' | 'published') => setData('status', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="draft">{t('dashboard.articles.status.draft')}</SelectItem>
                        <SelectItem value="published">{t('dashboard.articles.status.published')}</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.status && (
                      <p className="text-sm text-destructive">{errors.status}</p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Featured Image */}
              <Card>
                <CardHeader>
                  <CardTitle>{t('dashboard.articles.create.featured_image')}</CardTitle>
                  <CardDescription>
                    {t('dashboard.articles.create.featured_image_description')}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="featured_image">{t('dashboard.articles.fields.featured_image')}</Label>
                    <Input
                      id="featured_image"
                      value={data.featured_image || ''}
                      onChange={(e) => setData('featured_image', e.target.value)}
                      placeholder={t('dashboard.articles.placeholders.featured_image')}
                      className={errors.featured_image ? 'border-destructive' : ''}
                    />
                    {errors.featured_image && (
                      <p className="text-sm text-destructive">{errors.featured_image}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="featured_image_alt">{t('dashboard.articles.fields.featured_image_alt')}</Label>
                    <Input
                      id="featured_image_alt"
                      value={data.featured_image_alt || ''}
                      onChange={(e) => setData('featured_image_alt', e.target.value)}
                      placeholder={t('dashboard.articles.placeholders.featured_image_alt')}
                      className={errors.featured_image_alt ? 'border-destructive' : ''}
                    />
                    {errors.featured_image_alt && (
                      <p className="text-sm text-destructive">{errors.featured_image_alt}</p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Actions */}
              <Card>
                <CardContent className="pt-6">
                  <div className="flex flex-col gap-2">
                    <Button type="submit" disabled={processing} className="w-full">
                      <Save className="mr-2 h-4 w-4" />
                      {processing ? t('dashboard.articles.create.creating') : t('dashboard.articles.create.create_article')}
                    </Button>
                    <Button type="button" variant="outline" asChild className="w-full">
                      <Link href={route('dashboard.articles.index', { locale })}>
                        {t('dashboard.articles.create.cancel')}
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Full-width Content Editor */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Languages className="h-5 w-5" />
                {t('dashboard.articles.fields.content')}
              </CardTitle>
              <CardDescription>
                {t('dashboard.articles.create.content_description')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'en' | 'ar')} className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="en" className="flex items-center gap-2">
                    <Globe className="h-4 w-4" />
                    English Content
                    {data.content_en && data.content_en.trim().length > 0 && (
                      <span className="text-green-600">✓</span>
                    )}
                  </TabsTrigger>
                  <TabsTrigger value="ar" className="flex items-center gap-2">
                    <Globe className="h-4 w-4" />
                    المحتوى العربي
                    {data.content_ar && data.content_ar.trim().length > 0 && (
                      <span className="text-green-600">✓</span>
                    )}
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="en" className="mt-6">
                  <div className="space-y-2">
                    <Label htmlFor="content_en" className="text-sm font-medium">
                      {t('dashboard.articles.fields.content')} (English)
                    </Label>
                    <QuillEditorAdvanced
                      value={data.content_en}
                      onChange={(content) => setData('content_en', content)}
                      placeholder={t('dashboard.articles.placeholders.content')}
                      height="600px"
                      className={errors.content_en ? 'border-destructive rounded-md' : ''}
                    />
                    {errors.content_en && (
                      <p className="text-sm text-destructive mt-2">{errors.content_en}</p>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="ar" className="mt-6">
                  <div className="space-y-2">
                    <Label htmlFor="content_ar" className="text-sm font-medium">
                      {t('dashboard.articles.fields.content')} (العربية)
                    </Label>
                    <QuillEditorAdvanced
                      value={data.content_ar}
                      onChange={(content) => setData('content_ar', content)}
                      placeholder={t('dashboard.articles.placeholders.content')}
                      height="600px"
                      className={errors.content_ar ? 'border-destructive rounded-md' : ''}
                      dir="rtl"
                    />
                    {errors.content_ar && (
                      <p className="text-sm text-destructive mt-2">{errors.content_ar}</p>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </form>
      </div>
    </AppLayout>
  );
}