import React from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { useLocalization } from '@/hooks/use-localization';
import { route } from 'ziggy-js';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    BarChart3,
    FileText,
    Languages,
    Users,
    TrendingUp,
    Activity,
    Plus,
    Eye,
} from 'lucide-react';

interface DashboardStats {
    totalArticles: number;
    totalTranslations: number;
    totalUsers: number;
    recentActivity: Array<{
        id: string;
        type: string;
        description: string;
        time: string;
    }>;
}

interface DashboardProps {
    stats?: DashboardStats;
}

export default function Dashboard({ stats }: DashboardProps) {
    const { t, locale } = useLocalization();

    // Mock data if not provided
    const dashboardStats: DashboardStats = stats || {
        totalArticles: 24,
        totalTranslations: 156,
        totalUsers: 8,
        recentActivity: [
            {
                id: '1',
                type: t('dashboard.activity.translation'),
                description: t('dashboard.activity.translation_added'),
                time: t('dashboard.activity.time_2_minutes'),
            },
            {
                id: '2',
                type: t('dashboard.activity.article'),
                description: t('dashboard.activity.article_published'),
                time: t('dashboard.activity.time_1_hour'),
            },
            {
                id: '3',
                type: t('dashboard.activity.user'),
                description: t('dashboard.activity.user_registered'),
                time: t('dashboard.activity.time_3_hours'),
            },
        ],
    };

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: t('dashboard.breadcrumbs.home'),
            href: route('dashboard.index', { locale }),
        },
        {
            title: t('dashboard.breadcrumbs.dashboard'),
            href: route('dashboard.index', { locale }),
            current: true,
        },
    ];

    const quickActions = [
        {
            title: t('dashboard.translations.create'),
            description: t('dashboard.actions.add_translation'),
            href: route('dashboard.translations.create', { locale }),
            icon: Languages,
            color: 'bg-blue-500',
        },
        {
            title: t('dashboard.actions.create_article'),
            description: t('dashboard.actions.create_article_description'),
            href: route('dashboard.articles.create', { locale }),
            icon: FileText,
            color: 'bg-green-500',
        },

    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t('dashboard.dashboard.title')} />

            <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
                {/* Welcome Section */}
                <div className="rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
                    <h1 className="text-2xl font-bold">
                        {t('dashboard.header.welcome')}
                    </h1>
                    <p className="mt-2 text-blue-100">
                        {t('dashboard.dashboard.overview')}
                    </p>
                </div>

                {/* Statistics Cards */}
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                {t('dashboard.statistics.total_articles')}
                            </CardTitle>
                            <FileText className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{dashboardStats.totalArticles}</div>
                            <p className="text-xs text-muted-foreground">
                                <TrendingUp className="mr-1 inline h-3 w-3" />
                                {t('dashboard.statistics.articles_growth')}
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                {t('dashboard.translations.title')}
                            </CardTitle>
                            <Languages className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{dashboardStats.totalTranslations}</div>
                            <p className="text-xs text-muted-foreground">
                                <TrendingUp className="mr-1 inline h-3 w-3" />
                                {t('dashboard.statistics.translations_growth')}
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                {t('dashboard.statistics.total_users')}
                            </CardTitle>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{dashboardStats.totalUsers}</div>
                            <p className="text-xs text-muted-foreground">
                                <TrendingUp className="mr-1 inline h-3 w-3" />
                                {t('dashboard.statistics.users_growth')}
                            </p>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                    {/* Quick Actions */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Plus className="h-5 w-5" />
                                {t('dashboard.dashboard.quick_actions')}
                            </CardTitle>
                            <CardDescription>
                                {t('dashboard.dashboard.quick_actions_description')}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {quickActions.map((action, index) => {
                                const Icon = action.icon;
                                return (
                                    <div
                                        key={index}
                                        className="flex items-center justify-between rounded-lg border p-4"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className={`rounded-lg p-2 text-white ${action.color}`}>
                                                <Icon className="h-4 w-4" />
                                            </div>
                                            <div>
                                                <h4 className="font-medium">{action.title}</h4>
                                                <p className="text-sm text-muted-foreground">
                                                    {action.description}
                                                </p>
                                            </div>
                                        </div>
                                        <Button variant="ghost" size="sm" asChild>
                                            <a href={action.href}>
                                                <Plus className="h-4 w-4" />
                                            </a>
                                        </Button>
                                    </div>
                                );
                            })}
                        </CardContent>
                    </Card>

                    {/* Recent Activity */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Activity className="h-5 w-5" />
                                {t('dashboard.dashboard.recent_activity')}
                            </CardTitle>
                            <CardDescription>
                                {t('dashboard.dashboard.recent_activity_description')}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {dashboardStats.recentActivity.map((activity) => (
                                <div key={activity.id} className="flex items-start gap-3">
                                    <div className="mt-1 h-2 w-2 rounded-full bg-blue-500" />
                                    <div className="flex-1 space-y-1">
                                        <p className="text-sm">{activity.description}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {activity.time}
                                        </p>
                                    </div>
                                    <Badge variant="secondary" className="text-xs">
                                        {activity.type}
                                    </Badge>
                                </div>
                            ))}
                            <Button variant="outline" className="w-full" size="sm">
                                <Eye className="mr-2 h-4 w-4" />
                                {t('dashboard.actions.view_all_activity')}
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
