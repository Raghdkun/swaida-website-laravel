# Advanced Permissions and Roles System Implementation Plan

## Project Analysis

### Current State
The project is a Laravel 12 application with:
- **Frontend**: React with TypeScript, Inertia.js for SPA functionality
- **UI Framework**: Shadcn UI components with Tailwind CSS
- **Authentication**: Laravel Breeze-style authentication (login, register, password reset)
- **Dashboard**: Built-in dashboard with sidebar navigation
- **Current Features**: Articles, Categories, Media management, Translation system
- **Localization**: Multi-language support (English, Arabic) with RTL support
- **Database**: Standard Laravel user table with basic fields

### Current Navigation Structure
- Dashboard
- Articles Management
- Categories Management
- Media Management
- Translation Management (Groups & Translations)

## Advanced Permissions & Roles System Architecture

### 1. Database Schema Design

#### Core Tables

**roles table**
```sql
id (bigint, primary key)
name (string, unique) - e.g., 'super-admin', 'admin', 'editor', 'author'
display_name (string) - Human readable name
description (text, nullable)
color (string, nullable) - For UI display
is_system (boolean, default false) - System roles cannot be deleted
guard_name (string, default 'web')
created_at (timestamp)
updated_at (timestamp)
```

**permissions table**
```sql
id (bigint, primary key)
name (string, unique) - e.g., 'articles.create', 'users.delete'
display_name (string)
description (text, nullable)
module (string) - Group permissions by module (articles, users, etc.)
guard_name (string, default 'web')
created_at (timestamp)
updated_at (timestamp)
```

**role_has_permissions table**
```sql
permission_id (bigint, foreign key)
role_id (bigint, foreign key)
primary key (permission_id, role_id)
```

**model_has_permissions table**
```sql
permission_id (bigint, foreign key)
model_type (string) - Polymorphic relation
model_id (bigint) - Polymorphic relation
primary key (permission_id, model_id, model_type)
```

**model_has_roles table**
```sql
role_id (bigint, foreign key)
model_type (string) - Polymorphic relation
model_id (bigint) - Polymorphic relation
primary key (role_id, model_id, model_type)
```

#### Extended User Table
```sql
-- Add to existing users table migration
is_active (boolean, default true)
last_login_at (timestamp, nullable)
profile_photo_path (string, nullable)
timezone (string, default 'UTC')
locale (string, default 'en')
two_factor_secret (text, nullable)
two_factor_recovery_codes (text, nullable)
two_factor_confirmed_at (timestamp, nullable)
```

#### User Profiles Table
```sql
id (bigint, primary key)
user_id (bigint, foreign key, unique)
name_en (string, nullable) - English name
name_ar (string, nullable) - Arabic name
description_en (text, nullable) - English bio/description
description_ar (text, nullable) - Arabic bio/description
profile_image (string, nullable) - Profile image path
cover_image (string, nullable) - Cover/banner image path
phone (string, nullable)
website (string, nullable)
location_en (string, nullable) - Location in English
location_ar (string, nullable) - Location in Arabic
job_title_en (string, nullable) - Job title in English
job_title_ar (string, nullable) - Job title in Arabic
company_en (string, nullable) - Company name in English
company_ar (string, nullable) - Company name in Arabic
social_links (json, nullable) - Social media links
is_public (boolean, default true) - Profile visibility
is_verified (boolean, default false) - Verified profile badge
date_of_birth (date, nullable)
gender (enum: 'male', 'female', 'other', nullable)
show_email (boolean, default false) - Show email publicly
show_phone (boolean, default false) - Show phone publicly
created_at (timestamp)
updated_at (timestamp)
```

#### User Social Links Structure (JSON)
```json
{
  "twitter": "https://twitter.com/username",
  "instagram": "https://instagram.com/username",
  "facebook": "https://facebook.com/username",
  "linkedin": "https://linkedin.com/in/username",
  "youtube": "https://youtube.com/@username",
}
```

### 2. Permission Structure

#### Module-Based Permissions

**Users Module**
- `users.view` - View users list
- `users.create` - Create new users
- `users.edit` - Edit user details
- `users.delete` - Delete users
- `users.manage-roles` - Assign/remove roles
- `users.manage-permissions` - Direct permission assignment
- `users.impersonate` - Login as another user

**Roles Module**
- `roles.view` - View roles list
- `roles.create` - Create new roles
- `roles.edit` - Edit role details
- `roles.delete` - Delete roles (except system roles)
- `roles.assign` - Assign roles to users

**Permissions Module**
- `permissions.view` - View permissions list
- `permissions.create` - Create new permissions
- `permissions.edit` - Edit permission details
- `permissions.delete` - Delete permissions
- `permissions.assign` - Assign permissions to roles/users

**Articles Module**
- `articles.view` - View articles list
- `articles.view-own` - View only own articles
- `articles.create` - Create new articles
- `articles.edit` - Edit any article
- `articles.edit-own` - Edit only own articles
- `articles.delete` - Delete any article
- `articles.delete-own` - Delete only own articles
- `articles.publish` - Publish/unpublish articles
- `articles.manage-categories` - Manage article categories

**Categories Module**
- `categories.view` - View categories
- `categories.create` - Create categories
- `categories.edit` - Edit categories
- `categories.delete` - Delete categories

**Media Module**
- `media.view` - View media library
- `media.upload` - Upload new media
- `media.edit` - Edit media details
- `media.delete` - Delete media files

**Translations Module**
- `translations.view` - View translations
- `translations.create` - Create translations
- `translations.edit` - Edit translations
- `translations.delete` - Delete translations
- `translations.import` - Import translation files
- `translations.export` - Export translations

**System Module**
- `system.settings` - Access system settings
- `system.logs` - View system logs
- `system.maintenance` - Maintenance mode control
- `system.cache` - Cache management

**Profiles Module**
- `profiles.view` - View user profiles
- `profiles.view-own` - View own profile
- `profiles.edit` - Edit any user profile
- `profiles.edit-own` - Edit own profile
- `profiles.manage-privacy` - Manage profile privacy settings
- `profiles.verify` - Verify user profiles (add verified badge)
- `profiles.moderate` - Moderate profile content

### 3. Default Roles Structure

#### Super Admin
- **Description**: Full system access, cannot be restricted
- **Permissions**: All permissions (wildcard: `*`)
- **Characteristics**: 
  - System role (cannot be deleted)
  - Bypasses all permission checks
  - Can manage all other roles

#### Admin
- **Description**: Administrative access with some restrictions
- **Permissions**: All except system-level permissions
- **Cannot**: 
  - Delete super admin role
  - Remove super admin users
  - Access critical system settings

#### Editor
- **Description**: Content management focused role
- **Permissions**:
  - All article permissions
  - All category permissions
  - All media permissions
  - View users (limited)
  - All translation permissions

#### Author
- **Description**: Content creation with limited editing
- **Permissions**:
  - `articles.view-own`
  - `articles.create`
  - `articles.edit-own`
  - `articles.delete-own`
  - `media.view`
  - `media.upload`
  - `categories.view`
  - `profiles.view`
  - `profiles.edit-own`

#### Viewer
- **Description**: Read-only access
- **Permissions**:
  - `articles.view`
  - `categories.view`
  - `media.view`
  - `translations.view`
  - `profiles.view`
  - `profiles.view-own`

### 4. Backend Implementation

#### Models

**Role Model** (`app/Models/Role.php`)
```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\MorphToMany;

class Role extends Model
{
    protected $fillable = [
        'name',
        'display_name', 
        'description',
        'color',
        'is_system',
        'guard_name'
    ];

    protected $casts = [
        'is_system' => 'boolean'
    ];

    // Relationships
    public function permissions(): BelongsToMany
    public function users(): MorphToMany
    
    // Scopes
    public function scopeSystem($query)
    public function scopeCustom($query)
    
    // Methods
    public function givePermissionTo($permission)
    public function revokePermissionTo($permission)
    public function hasPermissionTo($permission): bool
    public function syncPermissions(array $permissions)
}
```

**Permission Model** (`app/Models/Permission.php`)
```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\MorphToMany;

class Permission extends Model
{
    protected $fillable = [
        'name',
        'display_name',
        'description', 
        'module',
        'guard_name'
    ];

    // Relationships
    public function roles(): BelongsToMany
    public function users(): MorphToMany
    
    // Scopes
    public function scopeForModule($query, $module)
    
    // Methods
    public static function getModules(): array
}
```

**Enhanced User Model** (`app/Models/User.php`)
```php
// Add traits and methods
use App\Traits\HasRoles;
use App\Traits\HasPermissions;

class User extends Authenticatable
{
    use HasRoles, HasPermissions;
    
    // Additional fillable fields
    protected $fillable = [
        'name',
        'email', 
        'password',
        'is_active',
        'timezone',
        'locale',
        'profile_photo_path'
    ];
    
    // Additional casts
    protected $casts = [
        'email_verified_at' => 'datetime',
        'last_login_at' => 'datetime',
        'two_factor_confirmed_at' => 'datetime',
        'is_active' => 'boolean',
        'password' => 'hashed',
    ];
    
    // Relationships
    public function profile()
    {
        return $this->hasOne(UserProfile::class);
    }
    
    public function articles()
    {
        return $this->hasMany(Article::class, 'author_id');
    }
    
    public function recentArticles($limit = 5)
    {
        return $this->articles()
            ->published()
            ->latest('published_at')
            ->limit($limit);
    }
    
    // Helper methods
    public function getDisplayName($locale = null)
    {
        $locale = $locale ?? app()->getLocale();
        
        if ($this->profile) {
            $nameField = "name_{$locale}";
            return $this->profile->$nameField ?? $this->name;
        }
        
        return $this->name;
    }
    
    public function getProfileImage()
    {
        return $this->profile?->profile_image ?? $this->profile_photo_path;
    }
    
    // Permission methods will be provided by traits
}
```

