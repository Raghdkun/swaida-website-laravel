import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save, FolderPlus, Languages } from 'lucide-react';
import { FormEventHandler } from 'react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { useLocalization } from '@/hooks/use-localization';
import { route } from 'ziggy-js';

interface CategoryFormData {
  name_en: string;
  name_ar: string;
  description_en: string;
  description_ar: string;
}



export default function CategoriesCreate() {
  const { t, locale } = useLocalization();
  const { data, setData, post, processing, errors } = useForm<CategoryFormData>({
    name_en: '',
    name_ar: '',
    description_en: '',
    description_ar: '',
  });

  const breadcrumbs: BreadcrumbItem[] = [
    {
      title: t('dashboard.categories.index.title'),
      href: route('dashboard.categories.index', { locale }),
    },
    {
      title: t('dashboard.categories.create.title'),
      href: route('dashboard.categories.create', { locale }),
    },
  ];

  const submit: FormEventHandler = (e) => {
    e.preventDefault();
    post(route('dashboard.categories.store', { locale }));
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title={t('dashboard.categories.create.page_title')} />
      
      <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" asChild>
            <Link href={route('dashboard.categories.index', { locale })}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t('dashboard.categories.create.back_to_categories')}
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{t('dashboard.categories.create.title')}</h1>
            <p className="text-muted-foreground">
              {t('dashboard.categories.create.description')}
            </p>
          </div>
        </div>

        <div className="max-w-2xl">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FolderPlus className="h-5 w-5" />
                {t('dashboard.categories.create.category_details')}
              </CardTitle>
              <CardDescription>
                {t('dashboard.categories.create.category_details_description')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={submit} className="space-y-6">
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
                      <p className="text-sm text-muted-foreground">
                        {t('dashboard.categories.create.name_help')}
                      </p>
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
                      <p className="text-sm text-muted-foreground">
                        {t('dashboard.categories.create.description_help')}
                      </p>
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
                      <p className="text-sm text-muted-foreground">
                        {t('dashboard.categories.create.name_help')}
                      </p>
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
                      <p className="text-sm text-muted-foreground">
                        {t('dashboard.categories.create.description_help')}
                      </p>
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="flex flex-col sm:flex-row gap-3 pt-4">
                  <Button type="submit" disabled={processing} className="sm:w-auto">
                    <Save className="mr-2 h-4 w-4" />
                    {processing ? t('dashboard.categories.create.creating') : t('dashboard.categories.create.create_category')}
                  </Button>
                  <Button type="button" variant="outline" asChild className="sm:w-auto">
                    <Link href={route('dashboard.categories.index', { locale })}>
                      {t('dashboard.categories.create.cancel')}
                    </Link>
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}