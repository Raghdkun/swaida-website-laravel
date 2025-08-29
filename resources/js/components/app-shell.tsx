import { SidebarProvider } from '@/components/ui/sidebar';
import { Toaster } from '@/components/ui/sonner';
import { SharedData } from '@/types';
import { usePage } from '@inertiajs/react';
import { useLocalization } from '@/hooks/use-localization';
import { cn } from '@/lib/utils';
import { useEffect } from 'react';

interface AppShellProps {
    children: React.ReactNode;
    variant?: 'header' | 'sidebar';
}

export function AppShell({ children, variant = 'header' }: AppShellProps) {
    const isOpen = usePage<SharedData>().props.sidebarOpen;
    const { locale } = useLocalization();
    
    // Determine if the current locale is RTL
    const isRTL = locale === 'ar';
    const directionClass = isRTL ? 'rtl' : 'ltr';
    
    // Apply direction to document element
    useEffect(() => {
        document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
        document.documentElement.className = document.documentElement.className.replace(/\b(rtl|ltr)\b/g, '').trim() + ' ' + directionClass;
    }, [isRTL, directionClass]);

    if (variant === 'header') {
        return (
            <div className={cn("flex min-h-screen w-full flex-col", directionClass)}>
                {children}
                <Toaster />
            </div>
        );
    }

    return (
        <SidebarProvider defaultOpen={isOpen}>
            <div className={cn("flex min-h-screen w-full", directionClass)}>
                {children}
            </div>
            <Toaster />
        </SidebarProvider>
    );}

