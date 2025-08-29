import { Head } from '@inertiajs/react';

import AppearanceTabs from '@/components/appearance-tabs';
import HeadingSmall from '@/components/heading-small';
import { type BreadcrumbItem } from '@/types';

import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { useLocalization } from '@/hooks/use-localization';
import { appearance } from '@/routes/settings';

export default function Appearance() {
    const { t, locale } = useLocalization();
    
    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Appearance',
            href: locale ? appearance(locale).url : '#',
        },
    ];
    
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t('dashboard.settings.appearance.title')} />

            <SettingsLayout>
                <div className="space-y-6">
                    <HeadingSmall title={t('dashboard.settings.appearance.title')} description={t('dashboard.settings.appearance.description')} />
                    <AppearanceTabs />
                </div>
            </SettingsLayout>
        </AppLayout>
    );
}
