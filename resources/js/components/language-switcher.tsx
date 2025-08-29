import React from 'react';
import { useLocalization } from '@/hooks/use-localization';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { ChevronDown, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LanguageSwitcherProps {
    className?: string;
    variant?: 'default' | 'compact' | 'icon-only';
    showFlag?: boolean;
    showName?: boolean;
}

export function LanguageSwitcher({
    className,
    variant = 'default',
    showFlag = true,
    showName = true,
}: LanguageSwitcherProps) {
    const { locale, localeOptions, changeLocale, currentLocaleData } = useLocalization();

    const renderTrigger = () => {
        switch (variant) {
            case 'compact':
                return (
                    <Button variant="ghost" size="sm" className={cn('h-8 px-2', className)}>
                        <span className="text-lg">{currentLocaleData?.flag}</span>
                        <span className="ml-1 text-xs font-medium uppercase">
                            {locale}
                        </span>
                    </Button>
                );
            
            case 'flag-only':
                return (
                    <Button variant="ghost" size="sm" className={cn('h-8 w-8 p-0', className)}>
                        <span className="text-lg">{currentLocaleData?.flag}</span>
                    </Button>
                );
            
            default:
                return (
                    <Button variant="outline" className={cn('gap-2', className)}>
                        <Globe className="h-4 w-4" />
                        <span className="text-lg">{currentLocaleData?.flag}</span>
                        {showLabel && (
                            <span className="hidden sm:inline">
                                {currentLocaleData?.native || currentLocaleData?.name}
                            </span>
                        )}
                    </Button>
                );
        }
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                {renderTrigger()}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
                {localeOptions.map((localeOption) => {
                    const isSelected = localeOption.code === locale;
                    
                    return (
                        <DropdownMenuItem
                            key={localeOption.code}
                            onClick={() => changeLocale(localeOption.code)}
                            className={cn(
                                'flex items-center gap-2 cursor-pointer',
                                isSelected && 'bg-accent'
                            )}
                        >
                            {showFlag && (
                                <span className="text-lg" role="img" aria-label={`${localeOption.name} flag`}>
                                    {localeOption.flag}
                                </span>
                            )}
                            <div className="flex flex-col">
                                <span className="font-medium">{localeOption.name}</span>
                                <span className="text-xs text-muted-foreground">
                                    {localeOption.native}
                                </span>
                            </div>
                            {isSelected && (
                                <span className="ml-auto text-xs text-primary">✓</span>
                            )}
                        </DropdownMenuItem>
                    );
                })}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

// Compact version for mobile or tight spaces
export function CompactLanguageSwitcher(props: Omit<LanguageSwitcherProps, 'variant'>) {
    return <LanguageSwitcher {...props} variant="compact" />;
}

// Flag-only version for minimal UI
export function FlagLanguageSwitcher(props: Omit<LanguageSwitcherProps, 'variant'>) {
    return <LanguageSwitcher {...props} variant="flag-only" />;
}