**UserProfile Model** (`app/Models/UserProfile.php`)
```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UserProfile extends Model
{
    protected $fillable = [
        'user_id',
        'name_en',
        'name_ar', 
        'description_en',
        'description_ar',
        'profile_image',
        'cover_image',
        'phone',
        'website',
        'location_en',
        'location_ar',
        'job_title_en',
        'job_title_ar',
        'social_links',
        'is_public',
        'is_verified',
        'date_of_birth',
        'gender',
        'show_email',
        'show_phone'
    ];
    
    protected $casts = [
        'social_links' => 'array',
        'is_public' => 'boolean',
        'is_verified' => 'boolean',
        'show_email' => 'boolean',
        'show_phone' => 'boolean',
        'date_of_birth' => 'date'
    ];
    
    // Relationships
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
    
    // Helper methods
    public function getName($locale = null)
    {
        $locale = $locale ?? app()->getLocale();
        $nameField = "name_{$locale}";
        return $this->$nameField ?? $this->user->name;
    }
    
    public function getDescription($locale = null)
    {
        $locale = $locale ?? app()->getLocale();
        $descField = "description_{$locale}";
        return $this->$descField;
    }
    
    public function getLocation($locale = null)
    {
        $locale = $locale ?? app()->getLocale();
        $locationField = "location_{$locale}";
        return $this->$locationField;
    }
    
    public function getJobTitle($locale = null)
    {
        $locale = $locale ?? app()->getLocale();
        $jobField = "job_title_{$locale}";
        return $this->$jobField;
    }
    
    public function getCompany($locale = null)
    {
        $locale = $locale ?? app()->getLocale();
        $companyField = "company_{$locale}";
        return $this->$companyField;
    }
    
    public function getSocialLink($platform)
    {
        return $this->social_links[$platform] ?? null;
    }
    
    public function hasSocialLinks()
    {
        return !empty($this->social_links);
    }
}
```

#### Traits

**HasRoles Trait** (`app/Traits/HasRoles.php`)
```php
<?php

namespace App\Traits;

trait HasRoles
{
    public function roles()
    public function assignRole($role)
    public function removeRole($role) 
    public function syncRoles(array $roles)
    public function hasRole($role): bool
    public function hasAnyRole(array $roles): bool
    public function hasAllRoles(array $roles): bool
    public function getRoleNames(): Collection
}
```

**HasPermissions Trait** (`app/Traits/HasPermissions.php`)
```php
<?php

namespace App\Traits;

trait HasPermissions 
{
    public function permissions()
    public function givePermissionTo($permission)
    public function revokePermissionTo($permission)
    public function syncPermissions(array $permissions)
    public function hasPermissionTo($permission): bool
    public function hasAnyPermission(array $permissions): bool
    public function hasAllPermissions(array $permissions): bool
    public function getPermissionNames(): Collection
    public function getAllPermissions(): Collection // Via roles + direct
}
```

#### Services

**PermissionService** (`app/Services/PermissionService.php`)
```php
<?php

namespace App\Services;

class PermissionService
{
    public function createRole(array $data): Role
    public function updateRole(Role $role, array $data): Role
    public function deleteRole(Role $role): bool
    public function assignRoleToUser(User $user, $role): void
    public function removeRoleFromUser(User $user, $role): void
    public function syncUserRoles(User $user, array $roles): void
    public function createPermission(array $data): Permission
    public function syncRolePermissions(Role $role, array $permissions): void
    public function getUserPermissions(User $user): Collection
    public function checkUserPermission(User $user, string $permission): bool
}
```

**ProfileService** (`app/Services/ProfileService.php`)
```php
<?php

namespace App\Services;

use App\Models\User;
use App\Models\UserProfile;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Intervention\Image\Facades\Image;

class ProfileService
{
    public function updateProfile(User $user, array $data): UserProfile
    {
        $profile = $user->profile ?? new UserProfile(['user_id' => $user->id]);
        
        $profile->fill($data);
        $profile->save();
        
        return $profile;
    }
    
    public function uploadProfileImage(UploadedFile $file, string $type, User $user): string
    {
        $directory = "profiles/{$user->id}";
        $filename = $type . '_' . time() . '.' . $file->getClientOriginalExtension();
        $path = "{$directory}/{$filename}";
        
        // Resize image based on type
        $image = Image::make($file);
        
        if ($type === 'profile') {
            $image->fit(400, 400); // Square profile image
        } else {
            $image->fit(1200, 400); // Cover image
        }
        
        Storage::disk('public')->put($path, $image->encode());
        
        // Update profile
        $profile = $user->profile ?? $user->profile()->create([]);
        $fieldName = $type === 'profile' ? 'profile_image' : 'cover_image';
        
        // Delete old image
        if ($profile->$fieldName) {
            Storage::disk('public')->delete($profile->$fieldName);
        }
        
        $profile->update([$fieldName => $path]);
        
        return $path;
    }
    
    public function verifyProfile(User $user): void
    {
        $profile = $user->profile ?? $user->profile()->create([]);
        $profile->update(['is_verified' => true]);
    }
    
    public function unverifyProfile(User $user): void
    {
        $user->profile?->update(['is_verified' => false]);
    }
    
    public function toggleProfilePrivacy(User $user): void
    {
        $profile = $user->profile ?? $user->profile()->create([]);
        $profile->update(['is_public' => !$profile->is_public]);
    }
    
    public function getSocialPlatforms(): array
    {
        return [
            'twitter' => [
                'name' => 'Twitter/X',
                'icon' => 'twitter',
                'placeholder' => 'https://twitter.com/username'
            ],
            'instagram' => [
                'name' => 'Instagram',
                'icon' => 'instagram',
                'placeholder' => 'https://instagram.com/username'
            ],
            'facebook' => [
                'name' => 'Facebook',
                'icon' => 'facebook',
                'placeholder' => 'https://facebook.com/username'
            ],
            'linkedin' => [
                'name' => 'LinkedIn',
                'icon' => 'linkedin',
                'placeholder' => 'https://linkedin.com/in/username'
            ],
            'youtube' => [
                'name' => 'YouTube',
                'icon' => 'youtube',
                'placeholder' => 'https://youtube.com/@username'
            ],
            'tiktok' => [
                'name' => 'TikTok',
                'icon' => 'tiktok',
                'placeholder' => 'https://tiktok.com/@username'
            ],
            'github' => [
                'name' => 'GitHub',
                'icon' => 'github',
                'placeholder' => 'https://github.com/username'
            ],
            'behance' => [
                'name' => 'Behance',
                'icon' => 'behance',
                'placeholder' => 'https://behance.net/username'
            ],
            'dribbble' => [
                'name' => 'Dribbble',
                'icon' => 'dribbble',
                'placeholder' => 'https://dribbble.com/username'
            ]
        ];
    }
    
    public function getProfileStats(User $user): array
    {
        return [
            'articles_count' => $user->articles()->published()->count(),
            'total_views' => $user->articles()->sum('views_count'),
            'profile_views' => $user->profile?->views_count ?? 0,
            'joined_date' => $user->created_at,
            'last_activity' => $user->last_login_at ?? $user->updated_at
        ];
    }
}
```

#### Middleware

**RoleMiddleware** (`app/Http/Middleware/RoleMiddleware.php`)
```php
<?php

namespace App\Http\Middleware;

class RoleMiddleware
{
    public function handle($request, Closure $next, ...$roles)
    {
        if (!auth()->check()) {
            return redirect()->route('login');
        }
        
        if (!auth()->user()->hasAnyRole($roles)) {
            abort(403, 'Insufficient permissions.');
        }
        
        return $next($request);
    }
}
```

**PermissionMiddleware** (`app/Http/Middleware/PermissionMiddleware.php`)
```php
<?php

namespace App\Http\Middleware;

class PermissionMiddleware
{
    public function handle($request, Closure $next, ...$permissions)
    {
        if (!auth()->check()) {
            return redirect()->route('login');
        }
        
        if (!auth()->user()->hasAnyPermission($permissions)) {
            abort(403, 'Insufficient permissions.');
        }
        
        return $next($request);
    }
}
```

#### Controllers

**UserController** (`app/Http/Controllers/Admin/UserController.php`)
```php
<?php

namespace App\Http\Controllers\Admin;

class UserController extends Controller
{
    public function __construct()
    {
        $this->middleware('permission:users.view')->only(['index', 'show']);
        $this->middleware('permission:users.create')->only(['create', 'store']);
        $this->middleware('permission:users.edit')->only(['edit', 'update']);
        $this->middleware('permission:users.delete')->only(['destroy']);
    }
    
    public function index(): Response
    public function create(): Response
    public function store(StoreUserRequest $request): RedirectResponse
    public function show(User $user): Response
    public function edit(User $user): Response
    public function update(UpdateUserRequest $request, User $user): RedirectResponse
    public function destroy(User $user): RedirectResponse
    public function assignRole(AssignRoleRequest $request, User $user): RedirectResponse
    public function removeRole(RemoveRoleRequest $request, User $user): RedirectResponse
}
```

