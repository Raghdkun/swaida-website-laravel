## 1. Laravel 12 with React Starter Kit & Inertia

- Use Laravel 12’s official React starter kit with Inertia.js for SPA-style full-stack apps without a separate API.
- Structure Laravel routes/controllers to return Inertia responses that hydrate React components with data.
- Keep React page-level components in `resources/js/pages` and separate reusable UI parts.
- Use Inertia features like partial reloads, deferred props, and state preservation to optimize performance.
## 2. Dashboard and Public Website Layouts

- Base admin/dashboard UI on built-in components; adjust and extend them within React for consistency.
- Create separate layout components (e.g., header, footer, sidebar) under `resources/js/layouts` for dashboard and public site.
- Reuse common UI components but maintain distinct layout trees for dashboard and public website.
- Manage global state with React Context or Zustand for user/session responsiveness.
- Use Inertia’s `<Head>` for dynamic SEO and meta within layouts.

---

## 3. Shadcn UI Components with Tailwind CSS Variables

- Use Shadcn UI components (headless, accessible React UI) styled with Tailwind CSS and Radix primitives.
- Override Shadcn design tokens using Tailwind `theme.extend` to customize colors, spacing, fonts.
- Wrap base Shadcn components inside custom reusable React components for business logic/UI variations.
- Organize in `resources/js/components/shadcn` and export via barrels for clean imports.

---

## 4. TypeScript and Clean Code

- Develop all React components in TypeScript (`.tsx`) with strict typing on props and state.
- Define shared types/interfaces in `resources/js/types` for API data and component props.
- Use best practices: `React.FC`, hooks with full TypeScript support, `React.memo` for performance.
- Setup ESLint and Prettier for consistent, clean, and documented code.

---

## 5. Advanced Laravel Techniques & Modern Practices

- Use CQRS or service classes to separate read/write business logic from controllers.
- Leverage Laravel Collections, Eloquent scopes, eager loading, and pagination for efficient queries.
- Format API responses with Laravel resources and transformers for consistency.
- Use Laravel Jobs/Queues for background processing and event broadcasting (Echo, WebSockets) for real-time features.
- Employ Inertia’s advanced form handling with `useForm` hook (optimistic updates, debounced validation).
- Implement policy-based authorization and layered middleware for security.
- Use Vite with advanced config for HMR and optimized asset bundling with React + TypeScript stack.