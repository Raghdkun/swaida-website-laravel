import { usePage, router } from '@inertiajs/react';
import { useCallback, useMemo } from 'react';
import { SharedData, LocaleData } from '@/types';

export function useLocalization() {
    const { props } = usePage<SharedData>();
    const { localization } = props;
    const { locale, availableLocales, localeData, translations, fallbackLocale, direction } = localization;

    /**
     * Get translation for a key with optional replacements
     */
    const t = useCallback(
        (key: string, replacements: Record<string, string | number> = {}): string => {
            // Try to get translation directly first
            let translation = translations[key];
            
            // If not found and key contains a dot, try removing the first part (group prefix)
            if (!translation && key.includes('.')) {
                const keyParts = key.split('.');
                if (keyParts.length > 1) {
                    // Try without the first part (assumed to be group name)
                    const keyWithoutGroup = keyParts.slice(1).join('.');
                    translation = translations[keyWithoutGroup];
                }
            }
            
            // Fallback to the original key if no translation found
            translation = translation || key;

            // Apply replacements
            Object.entries(replacements).forEach(([placeholder, value]) => {
                const patterns = [
                    `:${placeholder}`,
                    `:${placeholder.toUpperCase()}`,
                    `:${placeholder.charAt(0).toUpperCase() + placeholder.slice(1)}`,
                ];

                patterns.forEach((pattern) => {
                    translation = translation.replace(
                        new RegExp(pattern, 'g'),
                        String(value)
                    );
                });
            });

            return translation;
        },
        [translations]
    );

    /**
     * Get translation with pluralization support
     */
    const tChoice = useCallback(
        (
            key: string,
            count: number,
            replacements: Record<string, string | number> = {}
        ): string => {
            const pluralKey = count === 1 ? `${key}.singular` : `${key}.plural`;
            const fallbackKey = count === 1 ? key : `${key}s`;
            
            // Helper function to try translation with group prefix removal
            const tryTranslation = (translationKey: string): string | undefined => {
                let result = translations[translationKey];
                
                // If not found and key contains a dot, try removing the first part (group prefix)
                if (!result && translationKey.includes('.')) {
                    const keyParts = translationKey.split('.');
                    if (keyParts.length > 1) {
                        const keyWithoutGroup = keyParts.slice(1).join('.');
                        result = translations[keyWithoutGroup];
                    }
                }
                
                return result;
            };
            
            let translation = tryTranslation(pluralKey) || tryTranslation(fallbackKey) || tryTranslation(key) || key;
            
            // Add count to replacements
            const allReplacements = { count, ...replacements };
            
            // Apply replacements
            Object.entries(allReplacements).forEach(([placeholder, value]) => {
                const patterns = [
                    `:${placeholder}`,
                    `:${placeholder.toUpperCase()}`,
                    `:${placeholder.charAt(0).toUpperCase() + placeholder.slice(1)}`,
                ];

                patterns.forEach((pattern) => {
                    translation = translation.replace(
                        new RegExp(pattern, 'g'),
                        String(value)
                    );
                });
            });

            return translation;
        },
        [translations]
    );

    /**
     * Change the current locale
     */
    const changeLocale = useCallback(
        (newLocale: string, preserveState: boolean = true) => {
            if (newLocale === locale) return;

            const currentUrl = new URL(window.location.href);
            const segments = currentUrl.pathname.split('/').filter(Boolean);
            
            // Remove current locale from URL if present
            if (availableLocales.includes(segments[0])) {
                segments.shift();
            }
            
            // Add new locale to URL (unless it's the default and we're hiding it)
            const newPath = newLocale === 'en' 
                ? `/${segments.join('/')}`
                : `/${newLocale}/${segments.join('/')}`;
            
            router.visit(newPath, {
                preserveState,
                preserveScroll: true,
                data: { locale: newLocale },
            });
        },
        [locale, availableLocales]
    );

    /**
     * Get locale data for a specific locale
     */
    const getLocaleData = useCallback(
        (localeCode: string): LocaleData | null => {
            return localeData[localeCode] || null;
        },
        [localeData]
    );

    /**
     * Get current locale data
     */
    const currentLocaleData = useMemo(
        () => getLocaleData(locale),
        [locale, getLocaleData]
    );

    /**
     * Check if locale is RTL
     */
    const isRTL = useMemo(
        () => currentLocaleData?.direction === 'rtl',
        [currentLocaleData]
    );

    /**
     * Get available locales as array
     */
    const localeOptions = useMemo(
        () => availableLocales.map(code => ({
            code,
            ...localeData[code],
        })),
        [availableLocales, localeData]
    );

    /**
     * Format number according to current locale
     */
    const formatNumber = useCallback(
        (number: number, options?: Intl.NumberFormatOptions): string => {
            return new Intl.NumberFormat(locale, options).format(number);
        },
        [locale]
    );

    /**
     * Format date according to current locale
     */
    const formatDate = useCallback(
        (date: Date | string, options?: Intl.DateTimeFormatOptions): string => {
            const dateObj = typeof date === 'string' ? new Date(date) : date;
            return new Intl.DateTimeFormat(locale, options).format(dateObj);
        },
        [locale]
    );

    /**
     * Format currency according to current locale
     */
    const formatCurrency = useCallback(
        (amount: number, currency: string = 'USD'): string => {
            return new Intl.NumberFormat(locale, {
                style: 'currency',
                currency,
            }).format(amount);
        },
        [locale]
    );

    return {
        // Current state
        locale,
        currentLocaleData,
        isRTL,
        
        // Translation functions
        t,
        tChoice,
        
        // Locale management
        changeLocale,
        getLocaleData,
        localeOptions,
        
        // Formatting functions
        formatNumber,
        formatDate,
        formatCurrency,
        
        // Raw data
        availableLocales,
        localeData,
        translations,
        fallbackLocale,
        direction,
    };
}

// Re-export types for convenience
export type { LocaleData };