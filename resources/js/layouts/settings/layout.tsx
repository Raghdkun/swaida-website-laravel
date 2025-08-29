import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { appearance } from '@/routes/settings';
import { edit as editPassword } from '@/routes/settings/password';
import { edit } from '@/routes/settings/profile';
import { type NavItem } from '@/types';
import { Link, router } from '@inertiajs/react';
import { type PropsWithChildren } from 'react';
import { useLocalization } from '@/hooks/use-localization';
import { route } from 'ziggy-js';
import { Globe } from 'lucide-react';

const getSidebarNavItems = (t: (key: string) => string, locale: string): NavItem[] => [
    {
        title: t('dashboard.settings.profile.title'),
        href: edit(locale),
        icon: null,
    },
    {
        title: t('dashboard.settings.password.title'),
        href: editPassword(locale),
        icon: null,
    },
    {
        title: t('dashboard.settings.appearance.title'),
        href: appearance(locale),
        icon: null,
    },
];

export default function SettingsLayout({ children }: PropsWithChildren) {
    // When server-side rendering, we only render the layout on the client...
    if (typeof window === 'undefined') {
        return null;
    }

    const { t, locale } = useLocalization();
    const sidebarNavItems = getSidebarNavItems(t, locale);
    const currentPath = window.location.pathname;

    const handleLanguageChange = (newLocale: string) => {
        const currentRoute = route().current();
        if (currentRoute) {
            const params = { ...route().params, locale: newLocale };
            router.visit(route(currentRoute, params));
        }
    };

    return (
        <div className="px-4 py-6">
            <Heading title={t('dashboard.settings.title')} description={t('dashboard.settings.description')} />

            <div className="flex flex-col lg:flex-row lg:space-x-12">
                <aside className="w-full max-w-xl lg:w-48">
                    <nav className="flex flex-col space-y-1 space-x-0">
                        {sidebarNavItems.map((item, index) => (
                            <Button
                                key={`${typeof item.href === 'string' ? item.href : item.href.url}-${index}`}
                                size="sm"
                                variant="ghost"
                                asChild
                                className={cn('w-full justify-start', {
                                    'bg-muted': currentPath === (typeof item.href === 'string' ? item.href : item.href.url),
                                })}
                            >
                                <Link href={item.href} prefetch>
                                    {item.icon && <item.icon className="h-4 w-4" />}
                                    {item.title}
                                </Link>
                            </Button>
                        ))}
                        
                        {/* Language Dropdown */}
                        <div className="pt-4">
                            <div className="flex items-center gap-2 px-3 py-2">
                                <Globe className="h-4 w-4" />
                                <span className="text-sm font-medium">{t('dashboard.settings.language')}</span>
                            </div>
                            <Select value={locale} onValueChange={handleLanguageChange}>
                                <SelectTrigger className="w-full">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="en">{t('dashboard.settings.languages.english')}</SelectItem>
                                    <SelectItem value="ar">{t('dashboard.settings.languages.arabic')}</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </nav>
                </aside>

                <Separator className="my-6 lg:hidden" />

                <div className="flex-1 md:max-w-2xl">
                    <section className="max-w-xl space-y-12">{children}</section>
                </div>
            </div>
        </div>
    );
}
