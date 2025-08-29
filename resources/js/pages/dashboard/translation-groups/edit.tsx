import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { route } from 'ziggy-js';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Calendar, Hash } from 'lucide-react';
import { useLocalization } from '@/hooks/use-localization';
import { PageProps } from '@/types';
import AppLayout from '@/layouts/app-layout';

interface TranslationGroup {
  id: number;
  name: string;
  description: string | null;
  is_active: boolean;
  translations_count: number;
  created_at: string;
  updated_at: string;
}

interface Props extends PageProps {
  translationGroup: TranslationGroup;
}

export default function TranslationGroupEdit({ translationGroup }: Props) {
  const { t, formatDate, locale } = useLocalization();
  
  const { data, setData, put, processing, errors } = useForm({
    name: translationGroup.name,
    description: translationGroup.description || '',
    is_active: translationGroup.is_active,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    put(route('dashboard.translation-groups.update', { locale, group: translationGroup.id }));
  };

  return (
    <AppLayout>
      <Head title={t('admin.translation_groups.edit_title', 'Edit Translation Group')} />
      
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="sm" asChild>
            <Link href={route('dashboard.translation-groups.index', { locale })}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t('admin.translation_groups.back_to_list', 'Back to Groups')}
            </Link>
          </Button>
          <div className="flex-1">
            <div className="flex items-center space-x-3">
              <h1 className="text-3xl font-bold tracking-tight">
                {t('admin.translation_groups.edit_title', 'Edit Translation Group')}
              </h1>
              <Badge variant={translationGroup.is_active ? 'default' : 'secondary'}>
                {translationGroup.is_active 
                  ? t('admin.translation_groups.active', 'Active') 
                  : t('admin.translation_groups.inactive', 'Inactive')
                }
              </Badge>
            </div>
            <p className="text-muted-foreground">
              {t('admin.translation_groups.edit_description', 'Modify the group settings and organization')}
            </p>
          </div>
          <Button variant="outline" asChild>
            <Link href={route('dashboard.translation-groups.show', { locale, group: translationGroup.id })}>
              {t('admin.translation_groups.view_details', 'View Details')}
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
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
                        ? t('admin.translation_groups.updating', 'Updating...') 
                        : t('admin.translation_groups.update', 'Update Group')
                      }
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>{t('admin.translation_groups.group_info', 'Group Information')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-3">
                  <Hash className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">{t('admin.translation_groups.id', 'ID')}</p>
                    <p className="text-sm text-muted-foreground">#{translationGroup.id}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">{t('admin.translation_groups.created_at', 'Created')}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(translationGroup.created_at)}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">{t('admin.translation_groups.updated_at', 'Last Updated')}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(translationGroup.updated_at)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t('admin.translation_groups.statistics', 'Statistics')}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary">
                    {translationGroup.translations_count}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {t('admin.translation_groups.translations_count', 'Translations')}
                  </p>
                </div>
                
                <div className="mt-4">
                  <Button variant="outline" size="sm" className="w-full" asChild>
                    <Link href={route('dashboard.translations.index', { locale, group: translationGroup.name })}>
                      {t('admin.translation_groups.view_translations', 'View Translations')}
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-destructive">
                  {t('admin.translation_groups.danger_zone', 'Danger Zone')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  {t('admin.translation_groups.delete_warning', 'Deleting this group will also delete all associated translations. This action cannot be undone.')}
                </p>
                <Button 
                  variant="destructive" 
                  size="sm" 
                  className="w-full"
                  onClick={() => {
                    if (confirm(t('admin.translation_groups.delete_confirm', 'Are you sure you want to delete this group and all its translations?'))) {
                      // Handle delete
                    }
                  }}
                >
                  {t('admin.translation_groups.delete_group', 'Delete Group')}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}