**RoleController** (`app/Http/Controllers/Admin/RoleController.php`)
```php
<?php

namespace App\Http\Controllers\Admin;

class RoleController extends Controller
{
    public function __construct()
    {
        $this->middleware('permission:roles.view')->only(['index', 'show']);
        $this->middleware('permission:roles.create')->only(['create', 'store']);
        $this->middleware('permission:roles.edit')->only(['edit', 'update']);
        $this->middleware('permission:roles.delete')->only(['destroy']);
    }
    
    public function index(): Response
    public function create(): Response
    public function store(StoreRoleRequest $request): RedirectResponse
    public function show(Role $role): Response
    public function edit(Role $role): Response
    public function update(UpdateRoleRequest $request, Role $role): RedirectResponse
    public function destroy(Role $role): RedirectResponse
    public function permissions(Role $role): Response
    public function syncPermissions(SyncPermissionsRequest $request, Role $role): RedirectResponse
}
```

**PermissionController** (`app/Http/Controllers/Admin/PermissionController.php`)
```php
<?php

namespace App\Http\Controllers\Admin;

class PermissionController extends Controller
{
    public function __construct()
    {
        $this->middleware('permission:permissions.view')->only(['index', 'show']);
        $this->middleware('permission:permissions.create')->only(['create', 'store']);
        $this->middleware('permission:permissions.edit')->only(['edit', 'update']);
        $this->middleware('permission:permissions.delete')->only(['destroy']);
    }
    
    public function index(): Response
    public function create(): Response
    public function store(StorePermissionRequest $request): RedirectResponse
    public function show(Permission $permission): Response
    public function edit(Permission $permission): Response
    public function update(UpdatePermissionRequest $request, Permission $permission): RedirectResponse
    public function destroy(Permission $permission): RedirectResponse
}
```

**ProfileController** (`app/Http/Controllers/ProfileController.php`)
```php
<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateProfileRequest;
use App\Models\User;
use App\Services\ProfileService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    public function __construct(private ProfileService $profileService)
    {
        $this->middleware('auth');
    }
    
    public function show(User $user): Response
    {
        $this->authorize('view', $user);
        
        $user->load(['profile', 'recentArticles' => function ($query) {
            $query->with(['media', 'categories'])->limit(6);
        }]);
        
        return Inertia::render('Profile/Show', [
            'user' => $user,
            'canEdit' => auth()->user()->can('update', $user),
            'isOwnProfile' => auth()->id() === $user->id
        ]);
    }
    
    public function edit(User $user): Response
    {
        $this->authorize('update', $user);
        
        $user->load('profile');
        
        return Inertia::render('Profile/Edit', [
            'user' => $user,
            'socialPlatforms' => $this->profileService->getSocialPlatforms()
        ]);
    }
    
    public function update(UpdateProfileRequest $request, User $user): RedirectResponse
    {
        $this->authorize('update', $user);
        
        $this->profileService->updateProfile($user, $request->validated());
        
        return redirect()->route('profile.show', $user)
            ->with('success', __('Profile updated successfully.'));
    }
    
    public function uploadImage(Request $request, User $user): RedirectResponse
    {
        $this->authorize('update', $user);
        
        $request->validate([
            'image' => 'required|image|mimes:jpeg,png,jpg,gif|max:2048',
            'type' => 'required|in:profile,cover'
        ]);
        
        $imagePath = $this->profileService->uploadProfileImage(
            $request->file('image'),
            $request->type,
            $user
        );
        
        return back()->with('success', __('Image uploaded successfully.'));
    }
    
    public function togglePrivacy(User $user): RedirectResponse
    {
        $this->authorize('update', $user);
        
        $this->profileService->toggleProfilePrivacy($user);
        
        return back()->with('success', __('Privacy settings updated.'));
    }
}
```

**Admin ProfileController** (`app/Http/Controllers/Admin/ProfileController.php`)
```php
<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\ProfileService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    public function __construct(private ProfileService $profileService)
    {
        $this->middleware('permission:profiles.view')->only(['index']);
        $this->middleware('permission:profiles.verify')->only(['verify', 'unverify']);
        $this->middleware('permission:profiles.moderate')->only(['moderate']);
    }
    
    public function index(): Response
    {
        $profiles = User::with(['profile', 'roles'])
            ->whereHas('profile')
            ->when(request('search'), function ($query, $search) {
                $query->where('name', 'like', "%{$search}%")
                    ->orWhereHas('profile', function ($q) use ($search) {
                        $q->where('name_en', 'like', "%{$search}%")
                          ->orWhere('name_ar', 'like', "%{$search}%");
                    });
            })
            ->when(request('verified'), function ($query, $verified) {
                $query->whereHas('profile', function ($q) use ($verified) {
                    $q->where('is_verified', $verified === 'true');
                });
            })
            ->paginate(20);
            
        return Inertia::render('Admin/Profiles/Index', [
            'profiles' => $profiles,
            'filters' => request()->only(['search', 'verified'])
        ]);
    }
    
    public function verify(User $user): RedirectResponse
    {
        $this->profileService->verifyProfile($user);
        
        return back()->with('success', __('Profile verified successfully.'));
    }
    
    public function unverify(User $user): RedirectResponse
    {
        $this->profileService->unverifyProfile($user);
        
        return back()->with('success', __('Profile verification removed.'));
    }
}
```

#### Form Requests

**StoreUserRequest** (`app/Http/Requests/Admin/StoreUserRequest.php`)
**UpdateUserRequest** (`app/Http/Requests/Admin/UpdateUserRequest.php`)
**StoreRoleRequest** (`app/Http/Requests/Admin/StoreRoleRequest.php`)
**UpdateRoleRequest** (`app/Http/Requests/Admin/UpdateRoleRequest.php`)
**StorePermissionRequest** (`app/Http/Requests/Admin/StorePermissionRequest.php`)
**UpdatePermissionRequest** (`app/Http/Requests/Admin/UpdatePermissionRequest.php`)

**UpdateProfileRequest** (`app/Http/Requests/UpdateProfileRequest.php`)
```php
<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Authorization handled in controller
    }
    
    public function rules(): array
    {
        return [
            'name_en' => 'nullable|string|max:255',
            'name_ar' => 'nullable|string|max:255',
            'description_en' => 'nullable|string|max:1000',
            'description_ar' => 'nullable|string|max:1000',
            'phone' => 'nullable|string|max:20',
            'website' => 'nullable|url|max:255',
            'location_en' => 'nullable|string|max:255',
            'location_ar' => 'nullable|string|max:255',
            'job_title_en' => 'nullable|string|max:255',
            'job_title_ar' => 'nullable|string|max:255',
            'company_en' => 'nullable|string|max:255',
            'company_ar' => 'nullable|string|max:255',
            'date_of_birth' => 'nullable|date|before:today',
            'gender' => ['nullable', Rule::in(['male', 'female', 'other'])],
            'show_email' => 'boolean',
            'show_phone' => 'boolean',
            'is_public' => 'boolean',
            'social_links' => 'nullable|array',
            'social_links.twitter' => 'nullable|url',
            'social_links.instagram' => 'nullable|url',
            'social_links.facebook' => 'nullable|url',
            'social_links.linkedin' => 'nullable|url',
            'social_links.youtube' => 'nullable|url',
            'social_links.tiktok' => 'nullable|url',
            'social_links.github' => 'nullable|url',
            'social_links.behance' => 'nullable|url',
            'social_links.dribbble' => 'nullable|url',
        ];
    }
    
    public function messages(): array
    {
        return [
            'website.url' => 'Please enter a valid website URL.',
            'date_of_birth.before' => 'Date of birth must be in the past.',
            'social_links.*.url' => 'Please enter a valid URL for social media links.',
        ];
    }
}
```

#### Policies

**UserPolicy** (`app/Policies/UserPolicy.php`)
```php
<?php

namespace App\Policies;

class UserPolicy
{
    public function viewAny(User $user): bool
    public function view(User $user, User $model): bool
    public function create(User $user): bool
    public function update(User $user, User $model): bool
    public function delete(User $user, User $model): bool
    public function assignRole(User $user, User $model): bool
    public function removeRole(User $user, User $model): bool
}
```

### 5. Frontend Implementation

#### TypeScript Types

