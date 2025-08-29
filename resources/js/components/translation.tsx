import React, { ReactNode } from 'react';
import { useLocalization } from '@/hooks/use-localization';

interface TranslationProps {
    /** Translation key */
    k: string;
    /** Replacements for placeholders in the translation */
    replacements?: Record<string, string | number>;
    /** Fallback content if translation is not found */
    fallback?: ReactNode;
    /** HTML tag to wrap the translation */
    as?: keyof JSX.IntrinsicElements;
    /** Additional props to pass to the wrapper element */
    [key: string]: any;
}

interface PluralTranslationProps {
    /** Translation key */
    k: string;
    /** Count for pluralization */
    count: number;
    /** Replacements for placeholders in the translation */
    replacements?: Record<string, string | number>;
    /** Fallback content if translation is not found */
    fallback?: ReactNode;
    /** HTML tag to wrap the translation */
    as?: keyof JSX.IntrinsicElements;
    /** Additional props to pass to the wrapper element */
    [key: string]: any;
}

/**
 * Translation component for displaying translated text
 */
export function Trans({
    k,
    replacements = {},
    fallback,
    as: Component = 'span',
    ...props
}: TranslationProps) {
    const { t } = useLocalization();
    
    const translation = t(k, replacements);
    
    // If translation is the same as key and we have a fallback, use fallback
    const content = translation === k && fallback ? fallback : translation;
    
    return React.createElement(Component, props, content);
}

/**
 * Plural translation component for displaying pluralized text
 */
export function TransPlural({
    k,
    count,
    replacements = {},
    fallback,
    as: Component = 'span',
    ...props
}: PluralTranslationProps) {
    const { tChoice } = useLocalization();
    
    const translation = tChoice(k, count, replacements);
    
    // If translation is the same as key and we have a fallback, use fallback
    const content = translation === k && fallback ? fallback : translation;
    
    return React.createElement(Component, props, content);
}

/**
 * Higher-order component for providing translation context
 */
export function withTranslation<P extends object>(
    Component: React.ComponentType<P & { t: (key: string, replacements?: Record<string, string | number>) => string }>
) {
    return function WrappedComponent(props: P) {
        const { t } = useLocalization();
        return <Component {...props} t={t} />;
    };
}

/**
 * Hook for conditional translations based on conditions
 */
export function useConditionalTranslation() {
    const { t } = useLocalization();
    
    return {
        /**
         * Get translation based on condition
         */
        tIf: (condition: boolean, trueKey: string, falseKey: string, replacements?: Record<string, string | number>) => {
            return t(condition ? trueKey : falseKey, replacements);
        },
        
        /**
         * Get translation with optional suffix based on condition
         */
        tWithSuffix: (baseKey: string, condition: boolean, suffix: string, replacements?: Record<string, string | number>) => {
            const key = condition ? `${baseKey}.${suffix}` : baseKey;
            return t(key, replacements);
        },
    };
}

/**
 * Component for displaying formatted translations with HTML
 */
interface FormattedTransProps {
    /** Translation key */
    k: string;
    /** Replacements for placeholders in the translation */
    replacements?: Record<string, string | number>;
    /** Additional class names */
    className?: string;
    /** Whether to allow HTML in the translation */
    allowHtml?: boolean;
}

export function FormattedTrans({
    k,
    replacements = {},
    className,
    allowHtml = false,
}: FormattedTransProps) {
    const { t } = useLocalization();
    
    const translation = t(k, replacements);
    
    if (allowHtml) {
        return (
            <span
                className={className}
                dangerouslySetInnerHTML={{ __html: translation }}
            />
        );
    }
    
    return <span className={className}>{translation}</span>;
}

/**
 * Component for displaying translations with rich text formatting
 */
interface RichTransProps {
    /** Translation key */
    k: string;
    /** Components to replace placeholders */
    components?: Record<string, (content: string) => ReactNode>;
    /** Replacements for placeholders in the translation */
    replacements?: Record<string, string | number>;
    /** Additional class names */
    className?: string;
}

export function RichTrans({
    k,
    components = {},
    replacements = {},
    className,
}: RichTransProps) {
    const { t } = useLocalization();
    
    let translation = t(k, replacements);
    
    // Replace component placeholders
    Object.entries(components).forEach(([placeholder, component]) => {
        const regex = new RegExp(`<${placeholder}>(.*?)</${placeholder}>`, 'g');
        translation = translation.replace(regex, (match, content) => {
            // This is a simplified approach - in a real implementation,
            // you'd want to use a proper HTML parser
            return `__COMPONENT_${placeholder}_${content}__`;
        });
    });
    
    // For now, return simple text - in a full implementation,
    // you'd parse and render the components properly
    return <span className={className}>{translation}</span>;
}

// Export types for external use
export type { TranslationProps, PluralTranslationProps, FormattedTransProps, RichTransProps };