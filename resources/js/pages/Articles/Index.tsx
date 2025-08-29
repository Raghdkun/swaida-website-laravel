import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from '@/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Head, Link, router } from '@inertiajs/react';
import { MoreHorizontal, Plus, Edit, Trash2, Eye, Search, Filter, Globe, Languages, CheckCircle, AlertCircle } from 'lucide-react';
import { useState, useMemo } from 'react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { useLocalization } from '@/hooks/use-localization';
import { route } from 'ziggy-js';

interface User {
  id: number;
  name: string;
  email: string;
}

interface Category {
  id: number;
  name: string;
}

interface Article {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  title_en?: string;
  title_ar?: string;
  slug_en?: string;
  slug_ar?: string;
  excerpt_en?: string;
  excerpt_ar?: string;
  content_en?: string;
  content_ar?: string;
  meta_title_en?: string;
  meta_title_ar?: string;
  meta_description_en?: string;
  meta_description_ar?: string;
  primary_language: 'en' | 'ar';
  featured_image?: string;
  featured_image_alt?: string;
  status: 'draft' | 'published' | 'archived';
  published_at: string | null;
  created_at: string;
  updated_at: string;
  user: User;
  category: Category;
}

interface PaginationLink {
  url: string | null;
  label: string;
  active: boolean;
}

