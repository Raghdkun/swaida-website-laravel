import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { format } from 'date-fns';
import { ArrowLeft, Calendar, User, Tag, Eye, Edit, Globe } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import { Article, Category, User as UserType, Tag as TagType } from '@/types';
import { route } from 'ziggy-js';

interface Props {
  article: Article & {
    category: Category;
    user: UserType;
    tags: TagType[];
    completion_percentage_en: number;
    completion_percentage_ar: number;
  };
  current_locale: string;
  available_locales: string[];
  locale_names: Record<string, string>;
}

export default function Show({ article, current_locale, available_locales, locale_names }: Props) {
  const { auth } = usePage().props as any;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published':
        return 'bg-green-100 text-green-800';
      case 'draft':
        return 'bg-yellow-100 text-yellow-800';
      case 'archived':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getCurrentContent = () => {
    if (current_locale === 'ar') {
      return {
        title: article.title_ar || article.title_en,
        excerpt: article.excerpt_ar || article.excerpt_en,
        content: article.content_ar || article.content_en,
        meta_title: article.meta_title_ar || article.meta_title_en,
        meta_description: article.meta_description_ar || article.meta_description_en,
      };
    }
    return {
      title: article.title_en || article.title_ar,
      excerpt: article.excerpt_en || article.excerpt_ar,
      content: article.content_en || article.content_ar,
      meta_title: article.meta_title_en || article.meta_title_ar,
      meta_description: article.meta_description_en || article.meta_description_ar,
    };
  };

  const content = getCurrentContent();
  const completionPercentage = current_locale === 'ar' ? article.completion_percentage_ar : article.completion_percentage_en;

  const breadcrumbs = [
    {
      title: 'Articles',
      href: route('dashboard.articles.index', { locale: current_locale })
    },
    {
      title: content.title || 'Article Details',
      href: route('dashboard.articles.show', { locale: current_locale, article: article.id })
    }
  ];

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title={content.title || 'Article'} />

      <div className="py-6">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header Actions */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <Link
                href={route('dashboard.articles.index', { locale: current_locale })}
                className="flex items-center text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Articles
              </Link>
              <h1 className="text-2xl font-bold text-gray-900 truncate max-w-md">
                {content.title || 'Untitled Article'}
              </h1>
            </div>
            <div className="flex items-center space-x-2">
              <Link
                href={route('dashboard.articles.edit', { locale: current_locale, article: article.id })}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit Article
              </Link>
            </div>
          </div>
          {/* Article Header */}
          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-2xl font-bold text-gray-900 mb-2">
                    {content.title || 'Untitled Article'}
                  </CardTitle>
                  {content.excerpt && (
                    <p className="text-lg text-gray-600 leading-relaxed">
                      {content.excerpt}
                    </p>
                  )}
                </div>
                <div className="flex flex-col items-end space-y-2 ml-4">
                  <Badge className={getStatusColor(article.status)}>
                    {article.status.charAt(0).toUpperCase() + article.status.slice(1)}
                  </Badge>
                  <div className="flex items-center text-sm text-gray-500">
                    <Globe className="w-4 h-4 mr-1" />
                    {locale_names[current_locale]} ({completionPercentage}% complete)
                  </div>
                </div>
              </div>
            </CardHeader>
          </Card>

          {/* Article Meta Information */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="flex items-center space-x-2">
                  <User className="w-4 h-4 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{article.user.name}</p>
                    <p className="text-xs text-gray-500">Author</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {format(new Date(article.created_at), 'MMM dd, yyyy')}
                    </p>
                    <p className="text-xs text-gray-500">Created</p>
                  </div>
                </div>

                {article.published_at && (
                  <div className="flex items-center space-x-2">
                    <Eye className="w-4 h-4 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {format(new Date(article.published_at), 'MMM dd, yyyy')}
                      </p>
                      <p className="text-xs text-gray-500">Published</p>
                    </div>
                  </div>
                )}

                {article.category && (
                  <div className="flex items-center space-x-2">
                    <Tag className="w-4 h-4 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">{article.category.name}</p>
                      <p className="text-xs text-gray-500">Category</p>
                    </div>
                  </div>
                )}
              </div>

              {article.tags && article.tags.length > 0 && (
                <>
                  <Separator className="my-4" />
                  <div>
                    <p className="text-sm font-medium text-gray-900 mb-2">Tags</p>
                    <div className="flex flex-wrap gap-2">
                      {article.tags.map((tag) => (
                        <Badge key={tag.id} variant="secondary">
                          {tag.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Featured Image */}
          {article.featured_image && (
            <Card className="mb-6">
              <CardContent className="pt-6">
                <img
                  src={article.featured_image}
                  alt={article.featured_image_alt || content.title || 'Featured image'}
                  className="w-full h-auto rounded-lg shadow-sm"
                />
                {article.featured_image_alt && (
                  <p className="text-sm text-gray-500 mt-2 text-center">
                    {article.featured_image_alt}
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          {/* Article Content */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Content</CardTitle>
            </CardHeader>
            <CardContent>
              {content.content ? (
                <div 
                  className="prose prose-lg max-w-none"
                  dangerouslySetInnerHTML={{ __html: content.content }}
                />
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500">No content available in {locale_names[current_locale]}.</p>
                  {current_locale === 'ar' && article.content_en && (
                    <p className="text-sm text-gray-400 mt-2">
                      Content is available in English. Switch language to view.
                    </p>
                  )}
                  {current_locale === 'en' && article.content_ar && (
                    <p className="text-sm text-gray-400 mt-2">
                      Content is available in Arabic. Switch language to view.
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* SEO Information */}
          {(content.meta_title || content.meta_description) && (
            <Card>
              <CardHeader>
                <CardTitle>SEO Information</CardTitle>
              </CardHeader>
              <CardContent>
                {content.meta_title && (
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Meta Title
                    </label>
                    <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                      {content.meta_title}
                    </p>
                  </div>
                )}
                {content.meta_description && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Meta Description
                    </label>
                    <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                      {content.meta_description}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Language Switcher */}
          <div className="mt-6 flex justify-center">
            <div className="flex space-x-2">
              {available_locales.map((locale) => (
                <Link
                  key={locale}
                  href={route('dashboard.articles.show', { locale, article: article.id })}
                  className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                    locale === current_locale
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {locale_names[locale]}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}