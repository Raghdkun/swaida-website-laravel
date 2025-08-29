import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { route } from 'ziggy-js';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  ArrowLeft, 
  Calendar, 
  Hash, 
  Search, 
  Edit, 
  Plus, 
  MoreHorizontal,
  Eye,
  Copy,
  Trash2
} from 'lucide-react';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { useLocalization } from '@/hooks/use-localization';
import { PageProps } from '@/types';

interface Translation {
  id: number;
  key: string;
  locale: string;
  value: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface TranslationGroup {
  id: number;
  name: string;
  description: string | null;
  is_active: boolean;
  translations_count: number;
  created_at: string;
  updated_at: string;
  translations: Translation[];
}

interface Props extends PageProps {
  translationGroup: TranslationGroup;
  availableLocales: string[];
}

export default function TranslationGroupShow({ translationGroup, availableLocales }: Props) {
  const { t, formatDate, locale } = useLocalization();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLocale, setSelectedLocale] = useState('all');

  const breadcrumbs: BreadcrumbItem[] = [
    {
      title: t('translations.title'),
      href: route('dashboard.translations.index', { locale }),
    },
    {
      title: translationGroup.name,
      href: route('dashboard.translation-groups.show', { locale, group: translationGroup.id }),
    },
  ];

  const filteredTranslations = translationGroup.translations.filter(translation => {
    const matchesSearch = translation.key.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         translation.value.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLocale = selectedLocale === 'all' || translation.locale === selectedLocale;
    return matchesSearch && matchesLocale;
  });

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const handleDelete = (translationId: number) => {
    if (confirm(t('dashboard.translations.delete_confirm', 'Are you sure you want to delete this translation?'))) {
      router.delete(route('dashboard.translations.destroy', { locale, translation: translationId }));
    }
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title={`${translationGroup.name} - ${t('admin.translation_groups.group_details', 'Group Details')}`} />
      
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="outline" size="sm" asChild>
              <Link href={route('dashboard.translation-groups.index', { locale })}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                {t('admin.translation_groups.back_to_list', 'Back to Groups')}
              </Link>
            </Button>
            <div>
              <div className="flex items-center space-x-3">
                <h1 className="text-3xl font-bold tracking-tight">
                  {translationGroup.name}
                </h1>
                <Badge variant={translationGroup.is_active ? 'default' : 'secondary'}>
                  {translationGroup.is_active 
                    ? t('admin.translation_groups.active', 'Active') 
                    : t('admin.translation_groups.inactive', 'Inactive')
                  }
                </Badge>
              </div>
              {translationGroup.description && (
                <p className="text-muted-foreground mt-1">
                  {translationGroup.description}
                </p>
              )}
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button variant="outline" asChild>
              <Link href={route('dashboard.translation-groups.edit', { locale, group: translationGroup.id })}>
                <Edit className="h-4 w-4 mr-2" />
                {t('admin.translation_groups.edit', 'Edit Group')}
              </Link>
            </Button>
            <Button asChild>
              <Link href={route('dashboard.translations.create', { locale, group: translationGroup.name })}>
                <Plus className="h-4 w-4 mr-2" />
                {t('dashboard.actions.add_translation', 'Add Translation')}
              </Link>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3">
            <Tabs defaultValue="translations" className="space-y-4">
              <TabsList>
                <TabsTrigger value="translations">
                  {t('admin.translation_groups.translations', 'Translations')} 
                  ({translationGroup.translations_count})
                </TabsTrigger>
                <TabsTrigger value="overview">
                  {t('admin.translation_groups.overview', 'Overview')}
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="translations" className="space-y-4">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>{t('admin.translation_groups.translations', 'Translations')}</CardTitle>
                      <div className="flex items-center space-x-2">
                        <div className="relative">
                          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                          <Input
                            placeholder={t('dashboard.form.search_placeholder', 'Search translations...')}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-8 w-64"
                          />
                        </div>
                        <select
                          value={selectedLocale}
                          onChange={(e) => setSelectedLocale(e.target.value)}
                          className="px-3 py-2 border border-input bg-background rounded-md text-sm"
                        >
                          <option value="all">{t('dashboard.form.all_locales', 'All Locales')}</option>
                          {availableLocales.map(locale => (
                            <option key={locale} value={locale}>{locale.toUpperCase()}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {filteredTranslations.length > 0 ? (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>{t('dashboard.form.key', 'Key')}</TableHead>
                            <TableHead>{t('dashboard.form.locale', 'Locale')}</TableHead>
                            <TableHead>{t('dashboard.form.value', 'Value')}</TableHead>
                            <TableHead>{t('dashboard.form.status', 'Status')}</TableHead>
                            <TableHead className="w-[100px]">{t('dashboard.actions.actions', 'Actions')}</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredTranslations.map((translation) => (
                            <TableRow key={translation.id}>
                              <TableCell className="font-mono text-sm">
                                <div className="flex items-center space-x-2">
                                  <span>{translation.key}</span>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => copyToClipboard(translation.key)}
                                    className="h-6 w-6 p-0"
                                  >
                                    <Copy className="h-3 w-3" />
                                  </Button>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline">{translation.locale.toUpperCase()}</Badge>
                              </TableCell>
                              <TableCell className="max-w-md">
                                <div className="flex items-center space-x-2">
                                  <span className="truncate">{translation.value}</span>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => copyToClipboard(translation.value)}
                                    className="h-6 w-6 p-0 flex-shrink-0"
                                  >
                                    <Copy className="h-3 w-3" />
                                  </Button>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge variant={translation.is_active ? 'default' : 'secondary'}>
                                  {translation.is_active 
                                    ? t('dashboard.status.active', 'Active') 
                                    : t('dashboard.status.inactive', 'Inactive')
                                  }
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" className="h-8 w-8 p-0">
                                      <MoreHorizontal className="h-4 w-4" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuItem asChild>
                                      <Link href={route('dashboard.translations.show', { locale, translation: translation.id })}>
                                        <Eye className="mr-2 h-4 w-4" />
                                        {t('dashboard.actions.view', 'View')}
                                      </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                      <Link href={route('dashboard.translations.edit', { locale, translation: translation.id })}>
                                        <Edit className="mr-2 h-4 w-4" />
                                        {t('dashboard.actions.edit', 'Edit')}
                                      </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem 
                                      onClick={() => handleDelete(translation.id)}
                                      className="text-destructive"
                                    >
                                      <Trash2 className="mr-2 h-4 w-4" />
                                      {t('dashboard.actions.delete', 'Delete')}
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    ) : (
                      <div className="text-center py-8">
                        <p className="text-muted-foreground">
                          {searchTerm || selectedLocale !== 'all'
                            ? t('dashboard.translations.no_results', 'No translations found matching your criteria')
                            : t('dashboard.translations.no_translations', 'No translations in this group yet')
                          }
                        </p>
                        {!searchTerm && selectedLocale === 'all' && (
                          <Button className="mt-4" asChild>
                            <Link href={route('dashboard.translations.create', { locale, group: translationGroup.name })}>
                              <Plus className="h-4 w-4 mr-2" />
                              {t('dashboard.actions.add_first', 'Add First Translation')}
                            </Link>
                          </Button>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="overview" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {availableLocales.map(locale => {
                    const localeTranslations = translationGroup.translations.filter(t => t.locale === locale);
                    const activeCount = localeTranslations.filter(t => t.is_active).length;
                    
                    return (
                      <Card key={locale}>
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-lg">{locale.toUpperCase()}</CardTitle>
                            <Badge variant="outline">
                              {localeTranslations.length} {t('dashboard.translations.translations', 'translations')}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span>{t('dashboard.status.active', 'Active')}:</span>
                              <span className="font-medium">{activeCount}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span>{t('dashboard.status.inactive', 'Inactive')}:</span>
                              <span className="font-medium">{localeTranslations.length - activeCount}</span>
                            </div>
                            <div className="w-full bg-secondary rounded-full h-2 mt-3">
                              <div 
                                className="bg-primary h-2 rounded-full" 
                                style={{ 
                                  width: localeTranslations.length > 0 
                                    ? `${(activeCount / localeTranslations.length) * 100}%` 
                                    : '0%' 
                                }}
                              ></div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </TabsContent>
            </Tabs>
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
                <CardTitle>{t('admin.translation_groups.quick_actions', 'Quick Actions')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" size="sm" className="w-full" asChild>
                  <Link href={route('dashboard.translations.create', { locale, group: translationGroup.name })}>
                    <Plus className="h-4 w-4 mr-2" />
                    {t('dashboard.actions.add_translation', 'Add Translation')}
                  </Link>
                </Button>
                
                <Button variant="outline" size="sm" className="w-full" asChild>
                  <Link href={route('dashboard.translation-groups.edit', { locale, group: translationGroup.id })}>
                    <Edit className="h-4 w-4 mr-2" />
                    {t('admin.translation_groups.edit_group', 'Edit Group')}
                  </Link>
                </Button>
                
                <Button variant="outline" size="sm" className="w-full" asChild>
                  <Link href={route('dashboard.translations.index', { locale, group: translationGroup.name })}>
                    {t('dashboard.actions.manage_translations', 'Manage Translations')}
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}