**types/permissions.d.ts**
```typescript
export interface Role {
    id: number;
    name: string;
    display_name: string;
    description?: string;
    color?: string;
    is_system: boolean;
    guard_name: string;
    permissions?: Permission[];
    users_count?: number;
    created_at: string;
    updated_at: string;
}

export interface Permission {
    id: number;
    name: string;
    display_name: string;
    description?: string;
    module: string;
    guard_name: string;
    created_at: string;
    updated_at: string;
}

export interface UserWithRoles extends User {
    roles: Role[];
    permissions: Permission[];
    all_permissions: Permission[];
    is_active: boolean;
    last_login_at?: string;
    timezone: string;
    locale: string;
    profile?: UserProfile;
    recent_articles?: Article[];
}

export interface UserProfile {
    id: number;
    user_id: number;
    name_en?: string;
    name_ar?: string;
    description_en?: string;
    description_ar?: string;
    profile_image?: string;
    cover_image?: string;
    phone?: string;
    website?: string;
    location_en?: string;
    location_ar?: string;
    job_title_en?: string;
    job_title_ar?: string;
    company_en?: string;
    company_ar?: string;
    date_of_birth?: string;
    gender?: 'male' | 'female' | 'other';
    social_links?: SocialLinks;
    is_verified: boolean;
    is_public: boolean;
    show_email: boolean;
    show_phone: boolean;
    views_count: number;
    created_at: string;
    updated_at: string;
}

export interface SocialLinks {
    twitter?: string;
    instagram?: string;
    facebook?: string;
    linkedin?: string;
    youtube?: string;
    tiktok?: string;
    github?: string;
    behance?: string;
    dribbble?: string;
}

export interface SocialPlatform {
    name: string;
    icon: string;
    placeholder: string;
}

export interface ProfileStats {
    articles_count: number;
    total_views: number;
    profile_views: number;
    joined_date: string;
    last_activity: string;
}

export interface PermissionModule {
    name: string;
    permissions: Permission[];
}

export interface Article {
    id: number;
    title: string;
    slug: string;
    excerpt?: string;
    content: string;
    featured_image?: string;
    status: 'draft' | 'published' | 'archived';
    published_at?: string;
    views_count: number;
    author: UserWithRoles;
    categories: Category[];
    created_at: string;
    updated_at: string;
}

export interface Category {
    id: number;
    name: string;
    slug: string;
    description?: string;
    created_at: string;
    updated_at: string;
}
```

#### React Components

**User Management Pages**

1. **Users List** (`resources/js/pages/admin/users/index.tsx`)
   - DataTable with search, filter, pagination
   - Role badges
   - Status indicators (active/inactive)
   - Bulk actions (activate/deactivate, assign roles)
   - Export functionality

2. **User Create/Edit** (`resources/js/pages/admin/users/create.tsx`, `edit.tsx`)
   - User form with validation
   - Role assignment interface
   - Direct permission assignment
   - Profile photo upload
   - Account status toggle

3. **User Profile** (`resources/js/pages/admin/users/show.tsx`)
   - User details display
   - Role and permission overview
   - Activity log
   - Quick actions

**Role Management Pages**

1. **Roles List** (`resources/js/pages/admin/roles/index.tsx`)
   - Role cards with color coding
   - Permission count display
   - User count per role
   - System role indicators

2. **Role Create/Edit** (`resources/js/pages/admin/roles/create.tsx`, `edit.tsx`)
   - Role form with validation
   - Color picker for role identification
   - Permission assignment interface (grouped by module)
   - Preview of role capabilities

3. **Role Permissions** (`resources/js/pages/admin/roles/permissions.tsx`)
   - Module-based permission tree
   - Bulk select/deselect
   - Permission search and filter
   - Visual permission hierarchy

**Permission Management Pages**

1. **Permissions List** (`resources/js/pages/admin/permissions/index.tsx`)
   - Grouped by modules
   - Search and filter functionality
   - Usage statistics (which roles have this permission)

2. **Permission Create/Edit** (`resources/js/pages/admin/permissions/create.tsx`, `edit.tsx`)
   - Permission form with validation
   - Module selection
   - Description and naming guidelines

**Profile Management Pages**

1. **Profile Show** (`resources/js/pages/profile/show.tsx`)
   - User profile display with cover and profile images
   - Multilingual name and description display
   - Social media links with icons
   - Contact information (respecting privacy settings)
   - Recent articles grid
   - Profile statistics
   - Edit button for own profile
   - Verification badge for verified profiles

2. **Profile Edit** (`resources/js/pages/profile/edit.tsx`)
   - Tabbed interface for different sections:
     - Basic Information (names, descriptions, contact)
     - Images (profile and cover photo upload)
     - Social Media (all platform links)
     - Privacy Settings (public/private, show email/phone)
   - Real-time preview
   - Form validation with multilingual support
   - Image cropping functionality

3. **Admin Profiles List** (`resources/js/pages/admin/profiles/index.tsx`)
   - DataTable with profile information
   - Search by name (Arabic/English)
   - Filter by verification status
   - Bulk verification actions
   - Profile moderation tools
   - Quick view profile modal

**Profile Components**

1. **ProfileCard** (`resources/js/components/profile/ProfileCard.tsx`)
```typescript
interface ProfileCardProps {
    user: UserWithRoles;
    showActions?: boolean;
    compact?: boolean;
}

export function ProfileCard({ user, showActions = false, compact = false }: ProfileCardProps) {
    const { t } = useTranslation();
    const locale = usePage().props.locale;
    
    const displayName = user.profile?.name_en || user.profile?.name_ar || user.name;
    const description = locale === 'ar' ? user.profile?.description_ar : user.profile?.description_en;
    
    return (
        <Card className={cn("overflow-hidden", compact ? "h-48" : "h-64")}>
            {/* Cover Image */}
            <div className="relative h-20 bg-gradient-to-r from-blue-500 to-purple-600">
                {user.profile?.cover_image && (
                    <img 
                        src={`/storage/${user.profile.cover_image}`} 
                        alt="Cover" 
                        className="w-full h-full object-cover"
                    />
                )}
                {user.profile?.is_verified && (
                    <Badge className="absolute top-2 right-2" variant="secondary">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        {t('profile.verified')}
                    </Badge>
                )}
            </div>
            
            {/* Profile Content */}
            <div className="p-4 -mt-8 relative">
                <Avatar className="w-16 h-16 border-4 border-white mb-3">
                    <AvatarImage src={user.profile?.profile_image ? `/storage/${user.profile.profile_image}` : undefined} />
                    <AvatarFallback>{displayName.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                
                <h3 className="font-semibold text-lg">{displayName}</h3>
                
                {user.profile?.job_title_en && (
                    <p className="text-sm text-muted-foreground">
                        {locale === 'ar' ? user.profile.job_title_ar : user.profile.job_title_en}
                        {user.profile.company_en && (
                            <span> @ {locale === 'ar' ? user.profile.company_ar : user.profile.company_en}</span>
                        )}
                    </p>
                )}
                
                {description && (
                    <p className="text-sm mt-2 line-clamp-2">{description}</p>
                )}
                
                {/* Social Links */}
                {user.profile?.social_links && (
                    <div className="flex gap-2 mt-3">
                        {Object.entries(user.profile.social_links).map(([platform, url]) => (
                            url && (
                                <Button key={platform} variant="ghost" size="sm" asChild>
                                    <a href={url} target="_blank" rel="noopener noreferrer">
                                        <SocialIcon platform={platform} className="w-4 h-4" />
                                    </a>
                                </Button>
                            )
                        ))}
                    </div>
                )}
                
                {showActions && (
                    <div className="flex gap-2 mt-4">
                        <Button variant="outline" size="sm" asChild>
                            <Link href={route('profile.show', user.id)}>
                                {t('profile.view')}
                            </Link>
                        </Button>
                        {auth.user?.can('update', user) && (
                            <Button variant="outline" size="sm" asChild>
                                <Link href={route('profile.edit', user.id)}>
                                    {t('profile.edit')}
                                </Link>
                            </Button>
                        )}
                    </div>
                )}
            </div>
        </Card>
    );
}
```

2. **SocialLinksForm** (`resources/js/components/profile/SocialLinksForm.tsx`)
```typescript
interface SocialLinksFormProps {
    socialLinks: SocialLinks;
    socialPlatforms: Record<string, SocialPlatform>;
    onChange: (links: SocialLinks) => void;
}

export function SocialLinksForm({ socialLinks, socialPlatforms, onChange }: SocialLinksFormProps) {
    const { t } = useTranslation();
    
    const handleLinkChange = (platform: string, url: string) => {
        onChange({
            ...socialLinks,
            [platform]: url || undefined
        });
    };
    
    return (
        <div className="space-y-4">
            <h3 className="text-lg font-semibold">{t('profile.social_links')}</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(socialPlatforms).map(([key, platform]) => (
                    <div key={key} className="space-y-2">
                        <Label htmlFor={`social-${key}`} className="flex items-center gap-2">
                            <SocialIcon platform={key} className="w-4 h-4" />
                            {platform.name}
                        </Label>
                        <Input
                            id={`social-${key}`}
                            type="url"
                            placeholder={platform.placeholder}
                            value={socialLinks[key as keyof SocialLinks] || ''}
                            onChange={(e) => handleLinkChange(key, e.target.value)}
                        />
                    </div>
                ))}
            </div>
        </div>
    );
}
```

