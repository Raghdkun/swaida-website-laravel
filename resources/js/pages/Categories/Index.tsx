import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Head, Link, router } from '@inertiajs/react';
import { MoreHorizontal, Plus, Edit, Trash2, FolderOpen, Languages } from 'lucide-react';
import { useState } from 'react';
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

interface PaginationLink {
  url: string | null;
  label: string;
  active: boolean;
}

interface PaginatedCategories {
  data: Category[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  links: PaginationLink[];
}

interface Props {
  categories: PaginatedCategories;
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export default function CategoriesIndex({ categories }: Props) {
  const { t, locale } = useLocalization();
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const breadcrumbs: BreadcrumbItem[] = [
    {
      title: t('dashboard.nav.dashboard'),
      href: route('dashboard.index', { locale }),
    },
    {
      title: t('dashboard.nav.categories'),
      href: route('dashboard.categories.index', { locale }),
    },
  ];

  const handleDelete = (id: number) => {
    router.delete(route('dashboard.categories.destroy', { category: id, locale }), {
      onSuccess: () => setDeletingId(null),
      onError: () => setDeletingId(null),
    });
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title={t('dashboard.categories.index.title')} />
      
      <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{t('dashboard.categories.index.title')}</h1>
            <p className="text-muted-foreground">
              {t('dashboard.categories.index.description')}
            </p>
          </div>
          <Button asChild>
            <Link href={route('dashboard.categories.create', { locale })}>
              <Plus className="mr-2 h-4 w-4" />
              {t('dashboard.categories.index.create_category')}
            </Link>
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard.categories.index.all_categories')}</CardTitle>
            <CardDescription>
              {t('dashboard.categories.index.total_categories', { count: categories.total })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('dashboard.categories.fields.name')}</TableHead>
                    <TableHead className="hidden md:table-cell">{t('dashboard.categories.fields.description')}</TableHead>
                    <TableHead className="hidden sm:table-cell">{t('dashboard.categories.fields.articles')}</TableHead>
                    <TableHead className="hidden lg:table-cell">{t('dashboard.categories.fields.created')}</TableHead>
                    <TableHead className="w-[70px]">{t('dashboard.categories.fields.actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {categories.data.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8">
                        <div className="flex flex-col items-center gap-2">
                          <FolderOpen className="h-8 w-8 text-muted-foreground" />
                          <p className="text-muted-foreground">{t('dashboard.categories.index.no_categories')}</p>
                          <Button asChild variant="outline" size="sm">
                            <Link href={route('dashboard.categories.create', { locale })}>
                              <Plus className="mr-2 h-4 w-4" />
                              {t('dashboard.categories.index.create_first_category')}
                            </Link>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    categories.data.map((category) => (
                      <TableRow key={category.id}>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <p className="font-medium leading-none">{category.name_en || category.name}</p>
                              <div className="flex gap-1">
                                {category.name_en && (
                                  <Badge variant="outline" className="text-xs px-1 py-0">
                                    EN
                                  </Badge>
                                )}
                                {category.name_ar && (
                                  <Badge variant="outline" className="text-xs px-1 py-0">
                                    AR
                                  </Badge>
                                )}
                              </div>
                            </div>
                            {category.name_ar && category.name_en && (
                              <p className="text-sm text-muted-foreground" dir="rtl">
                                {category.name_ar}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          <div className="space-y-1">
                            <p className="text-sm text-muted-foreground line-clamp-2 max-w-xs">
                              {category.description_en || category.description || t('dashboard.categories.index.no_description')}
                            </p>
                            {category.description_ar && category.description_en && (
                              <p className="text-sm text-muted-foreground line-clamp-2 max-w-xs" dir="rtl">
                                {category.description_ar}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <span className="text-sm font-medium">
                            {t('dashboard.categories.index.articles_count', { count: category.articles_count || 0 })}
                          </span>
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">
                          <span className="text-sm text-muted-foreground">
                            {formatDate(category.created_at)}
                          </span>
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
                                <Link href={route('dashboard.categories.edit', { category: category.id, locale })}>
                                  <Edit className="mr-2 h-4 w-4" />
                                  {t('dashboard.categories.index.edit')}
                                </Link>
                              </DropdownMenuItem>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    {t('dashboard.categories.index.delete')}
                                  </DropdownMenuItem>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>{t('dashboard.categories.index.delete_category')}</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      {t('dashboard.categories.index.delete_confirmation_message', { name: category.name })}
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>{t('dashboard.categories.index.cancel')}</AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() => handleDelete(category.id)}
                                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    >
                                      {deletingId === category.id ? t('dashboard.categories.index.deleting') : t('dashboard.categories.index.delete')}
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
            
            {/* Pagination */}
            {categories.last_page > 1 && (
              <div className="flex items-center justify-between px-2 py-4">
                <div className="text-sm text-muted-foreground">
                  {t('dashboard.categories.index.showing_results', {
                    from: ((categories.current_page - 1) * categories.per_page) + 1,
                    to: Math.min(categories.current_page * categories.per_page, categories.total),
                    total: categories.total
                  })}
                </div>
                <div className="flex items-center space-x-2">
                  {categories.links.map((link, index) => {
                    if (!link.url) {
                      return (
                        <Button
                          key={index}
                          variant="outline"
                          size="sm"
                          disabled
                          dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                      );
                    }
                    
                    return (
                      <Button
                        key={index}
                        variant={link.active ? "default" : "outline"}
                        size="sm"
                        asChild
                      >
                        <Link
                          href={link.url}
                          dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                      </Button>
                    );
                  })}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}