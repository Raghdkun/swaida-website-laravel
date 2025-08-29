import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import QuillEditorAdvanced from '@/components/ui/QuillEditorAdvanced';
import { Head, Link, useForm } from '@inertiajs/react';
import { router } from '@inertiajs/react';
import { ArrowLeft, Save, Eye, Trash2, Copy, Globe, Languages, CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { FormEventHandler } from 'react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { useLocalization } from '@/hooks/use-localization';
import { route } from 'ziggy-js';

interface User {
  id: number;
  name: string;
  email: string;
}

interface Category {
  id: number;
  name: string;
  description?: string;
}

interface Tag {
  id: number;
  name: string;
}

interface Article {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  title_en?: string;
  title_ar?: string;
  slug_en?: string;
  slug_ar?: string;
  excerpt_en?: string;
  excerpt_ar?: string;
  content_en?: string;
  content_ar?: string;
  meta_title_en?: string;
  meta_title_ar?: string;
  meta_description_en?: string;
  meta_description_ar?: string;
  primary_language?: string;
  featured_image?: string;
  featured_image_alt?: string;
  status: 'draft' | 'published' | 'archived';
  published_at: string | null;
  created_at: string;
  updated_at: string;
  user: User;
  category: Category;
  tags: Tag[];
}

interface Props {
  article: Article;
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
  primary_language: string;
  featured_image: string;
  featured_image_alt: string;
  category_id: string;
  status: 'draft' | 'published' | 'archived';
  published_at?: string;
  tags?: string[];
}

export default function ArticlesEdit({ article, categories }: Props) {
  const { t, locale } = useLocalization();
  const [activeTab, setActiveTab] = useState<'en' | 'ar'>('en');

  // Handle case where article is not loaded yet
  if (!article) {
    return (
      <AppLayout>
        <Head title={t('dashboard.articles.edit.title')} />
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading article...</p>
          </div>
        </div>
      </AppLayout>
    );
  }
  
  const { data, setData, put, processing, errors } = useForm<ArticleFormData>({
    title_en: article?.title_en || '',
    title_ar: article?.title_ar || '',
    slug: article?.slug || '',
    excerpt_en: article?.excerpt_en || '',
    excerpt_ar: article?.excerpt_ar || '',
    content_en: article?.content_en || '',
    content_ar: article?.content_ar || '',
    meta_title_en: article?.meta_title_en || '',
    meta_title_ar: article?.meta_title_ar || '',
    meta_description_en: article?.meta_description_en || '',
    meta_description_ar: article?.meta_description_ar || '',
    primary_language: article?.primary_language || 'en',
    featured_image: article?.featured_image || '',
    featured_image_alt: article?.featured_image_alt || '',
    category_id: article?.category?.id?.toString() || '',
    status: article?.status || 'draft',
    published_at: article?.published_at || '',
    tags: article?.tags?.map(tag => tag.name) || [],
  });

  const breadcrumbs: BreadcrumbItem[] = [
    {
      title: t('dashboard.nav.articles'),
      href: route('dashboard.articles.index', { locale }),
    },
    {
      title: t('dashboard.articles.edit.title'),
      href: route('dashboard.articles.edit', { article: article?.id, locale }),
    },
  ];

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
      const slug = generateSlug(value);
      setData('slug', slug);
    }
  };

  const getCurrentFieldValue = (field: string) => {
    const fieldKey = `${field}_${activeTab}` as keyof ArticleFormData;
    return data[fieldKey] as string;
  };

  const setCurrentFieldValue = (field: string, value: string) => {
    const fieldKey = `${field}_${activeTab}` as keyof ArticleFormData;
    setData(fieldKey, value);
  };

  const submit: FormEventHandler = (e) => {
    e.preventDefault();
    put(route('dashboard.articles.update', { article: article?.id, locale }));
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title={t('dashboard.articles.edit.title')} />
      
      <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" asChild>
            <Link href={route('dashboard.articles.index', { locale })}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t('dashboard.articles.edit.back_to_articles')}
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{t('dashboard.articles.edit.title')}</h1>
            <p className="text-muted-foreground">
              {t('dashboard.articles.edit.description')}
            </p>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>{t('dashboard.articles.edit.article_details')}</CardTitle>
                  <CardDescription>
                    {t('dashboard.articles.edit.article_details_description')}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'en' | 'ar')} className="w-full">
                    <div className="flex items-center justify-between mb-4">
                      <TabsList className="grid w-full max-w-[200px] grid-cols-2">
                        <TabsTrigger value="en" className="flex items-center gap-2">
                          <Globe className="h-4 w-4" />
                          English
                        </TabsTrigger>
                        <TabsTrigger value="ar" className="flex items-center gap-2">
                          <Languages className="h-4 w-4" />
                          العربية
                        </TabsTrigger>
                      </TabsList>
                    </div>

                    <TabsContent value="en" className="space-y-4">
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
                    </TabsContent>

                    <TabsContent value="ar" className="space-y-4">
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
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>

              {/* Single Slug Field */}
              <Card>
                <CardHeader>
                  <CardTitle>{t('dashboard.articles.fields.slug')}</CardTitle>
                  <CardDescription>
                    {t('dashboard.articles.fields.slug_description')}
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
                    <p className="text-sm text-muted-foreground">
                      Auto-generated from English title. Used for SEO-friendly URLs.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>{t('dashboard.articles.edit.publish_settings')}</CardTitle>
                  <CardDescription>
                    {t('dashboard.articles.edit.publish_settings_description')}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="primary_language">{t('dashboard.articles.fields.primary_language')}</Label>
                    <Select
                      value={data.primary_language}
                      onValueChange={(value) => setData('primary_language', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="en">English</SelectItem>
                        <SelectItem value="ar">العربية</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-sm text-muted-foreground">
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
                      onValueChange={(value: 'draft' | 'published' | 'archived') => setData('status', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="draft">{t('dashboard.articles.status.draft')}</SelectItem>
                        <SelectItem value="published">{t('dashboard.articles.status.published')}</SelectItem>
                        <SelectItem value="archived">{t('dashboard.articles.status.archived')}</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.status && (
                      <p className="text-sm text-destructive">{errors.status}</p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Article Info */}
              <Card>
                <CardHeader>
                  <CardTitle>{t('dashboard.articles.edit.article_info')}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t('dashboard.articles.fields.author')}:</span>
                    <span>{article?.user?.name || 'Unknown'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t('dashboard.articles.fields.created')}:</span>
                    <span>{article?.created_at ? new Date(article.created_at).toLocaleDateString() : 'Unknown'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t('dashboard.articles.fields.updated')}:</span>
                    <span>{article?.updated_at ? new Date(article.updated_at).toLocaleDateString() : 'Unknown'}</span>
                  </div>
                  {article?.published_at && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t('dashboard.articles.fields.published')}:</span>
                      <span>{new Date(article.published_at).toLocaleDateString()}</span>
                    </div>
                  )}
                  <Separator className="my-2" />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t('dashboard.articles.fields.primary_language')}:</span>
                    <Badge variant="outline">
                      {data.primary_language === 'en' ? 'English' : 'العربية'}
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              {/* Actions */}
              <Card>
                <CardContent className="pt-6">
                  <div className="flex flex-col gap-2">
                    <Button type="submit" disabled={processing} className="w-full">
                      <Save className="mr-2 h-4 w-4" />
                      {processing ? t('dashboard.articles.edit.updating') : t('dashboard.articles.edit.update_article')}
                    </Button>
                    <Button type="button" variant="outline" asChild className="w-full">
                      <Link href={route('dashboard.articles.index', { locale })}>
                        {t('dashboard.articles.edit.cancel')}
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Full-width Content Editor */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="content" className="text-lg font-semibold">{t('dashboard.articles.fields.content')}</Label>
              <p className="text-sm text-muted-foreground">
                {t('dashboard.articles.edit.content_description')}
              </p>
            </div>
            <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'en' | 'ar')} className="w-full">
              <TabsList className="grid w-full max-w-[200px] grid-cols-2 mb-4">
                <TabsTrigger value="en" className="flex items-center gap-2">
                  <Globe className="h-4 w-4" />
                  English
                </TabsTrigger>
                <TabsTrigger value="ar" className="flex items-center gap-2">
                  <Languages className="h-4 w-4" />
                  العربية
                </TabsTrigger>
              </TabsList>

              <TabsContent value="en">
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
              </TabsContent>

              <TabsContent value="ar">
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
              </TabsContent>
            </Tabs>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}