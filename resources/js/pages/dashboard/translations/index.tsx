import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { route } from 'ziggy-js';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { MoreHorizontal, Plus, Search, Upload, Download, Trash2, RefreshCw } from 'lucide-react';
import { useLocalization } from '@/hooks/use-localization';
import { PageProps } from '@/types';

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

interface TranslationsIndexProps extends PageProps {
  translations: {
    data: Translation[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
  filters: {
    search?: string;
    group?: string;
    locale?: string;
    status?: string;
  };
  groups: Array<{
    id: number;
    name: string;
    description?: string;
  }>;
  locales: string[];
}

export default function TranslationsIndex({ translations, filters, groups, locales }: TranslationsIndexProps) {
  const { t, availableLocales, locale } = useLocalization();
  const [selectedTranslations, setSelectedTranslations] = useState<number[]>([]);
  const [searchTerm, setSearchTerm] = useState(filters.search || '');
  const [selectedGroup, setSelectedGroup] = useState(filters.group || 'all');
  const [selectedLocale, setSelectedLocale] = useState(filters.locale || 'all');
  const [selectedStatus, setSelectedStatus] = useState(filters.status || 'all');

  const handleSearch = () => {
    router.get(route('dashboard.translations.index', { locale }), {
      search: searchTerm,
      group: selectedGroup === 'all' ? '' : selectedGroup,
      locale: selectedLocale === 'all' ? '' : selectedLocale,
      status: selectedStatus === 'all' ? '' : selectedStatus,
    }, {
      preserveState: true,
      preserveScroll: true,
    });
  };

  const handleBulkAction = (action: string) => {
    if (action === 'delete' && selectedTranslations.length > 0) {
      if (confirm(t('dashboard.translations.bulk_delete_confirm', { count: selectedTranslations.length }))) {
        router.post(route('dashboard.translations.bulk-delete', { locale }), {
          ids: selectedTranslations,
        }, {
          onSuccess: () => setSelectedTranslations([]),
        });
      }
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedTranslations(translations.data.map(t => t.id));
    } else {
      setSelectedTranslations([]);
    }
  };

  const handleSelectTranslation = (id: number, checked: boolean) => {
    if (checked) {
      setSelectedTranslations(prev => [...prev, id]);
    } else {
      setSelectedTranslations(prev => prev.filter(tid => tid !== id));
    }
  };

  const clearCache = () => {
    router.post(route('dashboard.translations.clear-cache', { locale }), {}, {
      onSuccess: () => {
        // Show success message
      },
    });
  };

  const breadcrumbs: BreadcrumbItem[] = [
    { title: t('dashboard.nav.dashboard'), href: route('dashboard.index', { locale }) },
    {
      title: t('dashboard.nav.translations'),
      href: ''
    },
  ];

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title={t('dashboard.translations.title')} />
      
      <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{t('dashboard.translations.title')}</h1>
            <p className="text-muted-foreground">
              {t('dashboard.translations.description')}
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" onClick={clearCache}>
              <RefreshCw className="h-4 w-4 mr-2" />
              {t('dashboard.actions.clear_cache')}
            </Button>
            <Button asChild>
              <Link href={route('dashboard.translations.create', { locale })}>
                <Plus className="h-4 w-4 mr-2" />
                {t('dashboard.actions.add_new')}
              </Link>
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard.form.filters')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={t('dashboard.translations.search_placeholder')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
              
              <Select value={selectedGroup} onValueChange={setSelectedGroup}>
                <SelectTrigger>
                  <SelectValue placeholder={t('dashboard.translations.select_group')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('dashboard.translations.all_groups')}</SelectItem>
                  {groups.map((group) => (
                    <SelectItem key={group.id} value={group.name}>
                      {group.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedLocale} onValueChange={setSelectedLocale}>
                <SelectTrigger>
                  <SelectValue placeholder={t('dashboard.translations.select_locale')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('dashboard.translations.all_locales')}</SelectItem>
                  {locales.map((locale) => (
                    <SelectItem key={locale} value={locale}>
                      {availableLocales.find(l => l.code === locale)?.name || locale}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger>
                  <SelectValue placeholder={t('dashboard.translations.select_status')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('dashboard.translations.all_statuses')}</SelectItem>
                  <SelectItem value="active">{t('dashboard.status.active')}</SelectItem>
                  <SelectItem value="inactive">{t('dashboard.status.inactive')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex justify-between items-center mt-4">
              <Button onClick={handleSearch}>
                <Search className="h-4 w-4 mr-2" />
                {t('dashboard.translations.search')}
              </Button>
              
              {selectedTranslations.length > 0 && (
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-muted-foreground">
                    {t('dashboard.translations.selected_count', { count: selectedTranslations.length })}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleBulkAction('delete')}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    {t('dashboard.translations.delete_selected')}
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox
                      checked={selectedTranslations.length === translations.data.length && translations.data.length > 0}
                      onCheckedChange={handleSelectAll}
                    />
                  </TableHead>
                  <TableHead>{t('dashboard.translations.key')}</TableHead>
                  <TableHead>{t('dashboard.translations.group')}</TableHead>
                  <TableHead>{t('dashboard.translations.locale')}</TableHead>
                  <TableHead>{t('dashboard.translations.value')}</TableHead>
                  <TableHead>{t('dashboard.form.status')}</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {translations.data.map((translation) => (
                  <TableRow key={translation.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedTranslations.includes(translation.id)}
                        onCheckedChange={(checked) => handleSelectTranslation(translation.id, checked as boolean)}
                      />
                    </TableCell>
                    <TableCell className="font-mono text-sm">{translation.key}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{translation.group?.name || translation.group}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{translation.locale}</Badge>
                    </TableCell>
                    <TableCell className="max-w-xs truncate">{translation.value}</TableCell>
                    <TableCell>
                      <Badge variant={translation.is_active ? 'default' : 'secondary'}>
                        {translation.is_active ? t('dashboard.status.active') : t('dashboard.status.inactive')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link href={route('dashboard.translations.show', { locale, translation: translation.id })}>
                              {t('dashboard.actions.view')}
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href={route('dashboard.translations.edit', { locale, translation: translation.id })}>
                              {t('dashboard.actions.edit')}
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              if (confirm(t('dashboard.translations.delete_confirm'))) {
                                router.delete(route('dashboard.translations.destroy', { locale, translation: translation.id }));
                              }
                            }}
                            className="text-destructive"
                          >
                            {t('dashboard.actions.delete')}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {translations.last_page > 1 && (
          <div className="flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              {t('dashboard.translations.showing_results', {
                from: (translations.current_page - 1) * translations.per_page + 1,
                to: Math.min(translations.current_page * translations.per_page, translations.total),
                total: translations.total,
              })}
            </div>
            <div className="flex items-center space-x-2">
              {translations.current_page > 1 && (
                <Button
                  variant="outline"
                  onClick={() => router.get(route('dashboard.translations.index', { locale }), {
                    ...filters,
                    page: translations.current_page - 1,
                  })}
                >
                  {t('dashboard.pagination.previous')}
                </Button>
              )}
              {translations.current_page < translations.last_page && (
                <Button
                  variant="outline"
                  onClick={() => router.get(route('dashboard.translations.index', { locale }), {
                    ...filters,
                    page: translations.current_page + 1,
                  })}
                >
                  {t('dashboard.pagination.next')}
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}