3. **ProfileImageUpload** (`resources/js/components/profile/ProfileImageUpload.tsx`)
```typescript
interface ProfileImageUploadProps {
    type: 'profile' | 'cover';
    currentImage?: string;
    onUpload: (file: File) => void;
    className?: string;
}

export function ProfileImageUpload({ type, currentImage, onUpload, className }: ProfileImageUploadProps) {
    const { t } = useTranslation();
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    const handleFileSelect = (file: File) => {
        if (file.type.startsWith('image/')) {
            onUpload(file);
        }
    };
    
    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        
        const file = e.dataTransfer.files[0];
        if (file) handleFileSelect(file);
    };
    
    const aspectRatio = type === 'profile' ? 'aspect-square' : 'aspect-[3/1]';
    const dimensions = type === 'profile' ? '400x400' : '1200x400';
    
    return (
        <div className={cn("space-y-4", className)}>
            <Label>{t(`profile.${type}_image`)}</Label>
            
            <div
                className={cn(
                    "border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors",
                    aspectRatio,
                    isDragging ? "border-primary bg-primary/5" : "border-muted-foreground/25 hover:border-primary/50"
                )}
                onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
            >
                {currentImage ? (
                    <div className="relative w-full h-full">
                        <img 
                            src={`/storage/${currentImage}`} 
                            alt={t(`profile.${type}_image`)} 
                            className="w-full h-full object-cover rounded"
                        />
                        <div className="absolute inset-0 bg-black/50 opacity-0 hover:opacity-100 transition-opacity rounded flex items-center justify-center">
                            <p className="text-white text-sm">{t('profile.change_image')}</p>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center h-full">
                        <Upload className="w-8 h-8 text-muted-foreground mb-2" />
                        <p className="text-sm text-muted-foreground">
                            {t('profile.upload_image_hint', { dimensions })}
                        </p>
                    </div>
                )}
            </div>
            
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileSelect(file);
                }}
            />
        </div>
    );
}
```

4. **RecentArticles** (`resources/js/components/profile/RecentArticles.tsx`)
```typescript
interface RecentArticlesProps {
    articles: Article[];
    showAuthor?: boolean;
}

export function RecentArticles({ articles, showAuthor = false }: RecentArticlesProps) {
    const { t } = useTranslation();
    
    if (articles.length === 0) {
        return (
            <div className="text-center py-8">
                <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">{t('profile.no_articles')}</p>
            </div>
        );
    }
    
    return (
        <div className="space-y-4">
            <h3 className="text-lg font-semibold">{t('profile.recent_articles')}</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {articles.map((article) => (
                    <Card key={article.id} className="overflow-hidden hover:shadow-md transition-shadow">
                        {article.featured_image && (
                            <div className="aspect-video overflow-hidden">
                                <img 
                                    src={`/storage/${article.featured_image}`} 
                                    alt={article.title}
                                    className="w-full h-full object-cover hover:scale-105 transition-transform"
                                />
                            </div>
                        )}
                        
                        <div className="p-4">
                            <h4 className="font-semibold line-clamp-2 mb-2">
                                <Link 
                                    href={route('articles.show', article.slug)}
                                    className="hover:text-primary transition-colors"
                                >
                                    {article.title}
                                </Link>
                            </h4>
                            
                            {article.excerpt && (
                                <p className="text-sm text-muted-foreground line-clamp-3 mb-3">
                                    {article.excerpt}
                                </p>
                            )}
                            
                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                                <div className="flex items-center gap-2">
                                    {showAuthor && (
                                        <span>{article.author.name}</span>
                                    )}
                                    <span>{formatDate(article.published_at || article.created_at)}</span>
                                </div>
                                
                                <div className="flex items-center gap-1">
                                    <Eye className="w-3 h-3" />
                                    <span>{article.views_count}</span>
                                </div>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    );
}
```

#### Reusable Components

**Permission Components**

1. **PermissionGuard** (`resources/js/components/permissions/PermissionGuard.tsx`)
```typescript
interface PermissionGuardProps {
    permission: string | string[];
    fallback?: React.ReactNode;
    children: React.ReactNode;
}

export function PermissionGuard({ permission, fallback, children }: PermissionGuardProps) {
    const { user } = usePage<SharedData>().props.auth;
    
    if (!hasPermission(user, permission)) {
        return fallback || null;
    }
    
    return <>{children}</>;
}
```

2. **RoleGuard** (`resources/js/components/permissions/RoleGuard.tsx`)
```typescript
interface RoleGuardProps {
    role: string | string[];
    fallback?: React.ReactNode;
    children: React.ReactNode;
}

export function RoleGuard({ role, fallback, children }: RoleGuardProps) {
    const { user } = usePage<SharedData>().props.auth;
    
    if (!hasRole(user, role)) {
        return fallback || null;
    }
    
    return <>{children}</>;
}
```

3. **PermissionSelect** (`resources/js/components/permissions/PermissionSelect.tsx`)
   - Multi-select component for permissions
   - Grouped by modules
   - Search functionality
   - Select all/none per module

4. **RoleSelect** (`resources/js/components/permissions/RoleSelect.tsx`)
   - Multi-select component for roles
   - Color-coded role badges
   - Role descriptions on hover

5. **UserRoleBadges** (`resources/js/components/permissions/UserRoleBadges.tsx`)
   - Display user roles as colored badges
   - Clickable for role details
   - Responsive design

#### Utility Functions

**Permission Helpers** (`resources/js/lib/permissions.ts`)
```typescript
export function hasPermission(user: UserWithRoles, permission: string | string[]): boolean {
    if (!user || !user.all_permissions) return false;
    
    const permissions = Array.isArray(permission) ? permission : [permission];
    return permissions.some(p => 
        user.all_permissions.some(userPerm => userPerm.name === p)
    );
}

export function hasRole(user: UserWithRoles, role: string | string[]): boolean {
    if (!user || !user.roles) return false;
    
    const roles = Array.isArray(role) ? role : [role];
    return roles.some(r => 
        user.roles.some(userRole => userRole.name === r)
    );
}

export function hasAnyPermission(user: UserWithRoles, permissions: string[]): boolean {
    return permissions.some(permission => hasPermission(user, permission));
}

export function hasAllPermissions(user: UserWithRoles, permissions: string[]): boolean {
    return permissions.every(permission => hasPermission(user, permission));
}

export function isSuperAdmin(user: UserWithRoles): boolean {
    return hasRole(user, 'super-admin');
}

export function canManageUser(currentUser: UserWithRoles, targetUser: UserWithRoles): boolean {
    // Super admin can manage anyone
    if (isSuperAdmin(currentUser)) return true;
    
    // Cannot manage super admin
    if (isSuperAdmin(targetUser)) return false;
    
    // Check if user has permission to manage users
    return hasPermission(currentUser, 'users.edit');
}
```

**Profile Helpers** (`resources/js/lib/profile.ts`)
```typescript
export function getDisplayName(user: UserWithRoles, locale: string = 'en'): string {
    if (!user.profile) return user.name;
    
    if (locale === 'ar' && user.profile.name_ar) {
        return user.profile.name_ar;
    }
    
    return user.profile.name_en || user.profile.name_ar || user.name;
}

export function getProfileDescription(user: UserWithRoles, locale: string = 'en'): string | null {
    if (!user.profile) return null;
    
    if (locale === 'ar' && user.profile.description_ar) {
        return user.profile.description_ar;
    }
    
    return user.profile.description_en || user.profile.description_ar || null;
}

export function getJobTitle(user: UserWithRoles, locale: string = 'en'): string | null {
    if (!user.profile) return null;
    
    if (locale === 'ar' && user.profile.job_title_ar) {
        return user.profile.job_title_ar;
    }
    
    return user.profile.job_title_en || user.profile.job_title_ar || null;
}

export function getCompanyName(user: UserWithRoles, locale: string = 'en'): string | null {
    if (!user.profile) return null;
    
    if (locale === 'ar' && user.profile.company_ar) {
        return user.profile.company_ar;
    }
    
    return user.profile.company_en || user.profile.company_ar || null;
}

export function getLocation(user: UserWithRoles, locale: string = 'en'): string | null {
    if (!user.profile) return null;
    
    if (locale === 'ar' && user.profile.location_ar) {
        return user.profile.location_ar;
    }
    
    return user.profile.location_en || user.profile.location_ar || null;
}

export function getProfileImageUrl(user: UserWithRoles): string | null {
    if (!user.profile?.profile_image) return null;
    return `/storage/${user.profile.profile_image}`;
}

export function getCoverImageUrl(user: UserWithRoles): string | null {
    if (!user.profile?.cover_image) return null;
    return `/storage/${user.profile.cover_image}`;
}

export function getSocialLinks(user: UserWithRoles): Array<{ platform: string; url: string; icon: string }> {
    if (!user.profile?.social_links) return [];
    
    const socialPlatforms = {
        twitter: { icon: 'Twitter', name: 'Twitter' },
        instagram: { icon: 'Instagram', name: 'Instagram' },
        facebook: { icon: 'Facebook', name: 'Facebook' },
        linkedin: { icon: 'Linkedin', name: 'LinkedIn' },
        youtube: { icon: 'Youtube', name: 'YouTube' },
        tiktok: { icon: 'Music', name: 'TikTok' },
        github: { icon: 'Github', name: 'GitHub' },
        website: { icon: 'Globe', name: 'Website' }
    };
    
    return Object.entries(user.profile.social_links)
        .filter(([_, url]) => url)
        .map(([platform, url]) => ({
            platform,
            url: url as string,
            icon: socialPlatforms[platform as keyof typeof socialPlatforms]?.icon || 'Link'
        }));
}

export function canEditProfile(currentUser: UserWithRoles, targetUser: UserWithRoles): boolean {
    // Users can edit their own profile
    if (currentUser.id === targetUser.id) {
        return hasPermission(currentUser, 'profiles.edit-own');
    }
    
    // Admins can edit any profile
    return hasPermission(currentUser, 'profiles.manage');
}

export function canViewProfile(currentUser: UserWithRoles, targetUser: UserWithRoles): boolean {
    // Public profiles can be viewed by anyone
    if (targetUser.profile?.is_public) {
        return hasPermission(currentUser, 'profiles.view');
    }
    
    // Users can view their own profile
    if (currentUser.id === targetUser.id) {
        return true;
    }
    
    // Admins can view any profile
    return hasPermission(currentUser, 'profiles.manage');
}

export function formatProfileStats(stats: ProfileStats): Array<{ label: string; value: string | number }> {
    return [
        { label: 'Articles', value: stats.articles_count },
        { label: 'Profile Views', value: stats.profile_views },
        { label: 'Followers', value: stats.followers_count },
        { label: 'Following', value: stats.following_count },
        { label: 'Member Since', value: new Date(stats.member_since).getFullYear() }
    ];
}
```

