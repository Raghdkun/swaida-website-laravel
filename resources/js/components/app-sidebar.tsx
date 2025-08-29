import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { Link } from '@inertiajs/react';
import { BookOpen, FileText, Folder, FolderOpen, Image, LayoutGrid, Tags, Users, Settings, Globe } from 'lucide-react';
import AppLogo from './app-logo';
import { useLocalization } from '@/hooks/use-localization';
import { route } from 'ziggy-js';

// Navigation items will be generated dynamically with localization
const getMainNavItems = (t: (key: string) => string, locale: string): NavItem[] => [
    {
        title: t('dashboard.navigation.dashboard'),
        href: route('dashboard.index', { locale }),
        icon: LayoutGrid,
    },
    {
        title: t('dashboard.navigation.articles'),
        href: route('dashboard.articles.index', { locale }),
        icon: FileText,
    },
    {
        title: t('dashboard.navigation.categories'),
        href: route('dashboard.categories.index', { locale }),
        icon: FolderOpen,
    },
    {
        title: t('dashboard.navigation.media'),
        href: route('dashboard.media.index', { locale }),
        icon: Image,
    },
    {
        title: t('dashboard.navigation.translations'),
        href: route('dashboard.translations.index', { locale }),
        icon: Tags,
        items: [
            {
                title: t('dashboard.translation_management.translations'),
                href: route('dashboard.translations.index', { locale }),
                icon: Tags,
            },
            {
                title: t('dashboard.translation_management.groups'),
                href: route('dashboard.translation-groups.index', { locale }),
                icon: Globe,
            },
        ],
    },
];

const getFooterNavItems = (t: (key: string) => string): NavItem[] => [
    {
        title: t('dashboard.footer.repository'),
        href: 'https://github.com/laravel/react-starter-kit',
        icon: Folder,
    },
    {
        title: t('dashboard.footer.documentation'),
        href: 'https://laravel.com/docs/starter-kits#react',
        icon: BookOpen,
    },
];

export function AppSidebar() {
    const { t, locale } = useLocalization();
    const mainNavItems = getMainNavItems(t, locale);
    const footerNavItems = getFooterNavItems(t);
    
    // Determine sidebar side based on locale
    const isRTL = locale === 'ar';
    const sidebarSide = isRTL ? 'right' : 'left';

    return (
        <Sidebar collapsible="icon" variant="inset" side={sidebarSide}>
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={route('dashboard.index', { locale })} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
