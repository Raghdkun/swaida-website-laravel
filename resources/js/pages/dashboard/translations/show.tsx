import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Edit, Copy } from 'lucide-react';
import { useLocalization } from '@/hooks/use-localization';
import { PageProps } from '@/types';
import { route } from 'ziggy-js';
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
  group_data?: {
    id: number;
    name: string;
    description?: string;
  };
}

interface RelatedTranslation {
  id: number;
  locale: string;
  value: string;
  is_active: boolean;
}

interface TranslationShowProps extends PageProps {
  translation: Translation;
  relatedTranslations: RelatedTranslation[];
}

export default function TranslationShow({ translation, relatedTranslations }: TranslationShowProps) {
  const { t, availableLocales, locale } = useLocalization();

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // You could add a toast notification here
  };

  const getLocaleData = (locale: string) => {
    return availableLocales.find(l => l.code === locale);
  };

  return (
    <AppLayout>
      <Head title={t('dashboard.translations.view_title', 'View Translation')} />
      
      <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="outline" size="sm" asChild>
              <Link href={route('dashboard.translations.index', { locale })}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                {t('dashboard.actions.back_to_list', 'Back to Translations')}
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                {t('dashboard.translations.view_title', 'View Translation')}
              </h1>
              <p className="text-muted-foreground font-mono text-sm">
                {translation.key}
              </p>
            </div>
          </div>
          <Button asChild>
            <Link href={route('dashboard.translations.edit', { locale, translation: translation.id })}>
              <Edit className="h-4 w-4 mr-2" />
              {t('dashboard.actions.edit', 'Edit')}
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>{t('dashboard.translations.translation_details', 'Translation Details')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground">{t('dashboard.form.key', 'Key')}</Label>
                    <div className="flex items-center space-x-2 mt-1">
                      <code className="bg-muted px-2 py-1 rounded text-sm font-mono flex-1">
                        {translation.key}
                      </code>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard(translation.key)}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  
                  <div>
                    <Label className="text-muted-foreground">{t('dashboard.form.group', 'Group')}</Label>
                    <div className="mt-1">
                      <Badge variant="outline">{translation.group?.name || translation.group}</Badge>
                    </div>
                  </div>
                  
                  <div>
                    <Label className="text-muted-foreground">{t('dashboard.form.locale', 'Locale')}</Label>
                    <div className="flex items-center space-x-2 mt-1">
                      {getLocaleData(translation.locale)?.flag && (
                        <span>{getLocaleData(translation.locale)?.flag}</span>
                      )}
                      <Badge variant="secondary">{translation.locale}</Badge>
                      <span className="text-sm text-muted-foreground">
                        {getLocaleData(translation.locale)?.name}
                      </span>
                    </div>
                  </div>
                  
                  <div>
                    <Label className="text-muted-foreground">{t('dashboard.form.status', 'Status')}</Label>
                    <div className="mt-1">
                      <Badge variant={translation.is_active ? 'default' : 'secondary'}>
                        {translation.is_active 
                          ? t('dashboard.status.active', 'Active') 
                          : t('dashboard.status.inactive', 'Inactive')
                        }
                      </Badge>
                    </div>
                  </div>
                </div>
                
                <div>
                  <Label className="text-muted-foreground">{t('dashboard.form.value', 'Value')}</Label>
                  <div className="flex items-start space-x-2 mt-1">
                    <div className="bg-muted p-3 rounded flex-1">
                      <p className="whitespace-pre-wrap">{translation.value}</p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard(translation.value)}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {relatedTranslations.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>
                    {t('dashboard.translations.related_translations', 'Related Translations')}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    {t('dashboard.translations.related_translations_description', 'Other translations with the same key in different locales')}
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {relatedTranslations.map((related) => {
                      const localeData = getLocaleData(related.locale);
                      return (
                        <div key={related.id} className="border rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center space-x-2">
                              {localeData?.flag && <span>{localeData.flag}</span>}
                              <Badge variant="secondary">{related.locale}</Badge>
                              <span className="text-sm text-muted-foreground">
                                {localeData?.name}
                              </span>
                              <Badge variant={related.is_active ? 'default' : 'secondary'} className="ml-2">
                                {related.is_active 
                                  ? t('dashboard.status.active', 'Active') 
                                  : t('dashboard.status.inactive', 'Inactive')
                                }
                              </Badge>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => copyToClipboard(related.value)}
                              >
                                <Copy className="h-4 w-4" />
                              </Button>
                              <Button variant="outline" size="sm" asChild>
                                <Link href={route('dashboard.translations.edit', { locale, translation: related.id })}>
                                  <Edit className="h-4 w-4" />
                                </Link>
                              </Button>
                            </div>
                          </div>
                          <p className="text-sm whitespace-pre-wrap">{related.value}</p>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>{t('dashboard.translations.metadata', 'Metadata')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-muted-foreground">{t('dashboard.translations.id', 'ID')}</Label>
                  <p className="text-sm font-mono">{translation.id}</p>
                </div>
                
                <div>
                  <Label className="text-muted-foreground">{t('dashboard.translations.created_at', 'Created At')}</Label>
                  <p className="text-sm">{new Date(translation.created_at).toLocaleString()}</p>
                </div>
                
                <div>
                  <Label className="text-muted-foreground">{t('dashboard.translations.updated_at', 'Updated At')}</Label>
                  <p className="text-sm">{new Date(translation.updated_at).toLocaleString()}</p>
                </div>
              </CardContent>
            </Card>

            {translation.group_data && (
              <Card>
                <CardHeader>
                  <CardTitle>{t('dashboard.translations.group_info', 'Group Information')}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label className="text-muted-foreground">{t('dashboard.translations.group_name', 'Group Name')}</Label>
                    <p className="text-sm">{translation.group_data.name}</p>
                  </div>
                  
                  {translation.group_data.description && (
                    <div>
                      <Label className="text-muted-foreground">{t('dashboard.translations.group_description', 'Description')}</Label>
                      <p className="text-sm">{translation.group_data.description}</p>
                    </div>
                  )}
                  
                  <Button variant="outline" size="sm" asChild>
                    <Link href={route('dashboard.translation-groups.show', { locale, translationGroup: translation.group_data.id })}>
                      {t('dashboard.actions.view_group', 'View Group')}
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}