#### Navigation Updates

**Updated Sidebar Navigation** (`resources/js/components/app-sidebar.tsx`)
```typescript
const getMainNavItems = (t: (key: string) => string, locale: string, user: UserWithRoles): NavItem[] => {
    const items: NavItem[] = [
        {
            title: t('dashboard.navigation.dashboard'),
            href: route('dashboard.index', { locale }),
            icon: LayoutGrid,
        },
    ];
    
    // Content Management
    if (hasAnyPermission(user, ['articles.view', 'categories.view', 'media.view'])) {
        if (hasPermission(user, 'articles.view')) {
            items.push({
                title: t('dashboard.navigation.articles'),
                href: route('dashboard.articles.index', { locale }),
                icon: FileText,
            });
        }
        
        if (hasPermission(user, 'categories.view')) {
            items.push({
                title: t('dashboard.navigation.categories'),
                href: route('dashboard.categories.index', { locale }),
                icon: FolderOpen,
            });
        }
        
        if (hasPermission(user, 'media.view')) {
            items.push({
                title: t('dashboard.navigation.media'),
                href: route('dashboard.media.index', { locale }),
                icon: Image,
            });
        }
    }
    
    // Translation Management
    if (hasPermission(user, 'translations.view')) {
        items.push({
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
        });
    }
    
    // User Management
    if (hasAnyPermission(user, ['users.view', 'roles.view', 'permissions.view'])) {
        const userManagementItems: NavItem[] = [];
        
        if (hasPermission(user, 'users.view')) {
            userManagementItems.push({
                title: t('dashboard.navigation.users'),
                href: route('dashboard.users.index', { locale }),
                icon: Users,
            });
        }
        
        if (hasPermission(user, 'roles.view')) {
            userManagementItems.push({
                title: t('dashboard.navigation.roles'),
                href: route('dashboard.roles.index', { locale }),
                icon: Shield,
            });
        }
        
        if (hasPermission(user, 'permissions.view')) {
            userManagementItems.push({
                title: t('dashboard.navigation.permissions'),
                href: route('dashboard.permissions.index', { locale }),
                icon: Key,
            });
        }
        
        items.push({
            title: t('dashboard.navigation.user_management'),
            href: '#',
            icon: Users,
            items: userManagementItems,
        });
    }
    
    // Profile Management
    if (hasAnyPermission(user, ['profiles.view', 'profiles.manage'])) {
        const profileItems: NavItem[] = [];
        
        // Own profile
        profileItems.push({
            title: t('dashboard.navigation.my_profile'),
            href: route('profile.show', { user: user.id, locale }),
            icon: User,
        });
        
        // Admin profile management
        if (hasPermission(user, 'profiles.manage')) {
            profileItems.push({
                title: t('dashboard.navigation.all_profiles'),
                href: route('dashboard.profiles.index', { locale }),
                icon: Users,
            });
        }
        
        items.push({
            title: t('dashboard.navigation.profiles'),
            href: route('profile.show', { user: user.id, locale }),
            icon: User,
            items: profileItems.length > 1 ? profileItems : undefined,
        });
    }
    
    // System Settings
    if (hasPermission(user, 'system.settings')) {
        items.push({
            title: t('dashboard.navigation.system'),
            href: route('dashboard.system.index', { locale }),
            icon: Settings,
        });
    }
    
    return items;
};
```

### 6. Routes Configuration

**Updated web.php**
```php
// Add to existing dashboard routes group
Route::middleware(['auth', 'verified'])->group(function () {
    Route::prefix('{locale}/dashboard')
        ->where(['locale' => '[a-z]{2}'])
        ->middleware(['locale'])
        ->name('dashboard.')
        ->group(function () {
            
            // Existing routes...
            
            // User Management Routes
            Route::middleware('permission:users.view')->group(function () {
                Route::resource('users', UserController::class);
                Route::post('users/{user}/assign-role', [UserController::class, 'assignRole'])
                    ->name('users.assign-role')
                    ->middleware('permission:users.manage-roles');
                Route::delete('users/{user}/remove-role', [UserController::class, 'removeRole'])
                    ->name('users.remove-role')
                    ->middleware('permission:users.manage-roles');
                Route::post('users/bulk-action', [UserController::class, 'bulkAction'])
                    ->name('users.bulk-action')
                    ->middleware('permission:users.edit');
            });
            
            // Role Management Routes
            Route::middleware('permission:roles.view')->group(function () {
                Route::resource('roles', RoleController::class);
                Route::get('roles/{role}/permissions', [RoleController::class, 'permissions'])
                    ->name('roles.permissions');
                Route::post('roles/{role}/sync-permissions', [RoleController::class, 'syncPermissions'])
                    ->name('roles.sync-permissions')
                    ->middleware('permission:roles.edit');
            });
            
            // Permission Management Routes
            Route::middleware('permission:permissions.view')->group(function () {
                Route::resource('permissions', PermissionController::class);
                Route::get('permissions/modules', [PermissionController::class, 'modules'])
                    ->name('permissions.modules');
            });
            
            // Profile Management Routes (Admin)
            Route::middleware('permission:profiles.manage')->group(function () {
                Route::get('profiles', [Admin\ProfileController::class, 'index'])
                    ->name('profiles.index');
                Route::post('profiles/{user}/verify', [Admin\ProfileController::class, 'verify'])
                    ->name('profiles.verify');
                Route::delete('profiles/{user}/unverify', [Admin\ProfileController::class, 'unverify'])
                    ->name('profiles.unverify');
                Route::get('profiles/{user}/stats', [Admin\ProfileController::class, 'stats'])
                    ->name('profiles.stats');
            });
            
            // System Routes
            Route::middleware('permission:system.settings')->group(function () {
                Route::get('system', [SystemController::class, 'index'])
                    ->name('system.index');
                Route::post('system/cache/clear', [SystemController::class, 'clearCache'])
                    ->name('system.cache.clear');
            });
        });
        
        // Profile Routes (Public/User)
        Route::middleware(['auth'])->group(function () {
            Route::get('profile/{user}', [ProfileController::class, 'show'])
                ->name('profile.show')
                ->middleware('can:view,user');
            Route::get('profile/{user}/edit', [ProfileController::class, 'edit'])
                ->name('profile.edit')
                ->middleware('can:update,user');
            Route::put('profile/{user}', [ProfileController::class, 'update'])
                ->name('profile.update')
                ->middleware('can:update,user');
            Route::post('profile/{user}/upload-image', [ProfileController::class, 'uploadImage'])
                ->name('profile.upload-image')
                ->middleware('can:update,user');
            Route::post('profile/{user}/toggle-privacy', [ProfileController::class, 'togglePrivacy'])
                ->name('profile.toggle-privacy')
                ->middleware('can:update,user');
        });
        });
});
```

### 7. Database Seeders

