import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { route } from 'ziggy-js';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { ArrowLeft } from 'lucide-react';
import { useLocalization } from '@/hooks/use-localization';
import { PageProps } from '@/types';
import AppLayout from '@/layouts/app-layout';

export default function TranslationGroupCreate({}: PageProps) {
  const { t, locale } = useLocalization();
  
  const { data, setData, post, processing, errors } = useForm({
    name: '',
    description: '',
    is_active: true,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    post(route('dashboard.translation-groups.store', { locale }));
  };

  return (
    <AppLayout>
      <Head title={t('admin.translation_groups.create_title', 'Create Translation Group')} />
      
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="sm" asChild>
            <Link href={route('dashboard.translation-groups.index', { locale })}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t('admin.translation_groups.back_to_list', 'Back to Groups')}
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {t('admin.translation_groups.create_title', 'Create Translation Group')}
            </h1>
            <p className="text-muted-foreground">
              {t('admin.translation_groups.create_description', 'Create a new group to organize your translations')}
            </p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t('admin.translation_groups.group_details', 'Group Details')}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">
                    {t('admin.translation_groups.name', 'Name')} <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="name"
                    value={data.name}
                    onChange={(e) => setData('name', e.target.value)}
                    placeholder={t('admin.translation_groups.name_placeholder', 'e.g., auth, navigation, common')}
                    className={errors.name ? 'border-destructive' : ''}
                  />
                  {errors.name && (
                    <p className="text-sm text-destructive">{errors.name}</p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    {t('admin.translation_groups.name_help', 'Use lowercase letters, numbers, and underscores only')}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="is_active" className="flex items-center space-x-2">
                    <span>{t('admin.translation_groups.status', 'Status')}</span>
                  </Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="is_active"
                      checked={data.is_active}
                      onCheckedChange={(checked) => setData('is_active', checked)}
                    />
                    <Label htmlFor="is_active" className="text-sm">
                      {data.is_active 
                        ? t('admin.translation_groups.active', 'Active') 
                        : t('admin.translation_groups.inactive', 'Inactive')
                      }
                    </Label>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {t('admin.translation_groups.status_help', 'Inactive groups will not be loaded in the application')}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">
                  {t('admin.translation_groups.description', 'Description')}
                </Label>
                <Textarea
                  id="description"
                  value={data.description}
                  onChange={(e) => setData('description', e.target.value)}
                  placeholder={t('admin.translation_groups.description_placeholder', 'Describe what this group contains...')}
                  rows={3}
                  className={errors.description ? 'border-destructive' : ''}
                />
                {errors.description && (
                  <p className="text-sm text-destructive">{errors.description}</p>
                )}
                <p className="text-xs text-muted-foreground">
                  {t('admin.translation_groups.description_help', 'Optional description to help identify the purpose of this group')}
                </p>
              </div>

              <div className="flex items-center justify-end space-x-4">
                <Button type="button" variant="outline" asChild>
                  <Link href={route('dashboard.translation-groups.index', { locale })}>
                    {t('admin.translation_groups.cancel', 'Cancel')}
                  </Link>
                </Button>
                <Button type="submit" disabled={processing}>
                  {processing 
                    ? t('admin.translation_groups.creating', 'Creating...') 
                    : t('admin.translation_groups.create', 'Create Group')
                  }
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('admin.translation_groups.examples', 'Examples')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="border rounded-lg p-4">
                  <h4 className="font-medium mb-2">{t('dashboard.examples.example_auth_title', 'auth')}</h4>
                  <p className="text-sm text-muted-foreground">
                    {t('dashboard.examples.example_auth', 'Authentication related translations like login, register, password reset')}
                  </p>
                </div>
                
                <div className="border rounded-lg p-4">
                  <h4 className="font-medium mb-2">{t('dashboard.examples.example_navigation_title', 'navigation')}</h4>
                  <p className="text-sm text-muted-foreground">
                    {t('dashboard.examples.example_navigation', 'Menu items, breadcrumbs, and navigation elements')}
                  </p>
                </div>
                
                <div className="border rounded-lg p-4">
                  <h4 className="font-medium mb-2">{t('dashboard.examples.example_validation_title', 'validation')}</h4>
                  <p className="text-sm text-muted-foreground">
                    {t('dashboard.examples.example_validation', 'Form validation messages and error texts')}
                  </p>
                </div>
                
                <div className="border rounded-lg p-4">
                  <h4 className="font-medium mb-2">{t('dashboard.examples.example_common_title', 'common')}</h4>
                  <p className="text-sm text-muted-foreground">
                    {t('dashboard.examples.example_common', 'Frequently used words like save, cancel, delete, edit')}
                  </p>
                </div>
                
                <div className="border rounded-lg p-4">
                  <h4 className="font-medium mb-2">{t('dashboard.examples.example_emails_title', 'emails')}</h4>
                  <p className="text-sm text-muted-foreground">
                    {t('dashboard.examples.example_emails', 'Email templates and notification messages')}
                  </p>
                </div>
                
                <div className="border rounded-lg p-4">
                  <h4 className="font-medium mb-2">{t('dashboard.examples.example_admin_title', 'admin')}</h4>
                  <p className="text-sm text-muted-foreground">
                    {t('dashboard.examples.example_admin', 'Admin panel specific translations and interface text')}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}