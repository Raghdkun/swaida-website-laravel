import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save, FolderEdit, Languages } from 'lucide-react';
import { FormEventHandler } from 'react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { useLocalization } from '@/hooks/use-localization';
import { route } from 'ziggy-js';

interface Category {
  id: number;
  name: string;
  description: string;
  name_en: string;
  name_ar: string;
  description_en: string;
  description_ar: string;
  created_at: string;
  updated_at: string;
  articles_count?: number;
}

interface Props {
  category: Category;
}

interface CategoryFormData {
  name_en: string;
  name_ar: string;
  description_en: string;
  description_ar: string;
}

export default function CategoriesEdit({ category }: Props) {
  const { t, locale } = useLocalization();
  const { data, setData, put, processing, errors } = useForm<CategoryFormData>({
    name_en: category.name_en || '',
    name_ar: category.name_ar || '',
    description_en: category.description_en || '',
    description_ar: category.description_ar || '',
  });

  const breadcrumbs: BreadcrumbItem[] = [
    {
      title: t('dashboard.categories.index.title'),
      href: route('dashboard.categories.index', { locale }),
    },
    {
      title: category.name,
      href: route('dashboard.categories.edit', { category: category.id, locale }),
    },
  ];

  const submit: FormEventHandler = (e) => {
    e.preventDefault();
    put(route('dashboard.categories.update', { category: category.id, locale }));
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title={t('dashboard.categories.edit.page_title', { name: category.name })} />
      
      <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" asChild>
            <Link href={route('dashboard.categories.index', { locale })}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t('dashboard.categories.edit.back_to_categories')}
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{t('dashboard.categories.edit.title')}</h1>
            <p className="text-muted-foreground">
              {t('dashboard.categories.edit.description')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FolderEdit className="h-5 w-5" />
                  {t('dashboard.categories.edit.category_details')}
                </CardTitle>
                <CardDescription>
                  {t('dashboard.categories.edit.category_details_description')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={submit} className="space-y-6">
                  <div className="space-y-4">
                    <Tabs defaultValue="en" className="w-full">
                      <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="en" className="flex items-center gap-2">
                          <Languages className="h-4 w-4" />
                          English
                        </TabsTrigger>
                        <TabsTrigger value="ar" className="flex items-center gap-2">
                          <Languages className="h-4 w-4" />
                          العربية
                        </TabsTrigger>
                      </TabsList>
                      
                      <TabsContent value="en" className="space-y-4 mt-6">
                        <div className="space-y-2">
                          <Label htmlFor="name_en">
                            {t('dashboard.categories.fields.name')} (English)
                          </Label>
                          <Input
                            id="name_en"
                            value={data.name_en}
                            onChange={(e) => setData('name_en', e.target.value)}
                            placeholder={t('dashboard.categories.placeholders.name_en')}
                            className={errors.name_en ? 'border-destructive' : ''}
                            autoFocus
                          />
                          {errors.name_en && (
                            <p className="text-sm text-destructive">{errors.name_en}</p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="description_en">
                            {t('dashboard.categories.fields.description')} (English)
                          </Label>
                          <Textarea
                            id="description_en"
                            value={data.description_en}
                            onChange={(e) => setData('description_en', e.target.value)}
                            placeholder={t('dashboard.categories.placeholders.description_en')}
                            rows={4}
                            className={errors.description_en ? 'border-destructive' : ''}
                          />
                          {errors.description_en && (
                            <p className="text-sm text-destructive">{errors.description_en}</p>
                          )}
                        </div>
                      </TabsContent>
                      
                      <TabsContent value="ar" className="space-y-4 mt-6">
                        <div className="space-y-2">
                          <Label htmlFor="name_ar">
                            {t('dashboard.categories.fields.name')} (العربية)
                          </Label>
                          <Input
                            id="name_ar"
                            value={data.name_ar}
                            onChange={(e) => setData('name_ar', e.target.value)}
                            placeholder={t('dashboard.categories.placeholders.name_ar')}
                            className={errors.name_ar ? 'border-destructive' : ''}
                            dir="rtl"
                          />
                          {errors.name_ar && (
                            <p className="text-sm text-destructive">{errors.name_ar}</p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="description_ar">
                            {t('dashboard.categories.fields.description')} (العربية)
                          </Label>
                          <Textarea
                            id="description_ar"
                            value={data.description_ar}
                            onChange={(e) => setData('description_ar', e.target.value)}
                            placeholder={t('dashboard.categories.placeholders.description_ar')}
                            rows={4}
                            className={errors.description_ar ? 'border-destructive' : ''}
                            dir="rtl"
                          />
                          {errors.description_ar && (
                            <p className="text-sm text-destructive">{errors.description_ar}</p>
                          )}
                        </div>
                      </TabsContent>
                    </Tabs>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 pt-4">
                    <Button type="submit" disabled={processing} className="sm:w-auto">
                      <Save className="mr-2 h-4 w-4" />
                      {processing ? t('dashboard.categories.edit.updating') : t('dashboard.categories.edit.update_category')}
                    </Button>
                    <Button type="button" variant="outline" asChild className="sm:w-auto">
                      <Link href={route('dashboard.categories.index', { locale })}>
                        {t('dashboard.categories.edit.cancel')}
                      </Link>
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar Info */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>{t('dashboard.categories.edit.category_info')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{t('dashboard.categories.edit.articles_count')}:</span>
                    <span className="font-medium">{category.articles_count || 0}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{t('dashboard.categories.edit.created')}:</span>
                    <span>{new Date(category.created_at).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{t('dashboard.categories.edit.updated')}:</span>
                    <span>{new Date(category.updated_at).toLocaleDateString()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {category.articles_count && category.articles_count > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">{t('dashboard.categories.edit.usage_warning')}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {t('dashboard.categories.edit.usage_warning_message', { count: category.articles_count })}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}