**PermissionSeeder** (`database/seeders/PermissionSeeder.php`)
```php
<?php

namespace Database\Seeders;

use App\Models\Permission;
use Illuminate\Database\Seeder;

class PermissionSeeder extends Seeder
{
    public function run()
    {
        $permissions = [
            // Users Module
            ['name' => 'users.view', 'display_name' => 'View Users', 'module' => 'users'],
            ['name' => 'users.create', 'display_name' => 'Create Users', 'module' => 'users'],
            ['name' => 'users.edit', 'display_name' => 'Edit Users', 'module' => 'users'],
            ['name' => 'users.delete', 'display_name' => 'Delete Users', 'module' => 'users'],
            ['name' => 'users.manage-roles', 'display_name' => 'Manage User Roles', 'module' => 'users'],
            
            // Roles Module
            ['name' => 'roles.view', 'display_name' => 'View Roles', 'module' => 'roles'],
            ['name' => 'roles.create', 'display_name' => 'Create Roles', 'module' => 'roles'],
            ['name' => 'roles.edit', 'display_name' => 'Edit Roles', 'module' => 'roles'],
            ['name' => 'roles.delete', 'display_name' => 'Delete Roles', 'module' => 'roles'],
            
            // Permissions Module
            ['name' => 'permissions.view', 'display_name' => 'View Permissions', 'module' => 'permissions'],
            ['name' => 'permissions.create', 'display_name' => 'Create Permissions', 'module' => 'permissions'],
            ['name' => 'permissions.edit', 'display_name' => 'Edit Permissions', 'module' => 'permissions'],
            ['name' => 'permissions.delete', 'display_name' => 'Delete Permissions', 'module' => 'permissions'],
            
            // Articles Module
            ['name' => 'articles.view', 'display_name' => 'View Articles', 'module' => 'articles'],
            ['name' => 'articles.view-own', 'display_name' => 'View Own Articles', 'module' => 'articles'],
            ['name' => 'articles.create', 'display_name' => 'Create Articles', 'module' => 'articles'],
            ['name' => 'articles.edit', 'display_name' => 'Edit Articles', 'module' => 'articles'],
            ['name' => 'articles.edit-own', 'display_name' => 'Edit Own Articles', 'module' => 'articles'],
            ['name' => 'articles.delete', 'display_name' => 'Delete Articles', 'module' => 'articles'],
            ['name' => 'articles.delete-own', 'display_name' => 'Delete Own Articles', 'module' => 'articles'],
            ['name' => 'articles.publish', 'display_name' => 'Publish Articles', 'module' => 'articles'],
            
            // Categories Module
            ['name' => 'categories.view', 'display_name' => 'View Categories', 'module' => 'categories'],
            ['name' => 'categories.create', 'display_name' => 'Create Categories', 'module' => 'categories'],
            ['name' => 'categories.edit', 'display_name' => 'Edit Categories', 'module' => 'categories'],
            ['name' => 'categories.delete', 'display_name' => 'Delete Categories', 'module' => 'categories'],
            
            // Media Module
            ['name' => 'media.view', 'display_name' => 'View Media', 'module' => 'media'],
            ['name' => 'media.upload', 'display_name' => 'Upload Media', 'module' => 'media'],
            ['name' => 'media.edit', 'display_name' => 'Edit Media', 'module' => 'media'],
            ['name' => 'media.delete', 'display_name' => 'Delete Media', 'module' => 'media'],
            
            // Translations Module
            ['name' => 'translations.view', 'display_name' => 'View Translations', 'module' => 'translations'],
            ['name' => 'translations.create', 'display_name' => 'Create Translations', 'module' => 'translations'],
            ['name' => 'translations.edit', 'display_name' => 'Edit Translations', 'module' => 'translations'],
            ['name' => 'translations.delete', 'display_name' => 'Delete Translations', 'module' => 'translations'],
            ['name' => 'translations.import', 'display_name' => 'Import Translations', 'module' => 'translations'],
            ['name' => 'translations.export', 'display_name' => 'Export Translations', 'module' => 'translations'],
            
            // Profiles Module
            ['name' => 'profiles.view', 'display_name' => 'View Profiles', 'module' => 'profiles'],
            ['name' => 'profiles.edit-own', 'display_name' => 'Edit Own Profile', 'module' => 'profiles'],
            ['name' => 'profiles.manage-privacy', 'display_name' => 'Manage Profile Privacy', 'module' => 'profiles'],
            ['name' => 'profiles.verify', 'display_name' => 'Verify Profiles', 'module' => 'profiles'],
            ['name' => 'profiles.moderate', 'display_name' => 'Moderate Profiles', 'module' => 'profiles'],
            ['name' => 'profiles.manage', 'display_name' => 'Manage All Profiles', 'module' => 'profiles'],
            
            // System Module
            ['name' => 'system.settings', 'display_name' => 'System Settings', 'module' => 'system'],
            ['name' => 'system.logs', 'display_name' => 'View System Logs', 'module' => 'system'],
            ['name' => 'system.maintenance', 'display_name' => 'Maintenance Mode', 'module' => 'system'],
            ['name' => 'system.cache', 'display_name' => 'Cache Management', 'module' => 'system'],
        ];
        
        foreach ($permissions as $permission) {
            Permission::firstOrCreate(
                ['name' => $permission['name']],
                $permission
            );
        }
    }
}
```

**RoleSeeder** (`database/seeders/RoleSeeder.php`)
```php
<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\Permission;
use Illuminate\Database\Seeder;

class RoleSeeder extends Seeder
{
    public function run()
    {
        // Create Super Admin Role
        $superAdmin = Role::firstOrCreate(
            ['name' => 'super-admin'],
            [
                'display_name' => 'Super Administrator',
                'description' => 'Full system access with all permissions',
                'color' => '#dc2626',
                'is_system' => true
            ]
        );
        
        // Create Admin Role
        $admin = Role::firstOrCreate(
            ['name' => 'admin'],
            [
                'display_name' => 'Administrator',
                'description' => 'Administrative access with most permissions',
                'color' => '#ea580c',
                'is_system' => true
            ]
        );
        
        // Create Editor Role
        $editor = Role::firstOrCreate(
            ['name' => 'editor'],
            [
                'display_name' => 'Editor',
                'description' => 'Content management and editing permissions',
                'color' => '#0891b2',
                'is_system' => true
            ]
        );
        
        // Create Author Role
        $author = Role::firstOrCreate(
            ['name' => 'author'],
            [
                'display_name' => 'Author',
                'description' => 'Content creation with limited editing',
                'color' => '#059669',
                'is_system' => true
            ]
        );
        
        // Create Viewer Role
        $viewer = Role::firstOrCreate(
            ['name' => 'viewer'],
            [
                'display_name' => 'Viewer',
                'description' => 'Read-only access to content',
                'color' => '#6b7280',
                'is_system' => true
            ]
        );
        
        // Assign permissions to roles
        $this->assignPermissionsToRoles();
    }
    
    private function assignPermissionsToRoles()
    {
        $superAdmin = Role::where('name', 'super-admin')->first();
        $admin = Role::where('name', 'admin')->first();
        $editor = Role::where('name', 'editor')->first();
        $author = Role::where('name', 'author')->first();
        $viewer = Role::where('name', 'viewer')->first();
        
        // Super Admin gets all permissions
        $superAdmin->syncPermissions(Permission::all());
        
        // Admin gets all except system-critical permissions
        $adminPermissions = Permission::whereNotIn('name', [
            'system.maintenance',
            'users.delete' // Can't delete users
        ])->get();
        $admin->syncPermissions($adminPermissions);
        
        // Editor permissions
        $editorPermissions = Permission::whereIn('module', [
            'articles', 'categories', 'media', 'translations'
        ])->orWhereIn('name', [
            'users.view',
            'profiles.view',
            'profiles.edit-own',
            'profiles.manage-privacy'
        ])->get();
        $editor->syncPermissions($editorPermissions);
        
        // Author permissions
        $authorPermissions = Permission::whereIn('name', [
            'articles.view-own',
            'articles.create',
            'articles.edit-own',
            'articles.delete-own',
            'categories.view',
            'media.view',
            'media.upload',
            'profiles.view',
            'profiles.edit-own',
            'profiles.manage-privacy'
        ])->get();
        $author->syncPermissions($authorPermissions);
        
        // Viewer permissions
        $viewerPermissions = Permission::whereIn('name', [
            'articles.view',
            'categories.view',
            'media.view',
            'translations.view',
            'profiles.view',
            'profiles.edit-own',
            'profiles.manage-privacy'
        ])->get();
        $viewer->syncPermissions($viewerPermissions);
    }
}
```

### 8. Artisan Commands

**CreateSuperAdminCommand** (`app/Console/Commands/CreateSuperAdminCommand.php`)
```php
<?php

namespace App\Console\Commands;

use App\Models\User;
use App\Models\Role;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class CreateSuperAdminCommand extends Command
{
    protected $signature = 'make:super-admin {--email=} {--name=} {--password=}';
    protected $description = 'Create a super admin user';
    
    public function handle()
    {
        $email = $this->option('email') ?: $this->ask('Email');
        $name = $this->option('name') ?: $this->ask('Name');
        $password = $this->option('password') ?: $this->secret('Password');
        
        $validator = Validator::make([
            'email' => $email,
            'name' => $name,
            'password' => $password,
        ], [
            'email' => 'required|email|unique:users',
            'name' => 'required|string|max:255',
            'password' => 'required|min:8',
        ]);
        
        if ($validator->fails()) {
            $this->error('Validation failed:');
            foreach ($validator->errors()->all() as $error) {
                $this->error($error);
            }
            return 1;
        }
        
        $user = User::create([
            'name' => $name,
            'email' => $email,
            'password' => Hash::make($password),
            'email_verified_at' => now(),
            'is_active' => true,
        ]);
        
        $superAdminRole = Role::where('name', 'super-admin')->first();
        if ($superAdminRole) {
            $user->assignRole($superAdminRole);
        }
        
        $this->info("Super admin user created successfully!");
        $this->info("Email: {$email}");
        $this->info("Name: {$name}");
        
        return 0;
    }
}
```

### 9. Implementation Steps

#### Phase 1: Database & Models (Week 1)
1. Create migration files for roles, permissions, and pivot tables
2. Update User model and migration
3. Create Role and Permission models
4. Create HasRoles and HasPermissions traits
5. Run migrations and test relationships

#### Phase 2: Backend Logic (Week 2)
1. Create PermissionService
2. Create middleware (RoleMiddleware, PermissionMiddleware)
3. Create policies for User, Role, Permission models
4. Create form request classes
5. Create controllers (UserController, RoleController, PermissionController)
6. Update existing controllers with permission checks

