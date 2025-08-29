import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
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
import { MoreHorizontal, Plus, Search, Trash2, Power, PowerOff } from 'lucide-react';
import { useLocalization } from '@/hooks/use-localization';
import { PageProps } from '@/types';
import AppLayout from '@/layouts/app-layout';

interface TranslationGroup {
  id: number;
  name: string;
  description?: string;
  is_active: boolean;
  translations_count: number;
  created_at: string;
  updated_at: string;
}

interface TranslationGroupsIndexProps extends PageProps {
  groups: {
    data: TranslationGroup[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
  filters: {
    search?: string;
    status?: string;
  };
}

export default function TranslationGroupsIndex({ groups, filters }: TranslationGroupsIndexProps) {
  const { t, locale } = useLocalization();
  const [selectedGroups, setSelectedGroups] = useState<number[]>([]);
  const [searchTerm, setSearchTerm] = useState(filters.search || '');
  const [selectedStatus, setSelectedStatus] = useState(filters.status || '');

  const handleSearch = () => {
    router.get(route('dashboard.translation-groups.index', { locale }), {
      search: searchTerm,
      status: selectedStatus,
    }, {
      preserveState: true,
      preserveScroll: true,
    });
  };

  const handleBulkAction = (action: string) => {
    if (selectedGroups.length === 0) return;

    router.post(route('dashboard.translation-groups.bulk', { locale }), {
      action,
      ids: selectedGroups,
    }, {
      onSuccess: () => {
        setSelectedGroups([]);
      },
    });
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedGroups(groups.data.map(g => g.id));
    } else {
      setSelectedGroups([]);
    }
  };

  const handleSelectGroup = (id: number, checked: boolean) => {
    if (checked) {
      setSelectedGroups(prev => [...prev, id]);
    } else {
      setSelectedGroups(prev => prev.filter(gid => gid !== id));
    }
  };

  const toggleGroupStatus = (groupId: number) => {
    router.patch(route('dashboard.translation-groups.toggle-status', { locale, group: groupId }), {}, {
      preserveState: true,
    });
  };

  return (
    <AppLayout>
      <Head title={t('admin.translation_groups.title', 'Translation Groups')} />
      
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {t('admin.translation_groups.title', 'Translation Groups')}
            </h1>
            <p className="text-muted-foreground">
              {t('admin.translation_groups.description', 'Organize your translations into logical groups')}
            </p>
          </div>
          <Button asChild>
            <Link href={route('dashboard.translation-groups.create', { locale })}>
              <Plus className="h-4 w-4 mr-2" />
              {t('admin.translation_groups.add_new', 'Add Group')}
            </Link>
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t('admin.translation_groups.filters', 'Filters')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={t('admin.translation_groups.search_placeholder', 'Search groups...')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>

              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger>
                  <SelectValue placeholder={t('admin.translation_groups.select_status', 'Select Status')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">{t('admin.translation_groups.all_statuses', 'All Statuses')}</SelectItem>
                  <SelectItem value="active">{t('admin.translation_groups.active', 'Active')}</SelectItem>
                  <SelectItem value="inactive">{t('admin.translation_groups.inactive', 'Inactive')}</SelectItem>
                </SelectContent>
              </Select>

              <Button onClick={handleSearch}>
                <Search className="h-4 w-4 mr-2" />
                {t('admin.translation_groups.search', 'Search')}
              </Button>
            </div>
            
            {selectedGroups.length > 0 && (
              <div className="flex items-center justify-between mt-4">
                <span className="text-sm text-muted-foreground">
                  {t('admin.translation_groups.selected_count', '{count} selected', { count: selectedGroups.length })}
                </span>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleBulkAction('activate')}
                  >
                    <Power className="h-4 w-4 mr-2" />
                    {t('admin.translation_groups.activate_selected', 'Activate')}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleBulkAction('deactivate')}
                  >
                    <PowerOff className="h-4 w-4 mr-2" />
                    {t('admin.translation_groups.deactivate_selected', 'Deactivate')}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleBulkAction('delete')}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    {t('admin.translation_groups.delete_selected', 'Delete')}
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox
                      checked={selectedGroups.length === groups.data.length && groups.data.length > 0}
                      onCheckedChange={handleSelectAll}
                    />
                  </TableHead>
                  <TableHead>{t('admin.translation_groups.name', 'Name')}</TableHead>
                  <TableHead>{t('admin.translation_groups.description', 'Description')}</TableHead>
                  <TableHead>{t('admin.translation_groups.translations_count', 'Translations')}</TableHead>
                  <TableHead>{t('admin.translation_groups.status', 'Status')}</TableHead>
                  <TableHead>{t('admin.translation_groups.created_at', 'Created')}</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {groups.data.map((group) => (
                  <TableRow key={group.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedGroups.includes(group.id)}
                        onCheckedChange={(checked) => handleSelectGroup(group.id, checked as boolean)}
                      />
                    </TableCell>
                    <TableCell className="font-medium">{group.name}</TableCell>
                    <TableCell className="max-w-xs truncate">
                      {group.description || (
                        <span className="text-muted-foreground italic">
                          {t('admin.translation_groups.no_description', 'No description')}
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {group.translations_count} {t('admin.translation_groups.translations', 'translations')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Badge variant={group.is_active ? 'default' : 'secondary'}>
                          {group.is_active 
                            ? t('admin.translation_groups.active', 'Active') 
                            : t('admin.translation_groups.inactive', 'Inactive')
                          }
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleGroupStatus(group.id)}
                        >
                          {group.is_active ? (
                            <PowerOff className="h-4 w-4" />
                          ) : (
                            <Power className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(group.created_at).toLocaleDateString()}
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
                            <Link href={route('dashboard.translation-groups.show', { locale, group: group.id })}>
                              {t('admin.translation_groups.view', 'View')}
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href={route('dashboard.translation-groups.edit', { locale, group: group.id })}>
                              {t('admin.translation_groups.edit', 'Edit')}
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => toggleGroupStatus(group.id)}
                          >
                            {group.is_active 
                              ? t('admin.translation_groups.deactivate', 'Deactivate')
                              : t('admin.translation_groups.activate', 'Activate')
                            }
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              if (confirm(t('admin.translation_groups.delete_confirm', 'Are you sure you want to delete this group? This will also delete all associated translations.'))) {
                                router.delete(route('dashboard.translation-groups.destroy', { locale, group: group.id }));
                              }
                            }}
                            className="text-destructive"
                          >
                            {t('admin.translation_groups.delete', 'Delete')}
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

        {groups.last_page > 1 && (
          <div className="flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              {t('admin.translation_groups.showing_results', 'Showing {from} to {to} of {total} results', {
                from: (groups.current_page - 1) * groups.per_page + 1,
                to: Math.min(groups.current_page * groups.per_page, groups.total),
                total: groups.total,
              })}
            </div>
            <div className="flex items-center space-x-2">
              {groups.current_page > 1 && (
                <Button
                  variant="outline"
                  onClick={() => router.get(route('dashboard.translation-groups.index', { locale }), {
                    ...filters,
                    page: groups.current_page - 1,
                  })}
                >
                  {t('admin.translation_groups.previous', 'Previous')}
                </Button>
              )}
              {groups.current_page < groups.last_page && (
                <Button
                  variant="outline"
                  onClick={() => router.get(route('dashboard.translation-groups.index', { locale }), {
                    ...filters,
                    page: groups.current_page + 1,
                  })}
                >
                  {t('admin.translation_groups.next', 'Next')}
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}