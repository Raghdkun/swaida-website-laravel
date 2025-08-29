import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { route } from 'ziggy-js';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { ArrowLeft } from 'lucide-react';
import { useLocalization } from '@/hooks/use-localization';
import { PageProps } from '@/types';
import AppLayout from '@/layouts/app-layout';

interface Translation {
  id: number;
  key: string;
  group: string;
  locale: string;
  value: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface TranslationEditProps extends PageProps {
  translation: Translation;
  groups: Array<{
    id: number;
    name: string;
    description?: string;
  }>;
  locales: string[];
}

export default function TranslationEdit({ translation, groups, locales }: TranslationEditProps) {
  const { t, availableLocales, locale } = useLocalization();
  
  const { data, setData, put, processing, errors } = useForm({
    key: translation.key,
    group: translation.group?.name || translation.group,
    locale: translation.locale,
    value: translation.value,
    is_active: translation.is_active,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    put(route('dashboard.translations.update', { locale, translation: translation.id }));
  };

  return (
    <AppLayout>
      <Head title={t('dashboard.translations.edit_title', 'Edit Translation')} />
      
      <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="sm" asChild>
            <Link href={route('dashboard.translations.index', { locale })}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t('dashboard.actions.back_to_list', 'Back to Translations')}
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {t('dashboard.translations.edit_title', 'Edit Translation')}
            </h1>
            <p className="text-muted-foreground">
              {t('dashboard.translations.edit_description', 'Update the translation details')}
            </p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard.translations.translation_details', 'Translation Details')}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="key">
                    {t('dashboard.form.key', 'Key')} <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="key"
                    value={data.key}
                    onChange={(e) => setData('key', e.target.value)}
                    placeholder={t('dashboard.form.key_placeholder', 'e.g., welcome.message')}
                    className={errors.key ? 'border-destructive' : ''}
                  />
                  {errors.key && (
                    <p className="text-sm text-destructive">{errors.key}</p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    {t('dashboard.form.key_help', 'Use dot notation for nested keys (e.g., auth.login.title)')}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="group">
                    {t('dashboard.form.group', 'Group')} <span className="text-destructive">*</span>
                  </Label>
                  <Select value={data.group} onValueChange={(value) => setData('group', value)}>
                    <SelectTrigger className={errors.group ? 'border-destructive' : ''}>
                      <SelectValue placeholder={t('dashboard.form.select_group', 'Select a group')} />
                    </SelectTrigger>
                    <SelectContent>
                      {groups.map((group) => (
                        <SelectItem key={group.id} value={group.name}>
                          {group.name}
                          {group.description && (
                            <span className="text-muted-foreground ml-2">- {group.description}</span>
                          )}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.group && (
                    <p className="text-sm text-destructive">{errors.group}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="locale">
                    {t('dashboard.form.locale', 'Locale')} <span className="text-destructive">*</span>
                  </Label>
                  <Select value={data.locale} onValueChange={(value) => setData('locale', value)}>
                    <SelectTrigger className={errors.locale ? 'border-destructive' : ''}>
                      <SelectValue placeholder={t('dashboard.form.select_locale', 'Select a locale')} />
                    </SelectTrigger>
                    <SelectContent>
                      {locales.map((locale) => {
                        const localeData = availableLocales.find(l => l.code === locale);
                        return (
                          <SelectItem key={locale} value={locale}>
                            <div className="flex items-center space-x-2">
                              {localeData?.flag && <span>{localeData.flag}</span>}
                              <span>{localeData?.name || locale}</span>
                              <span className="text-muted-foreground">({locale})</span>
                            </div>
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                  {errors.locale && (
                    <p className="text-sm text-destructive">{errors.locale}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="is_active" className="flex items-center space-x-2">
                    <span>{t('dashboard.form.status', 'Status')}</span>
                  </Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="is_active"
                      checked={data.is_active}
                      onCheckedChange={(checked) => setData('is_active', checked)}
                    />
                    <Label htmlFor="is_active" className="text-sm">
                      {data.is_active 
                        ? t('dashboard.status.active', 'Active') 
                        : t('dashboard.status.inactive', 'Inactive')
                      }
                    </Label>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="value">
                  {t('dashboard.form.value', 'Value')} <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="value"
                  value={data.value}
                  onChange={(e) => setData('value', e.target.value)}
                  placeholder={t('dashboard.form.value_placeholder', 'Enter the translation text...')}
                  rows={4}
                  className={errors.value ? 'border-destructive' : ''}
                />
                {errors.value && (
                  <p className="text-sm text-destructive">{errors.value}</p>
                )}
                <p className="text-xs text-muted-foreground">
                  {t('dashboard.form.value_help', 'You can use placeholders like :name or {name} for dynamic content')}
                </p>
              </div>

              <div className="flex items-center justify-end space-x-4">
                <Button type="button" variant="outline" asChild>
                  <Link href={route('dashboard.translations.index', { locale })}>
                    {t('dashboard.actions.cancel', 'Cancel')}
                  </Link>
                </Button>
                <Button type="submit" disabled={processing}>
                  {processing 
                    ? t('dashboard.actions.updating', 'Updating...') 
                    : t('dashboard.actions.update', 'Update Translation')
                  }
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard.translations.metadata', 'Metadata')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <Label className="text-muted-foreground">{t('dashboard.translations.created_at', 'Created At')}</Label>
                <p>{new Date(translation.created_at).toLocaleString()}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">{t('dashboard.translations.updated_at', 'Updated At')}</Label>
                <p>{new Date(translation.updated_at).toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}