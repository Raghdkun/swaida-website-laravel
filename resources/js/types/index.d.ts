import { InertiaLinkProps } from '@inertiajs/react';
import { LucideIcon } from 'lucide-react';

export interface Auth {
    user: User;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    href: NonNullable<InertiaLinkProps['href']>;
    icon?: LucideIcon | null;
    isActive?: boolean;
}

export interface LocaleData {
    name: string;
    native: string;
    flag: string;
    direction: 'ltr' | 'rtl';
}

export interface LocalizationData {
    locale: string;
    availableLocales: string[];
    localeData: Record<string, LocaleData>;
    translations: Record<string, string>;
    fallbackLocale: string;
    direction: 'ltr' | 'rtl';
}

export interface SharedData {
    name: string;
    quote: { message: string; author: string };
    auth: Auth;
    sidebarOpen: boolean;
    localization: LocalizationData;
    [key: string]: unknown;
}

export interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    [key: string]: unknown; // This allows for additional properties...
}

export interface Category {
    id: number;
    name: string;
    description?: string;
}

export interface Tag {
    id: number;
    name: string;
}

export interface Article {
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
    primary_language?: string;
    featured_image?: string;
    featured_image_alt?: string;
    status: 'draft' | 'published' | 'archived';
    published_at: string | null;
    created_at: string;
    updated_at: string;
    user: User;
    category: Category;
    tags: Tag[];
}