#### Phase 3: Database Seeding (Week 2)
1. Create PermissionSeeder with all permissions
2. Create RoleSeeder with default roles
3. Create CreateSuperAdminCommand
4. Update DatabaseSeeder to include new seeders
5. Test seeding process

#### Phase 4: Frontend Types & Utilities (Week 3)
1. Create TypeScript interfaces for roles and permissions
2. Create permission helper functions
3. Create PermissionGuard and RoleGuard components
4. Update SharedData type to include user permissions
5. Test permission checking in frontend

#### Phase 5: UI Components (Week 3-4)
1. Create reusable permission/role components
2. Create user management pages
3. Create role management pages
4. Create permission management pages
5. Update navigation with permission guards

#### Phase 6: Routes & Integration (Week 4)
1. Add new routes for user/role/permission management
2. Update existing routes with middleware
3. Test all permission flows
4. Update Inertia responses to include permission data
5. Test frontend permission guards

#### Phase 7: Testing & Documentation (Week 5)
1. Write unit tests for models and services
2. Write feature tests for controllers
3. Write browser tests for UI flows
4. Create user documentation
5. Performance testing and optimization

### 10. Security Considerations

#### Best Practices
1. **Principle of Least Privilege**: Users get minimum permissions needed
2. **Role Hierarchy**: Clear role structure with logical permission inheritance
3. **System Role Protection**: System roles cannot be deleted or modified
4. **Super Admin Protection**: Super admin users cannot be deleted by other users
5. **Permission Caching**: Cache user permissions for performance
6. **Audit Logging**: Log all permission and role changes
7. **Session Management**: Invalidate sessions when roles/permissions change

#### Validation Rules
1. **Role Names**: Must be unique, lowercase, kebab-case
2. **Permission Names**: Must follow module.action format
3. **User Assignment**: Validate user exists and is active
4. **Circular Dependencies**: Prevent role inheritance loops
5. **System Role Modification**: Prevent modification of system roles

### 11. Performance Optimizations

#### Caching Strategy
1. **User Permissions Cache**: Cache user's effective permissions
2. **Role Permissions Cache**: Cache role-permission relationships
3. **Permission Modules Cache**: Cache permission groupings
4. **Navigation Cache**: Cache user-specific navigation items

#### Database Optimizations
1. **Eager Loading**: Load roles and permissions with users
2. **Indexes**: Add indexes on foreign keys and frequently queried columns
3. **Query Optimization**: Use efficient queries for permission checking
4. **Pagination**: Implement pagination for large datasets

### 12. Profile Management Best Practices

#### Data Validation & Security
1. **Image Validation**: Validate file types, sizes, and dimensions
2. **Content Moderation**: Implement automated content filtering for descriptions
3. **Social Link Verification**: Validate social media URLs and handle broken links
4. **Privacy Controls**: Granular privacy settings for profile visibility
5. **Data Sanitization**: Sanitize all user inputs to prevent XSS attacks

#### Performance Optimizations
1. **Image Processing**: Automatic image resizing and optimization
2. **CDN Integration**: Store profile images on CDN for faster loading
3. **Lazy Loading**: Implement lazy loading for profile images and articles
4. **Caching Strategy**: Cache profile data and recent articles
5. **Database Indexing**: Index frequently queried profile fields

#### User Experience Enhancements
1. **Progressive Image Upload**: Show upload progress and preview
2. **Auto-save**: Save profile changes automatically
3. **Social Media Integration**: Auto-populate profile data from social accounts
4. **Profile Completion**: Show profile completion percentage
5. **Responsive Design**: Ensure profiles work well on all devices

#### Multilingual Support
1. **RTL Support**: Proper right-to-left text support for Arabic
2. **Font Optimization**: Use appropriate fonts for Arabic text
3. **Language Detection**: Auto-detect user's preferred language
4. **Translation Fallbacks**: Show English if Arabic translation is missing
5. **Content Direction**: Handle mixed LTR/RTL content properly

### 13. Additional Profile Features

#### Advanced Profile Elements
1. **Profile Verification**: Blue checkmark for verified profiles
2. **Profile Analytics**: View profile visits and engagement stats
3. **Profile Themes**: Customizable profile color schemes
4. **Profile Badges**: Achievement and role-based badges
5. **Profile QR Code**: Generate QR codes for easy profile sharing

#### Social Features
1. **Follow System**: Allow users to follow other profiles
2. **Profile Sharing**: Share profiles on social media
3. **Profile Comments**: Allow comments on profiles (with moderation)
4. **Profile Recommendations**: Suggest similar profiles
5. **Profile Search**: Advanced search and filtering options

#### Content Integration
1. **Article Showcase**: Featured articles section
2. **Portfolio Gallery**: Image/video portfolio for creative users
3. **Skills & Expertise**: Taggable skills and expertise areas
4. **Education & Experience**: Professional background information
5. **Contact Form**: Built-in contact form for profile inquiries

### 14. Updated Implementation Timeline

#### Phase 1: Database & Models (Week 1)
1. Create permissions, roles, and user_roles tables
2. **Create user_profiles table with multilingual fields**
3. Create Permission, Role, UserRole models
4. **Create UserProfile model with relationships**
5. Add HasRoles and HasPermissions traits
6. **Add profile relationship to User model**
7. Create model factories and seeders
8. **Seed profile permissions and update role permissions**

#### Phase 2: Backend Services (Week 2)
1. Create RoleService and PermissionService
2. **Create ProfileService for profile management**
3. Create middleware for permission checking
4. Create policies for authorization
5. **Create ProfilePolicy for profile access control**
6. Add validation rules and form requests
7. **Add UpdateProfileRequest with multilingual validation**
8. Create Artisan commands for setup

#### Phase 3: Controllers & Routes (Week 3)
1. Create UserController, RoleController, PermissionController
2. **Create ProfileController and Admin\ProfileController**
3. Add API endpoints for CRUD operations
4. **Add profile routes with proper middleware**
5. Implement bulk operations
6. **Add image upload and processing endpoints**
7. Add export/import functionality
8. **Add profile verification and privacy endpoints**

#### Phase 4: Frontend Types & Components (Week 4)
1. Create TypeScript interfaces for roles/permissions
2. **Create profile-related TypeScript interfaces**
3. Create reusable permission/role components
4. **Create profile components (ProfileCard, SocialLinksForm, etc.)**
5. Create user management pages
6. **Create profile show and edit pages**
7. Create role management pages
8. **Create admin profile management page**
9. Create permission management pages
10. **Add profile sections to navigation**

#### Phase 5: Integration & Testing (Week 5)
1. Update navigation with permission guards
2. **Test profile creation and editing flows**
3. Test all permission flows
4. **Test image upload and processing**
5. Update Inertia responses to include permission data
6. **Test multilingual profile features**
7. Test frontend permission guards
8. **Test profile privacy and verification**
9. Performance testing and optimization
10. **Test profile social media integration**

### 15. Future Enhancements

#### Advanced Features
1. **Permission Inheritance**: Hierarchical permission structure
2. **Temporary Permissions**: Time-based permission grants
3. **IP-based Restrictions**: Limit access by IP address
4. **Two-Factor Authentication**: Enhanced security for admin users
5. **Activity Logging**: Comprehensive audit trail
6. **Profile Analytics Dashboard**: Detailed profile performance metrics
7. **Advanced Profile Customization**: Custom CSS and layout options
8. **Profile API**: RESTful API for third-party integrations
9. **Profile Import/Export**: Bulk profile data management
10. **AI-Powered Profile Suggestions**: Smart profile completion recommendations
11. **Permission Templates**: Pre-defined permission sets
12. **Bulk Operations**: Mass user/role management
13. **API Permissions**: Separate API-based permission system

#### Integration Possibilities
1. **LDAP/Active Directory**: Enterprise user management
2. **OAuth Providers**: Social login with role mapping
3. **Webhook Integration**: External system notifications
4. **Export/Import**: Role and permission backup/restore

### 16. Conclusion

This comprehensive plan provides a robust, scalable, and secure permissions and roles system with advanced user profile management that integrates seamlessly with the existing Laravel 12 + React + Inertia.js application structure.

#### Key Features Delivered:
- **Advanced Permission System**: Module-based permissions with granular control
- **Role Management**: Hierarchical roles with system protection
- **User Profile Management**: Multilingual profiles with social media integration
- **Image Management**: Profile and cover image upload with processing
- **Privacy Controls**: Granular privacy settings for profile visibility
- **Social Integration**: Support for major social media platforms
- **Content Integration**: Recent articles and portfolio showcase
- **Admin Tools**: Comprehensive administrative interface
- **Security**: Best practices for data protection and validation
- **Performance**: Optimized queries, caching, and image processing
- **Multilingual Support**: Full Arabic and English language support
- **Responsive Design**: Mobile-first approach for all devices

#### Technical Excellence:
- **Clean Architecture**: Separation of concerns with services and policies
- **Type Safety**: Full TypeScript integration for frontend
- **Reusable Components**: Modular React components for maintainability
- **Database Optimization**: Proper indexing and relationship management
- **Security Best Practices**: Input validation, XSS protection, and secure file uploads
- **Testing Strategy**: Comprehensive test coverage for all features
- **Documentation**: Detailed implementation guide and best practices

This system provides a solid foundation for user management and can be easily extended with additional features as the application grows.