interface PaginatedArticles {
  data: Article[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  links: PaginationLink[];
}

interface Props {
  articles: PaginatedArticles;
}

const getStatusBadgeVariant = (status: string) => {
  switch (status) {
    case 'published':
      return 'default';
    case 'draft':
      return 'secondary';
    case 'archived':
      return 'outline';
    default:
      return 'secondary';
  }
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export default function ArticlesIndex({ articles }: Props) {
  const { t, locale } = useLocalization();
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [languageFilter, setLanguageFilter] = useState<string>('all');
  const [activeView, setActiveView] = useState<'all' | 'en' | 'ar'>('all');

  const breadcrumbs: BreadcrumbItem[] = [
    {
      title: t('dashboard.articles.title'),
      href: route('dashboard.articles.index', { locale }),
    },
  ];

  const handleDelete = (id: number) => {
    router.delete(route('dashboard.articles.destroy', { article: id, locale }), {
      onSuccess: () => setDeletingId(null),
      onError: () => setDeletingId(null),
    });
  };

  // Helper functions for multilingual support
  const getLanguageStatus = (article: Article, language?: 'en' | 'ar') => {
    if (language) {
      const titleField = `title_${language}` as keyof Article;
      const contentField = `content_${language}` as keyof Article;
      const excerptField = `excerpt_${language}` as keyof Article;
      
      const hasTitle = article[titleField] && (article[titleField] as string).trim() !== '';
      const hasContent = article[contentField] && (article[contentField] as string).trim() !== '';
      const hasExcerpt = article[excerptField] && (article[excerptField] as string).trim() !== '';
      
      if (hasTitle && hasContent && hasExcerpt) {
        return 'complete';
      } else if (hasTitle || hasContent) {
        return 'partial';
      }
      return 'missing';
    }
    
    // Return object with both languages when no specific language is requested
    const hasEnglish = !!(article.title_en && article.content_en);
    const hasArabic = !!(article.title_ar && article.content_ar);
    return { hasEnglish, hasArabic };
  };

  const getDisplayTitle = (article: Article) => {
    if (activeView === 'en' && article.title_en) return article.title_en;
    if (activeView === 'ar' && article.title_ar) return article.title_ar;
    return article.title || article.title_en || article.title_ar || 'Untitled';
  };

  const getDisplayExcerpt = (article: Article) => {
    if (activeView === 'en' && article.excerpt_en) return article.excerpt_en;
    if (activeView === 'ar' && article.excerpt_ar) return article.excerpt_ar;
    return article.excerpt || article.excerpt_en || article.excerpt_ar || '';
  };

  // Filter articles based on search, status, and language
  const filteredArticles = useMemo(() => {
    return articles.data.filter((article) => {
      // Search filter
      const searchMatch = !searchTerm || 
        getDisplayTitle(article).toLowerCase().includes(searchTerm.toLowerCase()) ||
        getDisplayExcerpt(article).toLowerCase().includes(searchTerm.toLowerCase()) ||
        article.category?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        article.user?.name.toLowerCase().includes(searchTerm.toLowerCase());
      
      // Status filter
      const statusMatch = statusFilter === 'all' || article.status === statusFilter;
      
      // Language filter
      let languageMatch = true;
      if (languageFilter === 'en') {
        languageMatch = getLanguageStatus(article, 'en') === 'complete';
      } else if (languageFilter === 'ar') {
        languageMatch = getLanguageStatus(article, 'ar') === 'complete';
      } else if (languageFilter === 'both') {
        languageMatch = getLanguageStatus(article, 'en') === 'complete' && getLanguageStatus(article, 'ar') === 'complete';
      } else if (languageFilter === 'incomplete') {
        const enStatus = getLanguageStatus(article, 'en');
        const arStatus = getLanguageStatus(article, 'ar');
        languageMatch = enStatus !== 'complete' || arStatus !== 'complete';
      }
      
      return searchMatch && statusMatch && languageMatch;
    });
  }, [articles.data, searchTerm, statusFilter, languageFilter, activeView]);

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title={t('dashboard.articles.title')} />
      
      <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{t('dashboard.articles.title')}</h1>
            <p className="text-muted-foreground">
              {t('dashboard.articles.description')}
            </p>
          </div>
          <Button asChild>
            <Link href={route('dashboard.articles.create', { locale })}>
              <Plus className="mr-2 h-4 w-4" />
              {t('dashboard.articles.create_article')}
            </Link>
          </Button>
        </div>

        {/* Search and Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              {t('dashboard.articles.all_articles')}
            </CardTitle>
            <CardDescription>
              {t('dashboard.articles.total_articles', { count: articles.total })}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    placeholder={t('dashboard.articles.search_placeholder')}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t('dashboard.articles.all_statuses')}</SelectItem>
                    <SelectItem value="published">{t('dashboard.articles.status.published')}</SelectItem>
                    <SelectItem value="draft">{t('dashboard.articles.status.draft')}</SelectItem>
                    <SelectItem value="archived">{t('dashboard.articles.status.archived')}</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={languageFilter} onValueChange={setLanguageFilter}>
                  <SelectTrigger className="w-[160px]">
                    <SelectValue placeholder="Language" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t('dashboard.articles.all_languages')}</SelectItem>
                    <SelectItem value="en">{t('dashboard.articles.english_only')}</SelectItem>
                    <SelectItem value="ar">{t('dashboard.articles.arabic_only')}</SelectItem>
                    <SelectItem value="both">{t('dashboard.articles.both_languages')}</SelectItem>
                    <SelectItem value="incomplete">{t('dashboard.articles.incomplete_translation')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            {/* Language View Tabs */}
            <Tabs value={activeView} onValueChange={(value) => setActiveView(value as 'all' | 'en' | 'ar')}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="all" className="flex items-center gap-2">
                  <Globe className="h-4 w-4" />
                  {t('dashboard.articles.all_content')}
                </TabsTrigger>
                <TabsTrigger value="en" className="flex items-center gap-2">
                  <Languages className="h-4 w-4" />
                  English
                </TabsTrigger>
                <TabsTrigger value="ar" className="flex items-center gap-2">
                  <Languages className="h-4 w-4" />
                  العربية
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </CardContent>
        </Card>

        {/* Articles Table */}
        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard.articles.articles_list')}</CardTitle>
            <CardDescription>
              {t('dashboard.articles.showing_filtered_results', { count: filteredArticles.length, total: articles.total })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('dashboard.articles.fields.title')}</TableHead>
                      <TableHead className="hidden md:table-cell">{t('dashboard.articles.fields.languages')}</TableHead>
                      <TableHead className="hidden md:table-cell">{t('dashboard.articles.fields.category')}</TableHead>
                      <TableHead className="hidden lg:table-cell">{t('dashboard.articles.fields.author')}</TableHead>
                      <TableHead className="hidden sm:table-cell">{t('dashboard.articles.fields.status')}</TableHead>
                      <TableHead className="hidden lg:table-cell">{t('dashboard.articles.fields.published')}</TableHead>
                      <TableHead className="w-[70px]">{t('dashboard.actions.actions')}</TableHead>
                    </TableRow>
                  </TableHeader>
                <TableBody>
                    {filteredArticles.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8">
                          <div className="flex flex-col items-center gap-2">
                            <p className="text-muted-foreground">
                              {searchTerm || statusFilter !== 'all' || languageFilter !== 'all' 
                                ? t('dashboard.articles.no_articles_match_filter')
                                : t('dashboard.articles.no_articles_found')
                              }
                            </p>
                            <Button asChild variant="outline" size="sm">
                              <Link href={route('dashboard.articles.create', { locale })}>
                                <Plus className="mr-2 h-4 w-4" />
                                {t('dashboard.articles.create_first_article')}
                              </Link>
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredArticles.map((article) => {
                        const { hasEnglish, hasArabic } = getLanguageStatus(article);
                        return (
                          <TableRow key={article.id}>
                            <TableCell>
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <p className="font-medium leading-none">{getDisplayTitle(article)}</p>
                                  <Badge variant="outline" className="text-xs">
                                    {article.primary_language?.toUpperCase() || 'EN'}
                                  </Badge>
                                </div>
                                <p className="text-sm text-muted-foreground line-clamp-2">
                                  {getDisplayExcerpt(article)}
                                </p>
                              </div>
                            </TableCell>
                            <TableCell className="hidden md:table-cell">
                              <div className="flex items-center gap-1">
                                <div className="flex items-center gap-1">
                                  {hasEnglish ? (
                                    <Badge variant="default" className="text-xs px-1.5 py-0.5">
                                      <CheckCircle className="h-3 w-3 mr-1" />
                                      EN
                                    </Badge>
                                  ) : (
                                    <Badge variant="outline" className="text-xs px-1.5 py-0.5 opacity-50">
                                      <AlertCircle className="h-3 w-3 mr-1" />
                                      EN
                                    </Badge>
                                  )}
                                  {hasArabic ? (
                                    <Badge variant="default" className="text-xs px-1.5 py-0.5">
                                      <CheckCircle className="h-3 w-3 mr-1" />
                                      AR
                                    </Badge>
                                  ) : (
                                    <Badge variant="outline" className="text-xs px-1.5 py-0.5 opacity-50">
                                      <AlertCircle className="h-3 w-3 mr-1" />
                                      AR
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="hidden md:table-cell">
                              <Badge variant="outline">{article.category.name}</Badge>
                            </TableCell>
                            <TableCell className="hidden lg:table-cell">
                              {article.user.name}
                            </TableCell>
                            <TableCell className="hidden sm:table-cell">
                              <Badge variant={getStatusBadgeVariant(article.status)}>
                                {t(`dashboard.articles.status.${article.status}`)}
                              </Badge>
                            </TableCell>
                            <TableCell className="hidden lg:table-cell">
                              {article.published_at ? formatDate(article.published_at) : '-'}
                            </TableCell>
                        <TableCell>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="sm">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuLabel>{t('dashboard.actions.actions')}</DropdownMenuLabel>
                                  <DropdownMenuItem asChild>
                                    <Link href={route('dashboard.articles.show', { article: article.id, locale })}>
                                      <Eye className="mr-2 h-4 w-4" />
                                      {t('dashboard.actions.view')}
                                    </Link>
                                  </DropdownMenuItem>
                                  <DropdownMenuItem asChild>
                                    <Link href={route('dashboard.articles.edit', { article: article.id, locale })}>
                                      <Edit className="mr-2 h-4 w-4" />
                                      {t('dashboard.actions.edit')}
                                    </Link>
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuLabel className="text-xs text-muted-foreground">
                                    {t('dashboard.articles.translation_status')}
                                  </DropdownMenuLabel>
                                  {!hasEnglish && (
                                    <DropdownMenuItem asChild>
                                      <Link href={route('dashboard.articles.edit', { article: article.id, locale: 'en' })}>
                                        <Languages className="mr-2 h-4 w-4" />
                                        {t('dashboard.articles.add_english_translation')}
                                      </Link>
                                    </DropdownMenuItem>
                                  )}
                                  {!hasArabic && (
                                    <DropdownMenuItem asChild>
                                      <Link href={route('dashboard.articles.edit', { article: article.id, locale: 'ar' })}>
                                        <Languages className="mr-2 h-4 w-4" />
                                        {t('dashboard.articles.add_arabic_translation')}
                                      </Link>
                                    </DropdownMenuItem>
                                  )}
                                  <DropdownMenuSeparator />
                                  <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                      <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                        <Trash2 className="mr-2 h-4 w-4" />
                                        {t('dashboard.actions.delete')}
                                      </DropdownMenuItem>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                      <AlertDialogHeader>
                                        <AlertDialogTitle>{t('dashboard.articles.delete_article')}</AlertDialogTitle>
                                        <AlertDialogDescription>
                                          {t('dashboard.articles.delete_confirm', { title: getDisplayTitle(article) })}
                                        </AlertDialogDescription>
                                      </AlertDialogHeader>
                                      <AlertDialogFooter>
                                        <AlertDialogCancel>{t('dashboard.actions.cancel')}</AlertDialogCancel>
                                        <AlertDialogAction
                                          onClick={() => handleDelete(article.id)}
                                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                        >
                                          {t('dashboard.actions.delete')}
                                        </AlertDialogAction>
                                      </AlertDialogFooter>
                                    </AlertDialogContent>
                                  </AlertDialog>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                </TableBody>
              </Table>
            </div>
            
            {/* Pagination */}
            {articles.last_page > 1 && (
              <div className="flex items-center justify-between px-2 py-4">
                <div className="text-sm text-muted-foreground">
                  {t('dashboard.articles.showing_results', {
                    from: ((articles.current_page - 1) * articles.per_page) + 1,
                    to: Math.min(articles.current_page * articles.per_page, articles.total),
                    total: articles.total
                  })}
                </div>
                <div className="flex items-center space-x-2">
                  {articles.links.map((link, index) => {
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