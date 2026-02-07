# Work-Track Architecture Documentation

> Comprehensive architectural overview of the work-track full-stack application

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Technology Stack](#2-technology-stack)
3. [Directory Structure](#3-directory-structure)
4. [Routing Architecture](#4-routing-architecture)
5. [Database Schema](#5-database-schema)
6. [API Layer (TRPC)](#6-api-layer-trpc)
7. [Authentication System](#7-authentication-system)
8. [Component Organization](#8-component-organization)
9. [Utilities & Shared Code](#9-utilities--shared-code)
10. [Environment Configuration](#10-environment-configuration)
11. [Deployment Architecture](#11-deployment-architecture)
12. [Configuration Files](#12-configuration-files)
13. [Architectural Patterns](#13-architectural-patterns)
14. [Data Flow](#14-data-flow)
15. [Development Guidelines](#15-development-guidelines)

---

## 1. Project Overview

**work-track** is a modern full-stack web application built with TypeScript, focusing on type safety, developer experience, and edge computing. The application leverages TanStack Start for SSR, TRPC for type-safe APIs, and Cloudflare Workers for serverless deployment.

### Key Characteristics

- **Type-Safe End-to-End**: From database to UI, types are inferred and validated
- **Edge-First**: Deployed on Cloudflare Workers for global low-latency
- **Modern React**: Uses React 19 with React Compiler for optimized performance
- **Server-Driven Auth**: Better Auth handles authentication server-side with secure sessions
- **Full-Stack TypeScript**: Single language across all layers

---

## 2. Technology Stack

### Core Framework

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| Frontend | React | 19.2.0 | UI framework |
| Router | TanStack Router | 1.132.0 | File-based routing with SSR |
| Meta-Framework | TanStack Start | 1.132.0 | Full-stack React framework |
| Build Tool | Vite | 7.1.7 | Development server & bundler |

### API & Data

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| API Framework | TRPC | 11.9.0 | Type-safe RPC API |
| Data Fetching | React Query | 5.90.20 | Server state management |
| Forms | TanStack Form | 1.28.0 | Form state management |
| Validation | Zod | 4.3.6 | Schema validation |
| Serialization | SuperJSON | 2.2.6 | Complex type serialization |

### Backend & Database

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| Database | Cloudflare D1 | - | SQLite at the edge |
| ORM | Drizzle ORM | 0.45.1 | Type-safe SQL |
| Authentication | Better Auth | 1.4.18 | Session management |
| Runtime | Cloudflare Workers | - | Edge serverless platform |

### Styling & UI

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| CSS Framework | Tailwind CSS | 4.0.6 | Utility-first CSS |
| Component Library | Shadcn/ui | - | Headless components |
| Base Components | Base UI React | 1.1.0 | Accessible primitives |
| Icons | HugeIcons | 3.1.1 | Icon library |
| Styling Utilities | CVA | 0.7.1 | Component variants |

### Developer Tools

| Category | Technology | Version | Purpose |
|----------|-----------|---------|---------|
| Code Quality | Biome + Ultracite | 2.3.13 / 7.1.4 | Linting & formatting |
| Git Hooks | Lefthook | 2.1.0 | Pre-commit automation |
| Type Checking | TypeScript | 5.7.2 | Static type checking |
| Build Optimization | React Compiler | 1.0.0 | Automatic memoization |

---

## 3. Directory Structure

```
work-track/
├── src/
│   ├── server/                    # Server-side code (edge runtime)
│   │   ├── trpc/                 # TRPC configuration
│   │   │   ├── routers/          # API route definitions
│   │   │   │   ├── index.ts      # Main router aggregation
│   │   │   │   └── auth.ts       # Authentication procedures
│   │   │   ├── dtos/             # Data Transfer Objects (Zod schemas)
│   │   │   │   └── auth.ts       # Auth input validation
│   │   │   ├── context.ts        # Request context creation
│   │   │   └── init.ts           # TRPC initialization & middleware
│   │   └── db/                   # Database layer
│   │       ├── schema/           # Drizzle ORM schemas
│   │       │   └── auth.ts       # User, session, account, verification tables
│   │       ├── migrations/       # SQL migration files
│   │       └── index.ts          # Database client initialization
│   │
│   ├── shared/                    # Shared between server & client
│   │   ├── lib/                  # Utility libraries
│   │   │   ├── auth/             # Better Auth configuration
│   │   │   ├── env/              # Environment variable validation
│   │   │   │   ├── server.ts     # Server-side env
│   │   │   │   └── client.ts     # Client-side env
│   │   │   ├── query-client.ts   # React Query setup
│   │   │   ├── trpc.ts           # TRPC client & provider
│   │   │   ├── try-catch.ts      # Error handling utility
│   │   │   └── utils.ts          # Class name utilities
│   │   ├── components/           # React components
│   │   │   ├── ui/               # Shadcn/ui components (60+)
│   │   │   └── providers/        # Context providers
│   │   ├── hooks/                # Custom React hooks
│   │   ├── middlewares/          # Route middlewares
│   │   │   └── auth.ts           # Authentication middleware
│   │   ├── actions/              # Server functions
│   │   │   └── health.ts         # Health check action
│   │   └── styles/               # Global styles
│   │       └── globals.css       # Tailwind CSS configuration
│   │
│   ├── routes/                    # TanStack Router file-based routes
│   │   ├── __root.tsx            # Root layout component
│   │   ├── index.tsx             # Homepage (/)
│   │   ├── api/                  # API routes
│   │   │   ├── health.tsx        # Health check endpoint
│   │   │   └── trpc.$.tsx        # TRPC catch-all handler
│   │   ├── auth/                 # Authentication routes
│   │   │   ├── login.tsx         # Login page
│   │   │   └── register.tsx      # Registration page
│   │   └── dashboard/            # Protected routes
│   │       └── index.tsx         # Dashboard page
│   │
│   ├── router.tsx                # Router configuration
│   └── routeTree.gen.ts          # Auto-generated route tree (do not edit)
│
├── public/                        # Static assets (served as-is)
├── dist/                          # Build output (gitignored)
├── docs/                          # Documentation
│   ├── architecture.md           # This file
│   └── prd.md                    # Product requirements
├── .claude/                       # Claude Code configuration
│   └── CLAUDE.md                 # Code standards & guidelines
│
└── Configuration Files
    ├── package.json              # Dependencies & scripts
    ├── tsconfig.json             # TypeScript configuration
    ├── vite.config.ts            # Vite build configuration
    ├── wrangler.jsonc            # Cloudflare Workers config
    ├── drizzle.config.ts         # Drizzle ORM configuration
    ├── biome.jsonc               # Code quality rules
    ├── components.json           # Shadcn/ui configuration
    └── lefthook.yml              # Git hooks
```

---

## 4. Routing Architecture

### File-Based Routing (TanStack Router)

**Concept**: File paths in `src/routes/` directly map to URL routes. TanStack Router automatically generates the route tree from the file structure.

### Route Mapping

| File Path | URL | Type | Protected |
|-----------|-----|------|-----------|
| `routes/index.tsx` | `/` | Client | No |
| `routes/auth/login.tsx` | `/auth/login` | Client | No |
| `routes/auth/register.tsx` | `/auth/register` | Client | No |
| `routes/dashboard/index.tsx` | `/dashboard` | Client | Yes |
| `routes/api/health.tsx` | `/api/health` | Server | No |
| `routes/api/trpc.$.tsx` | `/api/trpc/*` | Server | No |

### Route Implementation Pattern

Each route file uses the `createFileRoute()` API:

```typescript
// Example: routes/dashboard/index.tsx
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/dashboard')({
  component: DashboardComponent,
  beforeLoad: async ({ context }) => {
    // Middleware runs here
  },
});
```

### Special Files

- `__root.tsx`: Root layout applied to all routes
- `index.tsx`: Default route for a directory (e.g., `/dashboard/` → `/dashboard/index.tsx`)
- `$.tsx`: Catch-all route (e.g., `/api/trpc.$.tsx` matches `/api/trpc/*`)

### Router Configuration

**File**: `src/router.tsx`

```typescript
- Initializes QueryClient (React Query)
- Sets up TRPC client with httpBatchStreamLink
- Configures SSR query integration
- Enables scroll restoration
- Sets up preload behavior
```

### Protected Routes

Protected routes use the `authMiddleware` in their `beforeLoad` hook:

```typescript
beforeLoad: async ({ context, location }) => {
  await authMiddleware({
    context,
    location: location.pathname,
  });
}
```

If no session exists, the middleware redirects to `/auth/login?callbackUrl={originalPath}`.

---

## 5. Database Schema

### Database Technology

- **Type**: SQLite (Cloudflare D1)
- **ORM**: Drizzle ORM
- **Naming Convention**: snake_case (enforced by Drizzle config)
- **Migrations**: Located in `src/server/db/migrations/`

### Schema Overview

The current schema supports authentication and user management. All tables use:
- `TEXT` for primary keys (UUIDs)
- `INTEGER` for timestamps (milliseconds since epoch)
- Foreign keys with `CASCADE DELETE` for referential integrity

### Tables

#### `users`

Stores user account information.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | TEXT | PRIMARY KEY | Unique user identifier |
| `name` | TEXT | NOT NULL | User's display name |
| `email` | TEXT | NOT NULL, UNIQUE | User's email address |
| `emailVerified` | BOOLEAN | DEFAULT false | Email verification status |
| `image` | TEXT | NULLABLE | Profile image URL |
| `createdAt` | INTEGER | NOT NULL | Account creation timestamp (ms) |
| `updatedAt` | INTEGER | NOT NULL | Last update timestamp (ms) |

#### `sessions`

Manages user session data for authentication.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | TEXT | PRIMARY KEY | Session identifier |
| `expiresAt` | INTEGER | NOT NULL | Session expiration timestamp (ms) |
| `token` | TEXT | NOT NULL, UNIQUE | Session token (used in cookies) |
| `createdAt` | INTEGER | NOT NULL | Session creation timestamp (ms) |
| `updatedAt` | INTEGER | NOT NULL | Last update timestamp (ms) |
| `ipAddress` | TEXT | NULLABLE | IP address of session creation |
| `userAgent` | TEXT | NULLABLE | User agent string |
| `userId` | TEXT | NOT NULL, FK → users.id | Associated user (CASCADE DELETE) |

**Indexes**:
- `session_userId_idx` on `userId`

#### `accounts`

OAuth provider accounts and credential storage.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | TEXT | PRIMARY KEY | Account identifier |
| `accountId` | TEXT | NOT NULL | Provider-specific account ID |
| `providerId` | TEXT | NOT NULL | Provider identifier (email, google, etc.) |
| `userId` | TEXT | NOT NULL, FK → users.id | Associated user (CASCADE DELETE) |
| `accessToken` | TEXT | NULLABLE | OAuth access token |
| `refreshToken` | TEXT | NULLABLE | OAuth refresh token |
| `idToken` | TEXT | NULLABLE | OAuth ID token |
| `accessTokenExpiresAt` | INTEGER | NULLABLE | Access token expiration |
| `refreshTokenExpiresAt` | INTEGER | NULLABLE | Refresh token expiration |
| `scope` | TEXT | NULLABLE | OAuth scope |
| `password` | TEXT | NULLABLE | Hashed password (for email provider) |
| `createdAt` | INTEGER | NOT NULL | Account creation timestamp (ms) |
| `updatedAt` | INTEGER | NOT NULL | Last update timestamp (ms) |

**Indexes**:
- `account_userId_idx` on `userId`

#### `verifications`

Email verification and password reset tokens.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | TEXT | PRIMARY KEY | Verification identifier |
| `identifier` | TEXT | NOT NULL | Email or user identifier |
| `token` | TEXT | NOT NULL, UNIQUE | Verification token |
| `expiresAt` | INTEGER | NOT NULL | Token expiration timestamp (ms) |
| `createdAt` | INTEGER | NOT NULL | Token creation timestamp (ms) |
| `updatedAt` | INTEGER | NOT NULL | Last update timestamp (ms) |

**Indexes**:
- `verification_identifier_idx` on `identifier`

### Database Relationships

```
users (1) ──< sessions (N)
users (1) ──< accounts (N)
```

All foreign keys use `CASCADE DELETE` to maintain referential integrity when users are deleted.

### Database Configuration

**File**: `drizzle.config.ts`

```typescript
{
  dialect: 'sqlite',
  casing: 'snake_case',
  schema: './src/server/db/schema/*',
  out: './src/server/db/migrations',
  dbCredentials: {
    wranglerConfigPath: './wrangler.jsonc',
    dbName: process.env.CLOUDFLARE_ENV === 'prod'
      ? 'prod-work-track'
      : 'local-work-track',
  },
}
```

### Migration Commands

```bash
# Generate migrations from schema changes
pnpm db:generate

# Apply migrations (local environment)
pnpm db:migrate:local

# Apply migrations (production environment)
pnpm db:migrate:prod
```

---

## 6. API Layer (TRPC)

### TRPC Overview

TRPC provides end-to-end type safety without code generation. The client automatically infers types from the server router, eliminating API contracts and manual type definitions.

### Router Structure

**Main Router** (`src/server/trpc/routers/index.ts`):

```typescript
export const trpcRouter = createTRPCRouter({
  auth: authRouter,
  // Future routers will be added here
});

export type TRPCRouter = typeof trpcRouter;
```

### Auth Router

**File**: `src/server/trpc/routers/auth.ts`

#### `auth.login` (Mutation)

Authenticates a user with email and password.

**Input**:
```typescript
{
  email: string (valid email)
  password: string (min 6 chars)
}
```

**Process**:
1. Validates input with Zod schema
2. Calls `auth.api.signInEmail()` from Better Auth
3. Sets session cookie in response
4. Returns void

**Error Cases**:
- Invalid email format
- Password too short
- Invalid credentials
- Account not found

#### `auth.register` (Mutation)

Creates a new user account.

**Input**:
```typescript
{
  name: string (min 2 chars)
  email: string (valid email)
  password: string (min 6 chars)
  confirmPassword: string (min 6 chars, must match password)
}
```

**Process**:
1. Validates input with Zod schema
2. Checks password confirmation matches
3. Calls `auth.api.signUpEmail()` from Better Auth
4. Creates user account and session
5. Sets session cookie in response
6. Returns void

**Error Cases**:
- Invalid email format
- Passwords don't match
- Password too short
- Email already exists

### TRPC Initialization

**File**: `src/server/trpc/init.ts`

**Configuration**:
```typescript
{
  transformer: superjson,  // Enables Date, Map, Set, etc.
  errorFormatter: ({ shape }) => shape,
}
```

**Procedures**:

- **`publicProcedure`**: No authentication required
  - Available to all users
  - Used for: login, register, public data

- **`protectedProcedure`**: Requires authentication
  - Enforces valid user session
  - Throws `UNAUTHORIZED` error if no session
  - Adds `session` and `user` to context

**Authentication Middleware**:

```typescript
const requireAuth = t.middleware(({ ctx, next }) => {
  if (!ctx.session?.user) {
    throw new TRPCError({
      code: "UNAUTHORIZED",
      message: "You must be logged in to access this resource"
    });
  }

  return next({
    ctx: {
      session: ctx.session.session,
      user: ctx.session.user,
    },
  });
});
```

### TRPC Context

**File**: `src/server/trpc/context.ts`

The context is created for each request and provides:
- Session information (if authenticated)
- Request headers
- Database client (available via Cloudflare D1 binding)

**Context Creation**:

```typescript
export async function createContext({ req }: { req: Request }) {
  const { data: session, error } = await tryCatch(
    auth.api.getSession({
      headers: req.headers,
    })
  );

  if (error) {
    console.error('Session retrieval error:', error);
    return { session: null };
  }

  return { session };
}

export type Context = Awaited<ReturnType<typeof createContext>>;
```

### DTOs (Data Transfer Objects)

**File**: `src/server/trpc/dtos/auth.ts`

DTOs define the shape and validation rules for API inputs using Zod.

**Login Input**:
```typescript
export const loginInput = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export type LoginInput = z.infer<typeof loginInput>;
```

**Register Input**:
```typescript
export const registerInput = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string().min(6, 'Password must be at least 6 characters'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export type RegisterInput = z.infer<typeof registerInput>;
```

### Client Usage

**File**: `src/shared/lib/trpc.ts`

The TRPC client is set up with:
- HTTP batch streaming for efficient requests
- SuperJSON transformer for complex types
- Credentials included for cookie-based auth

**Example Usage in Components**:

```typescript
import { useTRPC } from '@/shared/lib/trpc';

function LoginForm() {
  const trpc = useTRPC();

  const loginMutation = trpc.auth.login.useMutation({
    onSuccess: () => {
      // Redirect to dashboard
    },
    onError: (error) => {
      // Show error message
    },
  });

  const handleSubmit = (data: LoginInput) => {
    loginMutation.mutate(data);
  };

  // ...
}
```

---

## 7. Authentication System

### Technology: Better Auth

Better Auth provides a secure, production-ready authentication system with:
- Session-based authentication (httpOnly cookies)
- Multiple authentication providers
- Built-in security best practices
- Type-safe API

### Configuration

**File**: `src/shared/lib/auth/index.ts`

**Key Settings**:

```typescript
{
  database: drizzleAdapter(db, {
    provider: "sqlite",
    schema: {
      user: userTable,
      session: sessionTable,
      account: accountTable,
      verification: verificationTable,
    },
  }),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },

  trustedOrigins: [
    "https://work-track.ahargunyllib.dev",
    "http://localhost:3000",
  ],

  session: {
    cookieCache: {
      enabled: true,
      maxAge: 60 * 60,  // 1 hour
    },
  },

  advanced: {
    useSecureCookies: process.env.NODE_ENV === "production",
    cookiePrefix: "work_track",
  },
}
```

### Environment Variables

**Required**:

```bash
# Generate with: openssl rand -base64 32
BETTER_AUTH_SECRET=<random_secret_key>

# Base URL for authentication callbacks
BETTER_AUTH_URL=http://localhost:3000

# Client-side auth URL
VITE_BETTER_AUTH_URL=http://localhost:3000
```

**Production**:

```bash
BETTER_AUTH_SECRET=<production_secret>
BETTER_AUTH_URL=https://work-track.ahargunyllib.dev
VITE_BETTER_AUTH_URL=https://work-track.ahargunyllib.dev
```

### Authentication Flow

#### Registration Flow

1. User submits registration form
2. Form data validated with Zod schema
3. TRPC `auth.register` mutation called
4. Better Auth creates:
   - User record in `users` table
   - Account record in `accounts` table (with hashed password)
   - Session record in `sessions` table
5. Session cookie set in response (httpOnly, secure, sameSite=none)
6. User redirected to dashboard

#### Login Flow

1. User submits login form
2. Form data validated with Zod schema
3. TRPC `auth.login` mutation called
4. Better Auth verifies credentials
5. Session created in `sessions` table
6. Session cookie set in response
7. User redirected to dashboard (or callback URL if provided)

#### Protected Route Access

1. User navigates to protected route (e.g., `/dashboard`)
2. `authMiddleware` runs in route's `beforeLoad` hook
3. Middleware calls `auth.api.getSession({ headers })`
4. If no session: Redirect to `/auth/login?callbackUrl=/dashboard`
5. If session exists: Render route component

### Session Management

**Cookie Configuration**:
- Name: `work_track_session`
- httpOnly: `true` (prevents JavaScript access)
- secure: `true` (HTTPS only in production)
- sameSite: `none` (allows cross-origin requests)
- maxAge: Configurable (default: session-based)

**Session Storage**:
- Sessions stored in `sessions` table
- Linked to user via foreign key
- Includes IP address and user agent for security
- Automatically expired based on `expiresAt` timestamp

### Security Features

1. **Password Hashing**: Passwords hashed with bcrypt before storage
2. **httpOnly Cookies**: Session tokens not accessible via JavaScript
3. **CSRF Protection**: sameSite cookie attribute
4. **Secure Cookies**: HTTPS-only in production
5. **Session Expiration**: Automatic cleanup of expired sessions
6. **IP & User Agent Tracking**: Detect suspicious session activity

### Middleware Integration

**File**: `src/shared/middlewares/auth.ts`

```typescript
export async function authMiddleware({
  context,
  location
}: {
  context: RouterContext;
  location: string;
}) {
  const { data: session } = await tryCatch(
    auth.api.getSession({
      headers: context.req.headers,
    })
  );

  if (!session) {
    throw redirect({
      to: '/auth/login',
      search: { callbackUrl: location },
    });
  }

  return session;
}
```

**Usage in Routes**:

```typescript
export const Route = createFileRoute('/dashboard')({
  beforeLoad: async ({ context, location }) => {
    await authMiddleware({
      context,
      location: location.pathname,
    });
  },
  component: DashboardComponent,
});
```

---

## 8. Component Organization

### Component Hierarchy

```
src/shared/components/
├── providers/
│   └── index.tsx              # React Query + TRPC providers
├── ui/                        # Shadcn/ui components (60+)
│   ├── button.tsx
│   ├── input.tsx
│   ├── card.tsx
│   ├── field.tsx              # Custom form field wrapper
│   ├── dialog.tsx
│   ├── select.tsx
│   ├── table.tsx
│   ├── sidebar.tsx
│   └── ...                    # 50+ more components
```

### Provider Setup

**File**: `src/shared/components/providers/index.tsx`

Wraps the application with necessary context providers:

```typescript
export function Providers({ children }: ProvidersProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <TRPCProvider>
        {children}
      </TRPCProvider>
    </QueryClientProvider>
  );
}
```

**Provider Responsibilities**:
- **QueryClientProvider**: React Query for server state management
- **TRPCProvider**: TRPC client for type-safe API calls

### UI Component Library (Shadcn/ui)

Shadcn/ui components are:
- Built on Base UI React primitives
- Styled with Tailwind CSS
- Customizable through CVA (Class Variance Authority)
- Accessible by default (ARIA compliant)

**Button Component Example**:

```typescript
const buttonVariants = cva({
  base: "inline-flex items-center justify-center rounded-md transition-colors",
  variants: {
    variant: {
      default: "bg-neutral-900 text-white hover:bg-neutral-800",
      outline: "border border-neutral-300 bg-transparent hover:bg-neutral-100",
      ghost: "hover:bg-neutral-100",
      destructive: "bg-red-600 text-white hover:bg-red-700",
    },
    size: {
      default: "h-10 px-4 py-2",
      sm: "h-9 px-3",
      lg: "h-11 px-8",
      icon: "h-10 w-10",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "default",
  },
});
```

### Form Components

Custom form components built for TanStack Form integration:

- **Field**: Wrapper for form inputs with label and error display
- **FieldGroup**: Container for multiple fields
- **FieldLabel**: Accessible label component
- **FieldError**: Validation error display
- **Input**: Text/email/password input with validation states
- **Textarea**: Multi-line text input
- **Select**: Dropdown selection

**Field Component Example**:

```typescript
<Field name="email" label="Email">
  <Input
    type="email"
    placeholder="you@example.com"
  />
  <FieldError />
</Field>
```

### Component Guidelines

1. **Use Function Components**: No class components
2. **Hook Rules**: Call hooks at top level only
3. **Proper Keys**: Use unique IDs for list items (not array indices)
4. **Semantic HTML**: Use proper elements (`<button>`, `<nav>`, etc.)
5. **Accessibility**: Include ARIA attributes, alt text, labels
6. **No Inline Components**: Define components outside render functions

---

## 9. Utilities & Shared Code

### Utility Functions

#### `cn()` - Class Name Merger

**File**: `src/shared/lib/utils.ts`

Combines `clsx` with `tailwind-merge` for intelligent class name merging:

```typescript
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

**Usage**:
```typescript
cn("px-4 py-2", isActive && "bg-blue-500", className)
// Merges classes intelligently, no conflicts
```

#### `tryCatch()` - Error Handling

**File**: `src/shared/lib/try-catch.ts`

Type-safe error handling with discriminated unions:

```typescript
type Result<T, E = unknown> =
  | { data: T; error: null }
  | { data: null; error: E };

export async function tryCatch<T>(
  promise: Promise<T>
): Promise<Result<T>> {
  try {
    const data = await promise;
    return { data, error: null };
  } catch (error) {
    return { data: null, error };
  }
}
```

**Usage**:
```typescript
const { data, error } = await tryCatch(fetchUser(id));

if (error) {
  // Handle error
  console.error(error);
  return;
}

// TypeScript knows data is not null here
console.log(data.name);
```

### React Query Setup

**File**: `src/shared/lib/query-client.ts`

**Configuration**:

```typescript
{
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,        // 5 minutes
      gcTime: 30 * 60 * 1000,          // 30 minutes (cache time)
      retry: 1,                         // Retry failed queries once
      refetchOnWindowFocus: false,      // Don't refetch on window focus
    },
    mutations: {
      retry: 0,                         // Don't retry mutations
    },
  },
}
```

**Serialization**: SuperJSON for complex types (Date, Map, Set, etc.)

**Singleton Pattern**: Ensures single QueryClient instance across app

### TRPC Client Setup

**File**: `src/shared/lib/trpc.ts`

**Client Configuration**:

```typescript
{
  links: [
    httpBatchStreamLink({
      url: `${baseUrl}/api/trpc`,
      headers: () => ({
        'Content-Type': 'application/json',
      }),
      fetch: (url, options) => fetch(url, {
        ...options,
        credentials: 'include',  // Include cookies
      }),
    }),
  ],
  transformer: superjson,
}
```

**Provider & Hooks**:
- `TRPCProvider`: Wraps app with TRPC context
- `useTRPC()`: Hook to access TRPC client in components

### Custom Hooks

#### `use-mobile.ts`

Detects if the device is mobile using media queries:

```typescript
export function useMobile() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 768px)');
    setIsMobile(mediaQuery.matches);

    const handler = (e: MediaQueryListEvent) => {
      setIsMobile(e.matches);
    };

    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  return isMobile;
}
```

### Server Functions

**File**: `src/shared/actions/health.ts`

Server functions using TanStack Start's `createServerFn()`:

```typescript
export const getHealth = createServerFn().handler(() => {
  return {
    status: "ok",
    timestamp: Date.now(),
  };
});
```

Used in `/api/health` endpoint for health checks.

---

## 10. Environment Configuration

### Environment Variables

The application uses different environment variables for server and client.

### Server Environment

**File**: `src/shared/lib/env/server.ts`

**Variables**:

```typescript
{
  D1Database: Cloudflare D1 binding (work_track)
  BETTER_AUTH_SECRET: Authentication secret key
  BETTER_AUTH_URL: Base URL for auth callbacks
}
```

**Validation**: Uses Zod schemas to validate environment variables at runtime.

### Client Environment

**File**: `src/shared/lib/env/client.ts`

**Variables**:

```typescript
{
  VITE_BETTER_AUTH_URL: Public auth base URL
}
```

**Note**: Client environment variables must be prefixed with `VITE_` to be exposed to the browser.

### Environment Files

**`.env.example`**: Template for environment variables

```bash
# Authentication
BETTER_AUTH_SECRET=<generate_with_openssl_rand_base64_32>
BETTER_AUTH_URL=http://localhost:3000
VITE_BETTER_AUTH_URL=http://localhost:3000

# Database (handled by Wrangler)
# No explicit DATABASE_URL needed - uses Cloudflare D1 bindings
```

**`.env`**: Local development environment (gitignored)

**Production**: Environment variables set in Cloudflare Workers dashboard or via `wrangler secret put`

### Cloudflare Environment Modes

**Local Development** (`CLOUDFLARE_ENV=local`):
- Uses `local-work-track` D1 database
- Local development server
- No HTTPS

**Production** (`CLOUDFLARE_ENV=prod`):
- Uses `prod-work-track` D1 database
- Deployed to Cloudflare Workers
- HTTPS enabled

---

## 11. Deployment Architecture

### Platform: Cloudflare Workers

Cloudflare Workers provides:
- Global edge network (200+ locations)
- Low latency (<50ms worldwide)
- Automatic scaling
- Zero cold starts
- Built-in DDoS protection

### Configuration

**File**: `wrangler.jsonc`

**Main Settings**:

```jsonc
{
  "name": "work-track",
  "main": "@tanstack/react-start/server-entry",
  "compatibility_date": "2024-01-01",
  "compatibility_flags": ["nodejs_compat"],

  "observability": {
    "enabled": true,
    "head_sampling_rate": 1,
    "logs": {
      "enabled": true,
      "invocation_logs": true,
    },
  },

  "routes": [
    {
      "pattern": "work-track.ahargunyllib.dev",
      "custom_domain": true
    }
  ],
}
```

### Environment Configuration

#### Local Environment

```jsonc
{
  "env": {
    "local": {
      "d1_databases": [
        {
          "binding": "work_track",
          "database_name": "local-work-track",
          "database_id": "local",
          "migrations_dir": "src/server/db/migrations"
        }
      ]
    }
  }
}
```

#### Production Environment

```jsonc
{
  "env": {
    "prod": {
      "d1_databases": [
        {
          "binding": "work_track",
          "database_name": "prod-work-track",
          "database_id": "3465f2b3-f882-4f42-85f8-b4f6cad7d42a",
          "migrations_dir": "src/server/db/migrations"
        }
      ]
    }
  }
}
```

### Deployment Commands

```bash
# Build for production
pnpm build

# Deploy to Cloudflare Workers (production)
pnpm deploy

# Run migrations on production database
pnpm db:migrate:prod

# Run migrations on local database
pnpm db:migrate:local

# Generate TypeScript types for Cloudflare bindings
pnpm cf-typegen
```

### Build Output

**Directory**: `dist/`

**Contents**:
- `client/`: Client-side assets (HTML, CSS, JS)
- `server/`: Server-side bundle for Cloudflare Workers
- `manifest.json`: Asset manifest for SSR

### Observability

**Enabled Features**:
- Request logging with 100% sampling rate
- Invocation logs for debugging
- Trace collection for performance monitoring
- Log persistence for analysis

**Access Logs**:
```bash
wrangler tail work-track --env prod
```

### Custom Domain

**Production Domain**: `work-track.ahargunyllib.dev`

**SSL/TLS**: Managed by Cloudflare (automatic certificate provisioning)

**DNS**: Configured in Cloudflare DNS dashboard

---

## 12. Configuration Files

### TypeScript Configuration

**File**: `tsconfig.json`

**Key Settings**:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "moduleResolution": "bundler",

    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,

    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

**Path Aliases**: `@/` maps to `src/` for cleaner imports

### Vite Configuration

**File**: `vite.config.ts`

**Plugins**:

1. **Cloudflare Plugin**: SSR environment setup
2. **TanStack DevTools**: Development tools for React Query & Router
3. **TypeScript Paths**: Resolves `@/` aliases
4. **Tailwind CSS**: Vite integration for Tailwind
5. **TanStack React Start**: Full-stack framework setup
6. **React**: React with React Compiler for optimization

**Server Configuration**:

```typescript
{
  server: {
    port: 3000,
  },
}
```

### Biome Configuration

**File**: `biome.jsonc`

**Extends**:
- `ultracite/biome/core`: Core linting rules
- `ultracite/biome/react`: React-specific rules
- `ultracite/biome/remix`: Remix-like framework rules (compatible with TanStack Start)

**Custom Rules**:
- `noDefaultImport`: off (imports allowed from barrels)
- `useConsistentTypeDefinitions`: error (prefer `type` over `interface`)

**Commands**:

```bash
# Check for issues
pnpm check

# Auto-fix issues
pnpm fix
```

### Shadcn/UI Configuration

**File**: `components.json`

**Settings**:

```json
{
  "style": "base-nova",
  "framework": "react",
  "rsc": false,
  "tsx": true,
  "tailwind": {
    "config": "tailwind.config.ts",
    "css": "src/shared/styles/globals.css",
    "baseColor": "neutral",
    "cssVariables": true
  },
  "iconLibrary": "hugeicons",
  "aliases": {
    "components": "@/shared/components",
    "utils": "@/shared/lib/utils",
    "ui": "@/shared/components/ui"
  }
}
```

**Add Components**:

```bash
pnpm dlx shadcn add button
pnpm dlx shadcn add card
```

### Git Hooks Configuration

**File**: `lefthook.yml`

Runs code quality checks before commits:

```yaml
pre-commit:
  commands:
    lint:
      run: pnpm check
```

**Installation**:

```bash
pnpm prepare  # Installs git hooks
```

---

## 13. Architectural Patterns

### 1. Full-Stack Type Safety

**Pattern**: End-to-end type inference from database to UI

**Implementation**:
- Database schemas defined with Drizzle ORM
- TRPC infers types from schemas
- React Query hooks typed automatically
- Forms validated with Zod schemas

**Benefits**:
- No manual type definitions
- Compile-time error detection
- Refactoring safety
- IDE autocomplete everywhere

### 2. Server-Driven Authentication

**Pattern**: Authentication logic handled entirely on the server

**Implementation**:
- Better Auth manages sessions server-side
- Cookies used for state persistence (httpOnly, secure)
- No tokens exposed to client
- Context provides session to API

**Benefits**:
- Enhanced security (no token theft)
- Simpler client code
- Automatic CSRF protection
- Session revocation support

### 3. RPC-Style API (TRPC)

**Pattern**: Remote Procedure Calls instead of REST

**Implementation**:
- Functions called directly from client
- Type-safe parameters and return values
- Automatic serialization with SuperJSON
- Batch requests for efficiency

**Benefits**:
- No API versioning needed
- Eliminates API contract documentation
- Type errors caught at compile time
- Better developer experience

### 4. Layered Architecture

**Structure**:

```
┌─────────────────────────────────────┐
│   UI Layer (React Components)       │
│   - Pages, forms, layouts            │
└───────────┬─────────────────────────┘
            │
┌───────────▼─────────────────────────┐
│   State Management Layer             │
│   - React Query, TRPC, Forms         │
└───────────┬─────────────────────────┘
            │
┌───────────▼─────────────────────────┐
│   Business Logic Layer               │
│   - Server functions, middlewares    │
└───────────┬─────────────────────────┘
            │
┌───────────▼─────────────────────────┐
│   API Layer (TRPC Routers)           │
│   - Procedures, context, DTOs        │
└───────────┬─────────────────────────┘
            │
┌───────────▼─────────────────────────┐
│   Authentication Layer               │
│   - Better Auth, session management  │
└───────────┬─────────────────────────┘
            │
┌───────────▼─────────────────────────┐
│   Data Access Layer (Drizzle ORM)    │
│   - Schemas, queries, migrations     │
└───────────┬─────────────────────────┘
            │
┌───────────▼─────────────────────────┐
│   Database (SQLite / Cloudflare D1)  │
│   - Persistent storage               │
└─────────────────────────────────────┘
```

### 5. Data Management Strategy

**Server State**: React Query
- Async data from APIs
- Caching & invalidation
- Automatic refetching
- Optimistic updates

**Client State**: Zustand (available, not yet used)
- UI state (modals, themes)
- User preferences
- Transient app state

**Form State**: TanStack Form
- Local form data
- Validation state
- Error messages

**Benefits**:
- Clear separation of concerns
- Appropriate tools for each use case
- Minimal prop drilling
- Predictable state updates

### 6. Protected Routes Pattern

**Pattern**: Middleware-based route protection

**Implementation**:

```typescript
// Route definition
export const Route = createFileRoute('/dashboard')({
  beforeLoad: async ({ context, location }) => {
    // Middleware runs before component loads
    await authMiddleware({
      context,
      location: location.pathname,
    });
  },
  component: DashboardComponent,
});
```

**Benefits**:
- Server-side authentication check
- Automatic redirects with callback URLs
- No flash of unauthorized content
- Consistent protection pattern

### 7. Error Handling Strategy

**Pattern**: Discriminated unions for type-safe error handling

**Implementation**:

```typescript
const { data, error } = await tryCatch(asyncOperation());

if (error) {
  // Handle error case
  return;
}

// TypeScript knows data is not null
processData(data);
```

**Benefits**:
- Explicit error handling
- Type-safe error types
- No try-catch nesting
- Clear success/failure paths

### 8. Component Composition

**Pattern**: Shadcn/UI approach (copy components, don't import)

**Implementation**:
- Components copied to `src/shared/components/ui/`
- Full control over component code
- Styled with Tailwind CSS
- Composed from Base UI primitives

**Benefits**:
- No component library lock-in
- Customizable without ejecting
- Version control for components
- Tree-shaking friendly

---

## 14. Data Flow

### Frontend → API Flow

```
┌──────────────────────┐
│  User Action         │
│  (Click, Submit)     │
└──────────┬───────────┘
           │
┌──────────▼───────────┐
│  React Component     │
│  (Event Handler)     │
└──────────┬───────────┘
           │
┌──────────▼───────────┐
│  useTRPC() Hook      │
│  (Get TRPC client)   │
└──────────┬───────────┘
           │
┌──────────▼───────────┐
│  TRPC Mutation       │
│  trpc.auth.login     │
└──────────┬───────────┘
           │
┌──────────▼───────────┐
│  httpBatchStreamLink │
│  (Serialize request) │
└──────────┬───────────┘
           │
┌──────────▼───────────┐
│  HTTP POST           │
│  /api/trpc           │
│  credentials:include │
└──────────────────────┘
```

### Backend Processing Flow

```
┌──────────────────────┐
│  /api/trpc.$.tsx     │
│  (Route handler)     │
└──────────┬───────────┘
           │
┌──────────▼───────────┐
│  fetchRequestHandler │
│  (TRPC middleware)   │
└──────────┬───────────┘
           │
┌──────────▼───────────┐
│  createContext()     │
│  - Extract session   │
│  - Add to context    │
└──────────┬───────────┘
           │
┌──────────▼───────────┐
│  TRPC Router         │
│  - Route to procedure│
│  - Validate input    │
└──────────┬───────────┘
           │
┌──────────▼───────────┐
│  Procedure Handler   │
│  auth.login          │
└──────────┬───────────┘
           │
┌──────────▼───────────┐
│  Better Auth API     │
│  auth.api.signIn()   │
└──────────┬───────────┘
           │
┌──────────▼───────────┐
│  Drizzle ORM         │
│  - Query users       │
│  - Verify password   │
│  - Create session    │
└──────────┬───────────┘
           │
┌──────────▼───────────┐
│  SQLite D1           │
│  - Persist session   │
└──────────┬───────────┘
           │
┌──────────▼───────────┐
│  Response            │
│  - Set-Cookie header │
│  - Return data       │
└──────────────────────┘
```

### Session Persistence Flow

```
┌──────────────────────┐
│  Login Success       │
└──────────┬───────────┘
           │
┌──────────▼───────────┐
│  Better Auth         │
│  - Create session    │
│  - Generate token    │
└──────────┬───────────┘
           │
┌──────────▼───────────┐
│  Database Insert     │
│  sessions table      │
└──────────┬───────────┘
           │
┌──────────▼───────────┐
│  Set-Cookie Header   │
│  work_track_session  │
│  httpOnly, secure    │
└──────────┬───────────┘
           │
┌──────────▼───────────┐
│  Browser             │
│  - Store cookie      │
└──────────┬───────────┘
           │
┌──────────▼───────────┐
│  Subsequent Requests │
│  - Include cookie    │
│  - credentials:include│
└──────────┬───────────┘
           │
┌──────────▼───────────┐
│  Server              │
│  - Retrieve session  │
│  - Add to context    │
└──────────────────────┘
```

### Protected Route Flow

```
┌──────────────────────┐
│  Navigate to         │
│  /dashboard          │
└──────────┬───────────┘
           │
┌──────────▼───────────┐
│  TanStack Router     │
│  - Match route       │
│  - Run beforeLoad    │
└──────────┬───────────┘
           │
┌──────────▼───────────┐
│  authMiddleware      │
│  - Get session       │
└──────────┬───────────┘
           │
           ├─── Session exists ───┐
           │                       │
┌──────────▼───────────┐  ┌───────▼────────────┐
│  No Session          │  │  Session Valid     │
│  - Redirect to login │  │  - Continue        │
│  - Add callbackUrl   │  │  - Render component│
└──────────────────────┘  └────────────────────┘
```

### Form Submission Flow

```
┌──────────────────────┐
│  User Fills Form     │
└──────────┬───────────┘
           │
┌──────────▼───────────┐
│  TanStack Form       │
│  - Track field state │
│  - Real-time validate│
└──────────┬───────────┘
           │
┌──────────▼───────────┐
│  Submit Event        │
│  - Validate all      │
│  - Check errors      │
└──────────┬───────────┘
           │
           ├─── Valid ───┐
           │              │
┌──────────▼───────┐  ┌──▼──────────────────┐
│  Has Errors      │  │  Call Mutation      │
│  - Show errors   │  │  trpc.auth.login    │
│  - Focus first   │  └──┬──────────────────┘
└──────────────────┘     │
                    ┌────▼─────────────────┐
                    │  Server Processing   │
                    │  - Validate input    │
                    │  - Execute logic     │
                    └────┬─────────────────┘
                         │
                    ┌────▼─────────────────┐
                    │  Response            │
                    │  - Success: redirect │
                    │  - Error: show msg   │
                    └──────────────────────┘
```

---

## 15. Development Guidelines

### Getting Started

**Install Dependencies**:
```bash
pnpm install
```

**Set Up Environment**:
```bash
cp .env.example .env
# Edit .env with your configuration
```

**Run Development Server**:
```bash
pnpm dev
# Server runs at http://localhost:3000
```

### Database Management

**Generate Migrations**:
```bash
# After modifying schemas in src/server/db/schema/
pnpm db:generate
```

**Apply Migrations (Local)**:
```bash
pnpm db:migrate:local
```

**Apply Migrations (Production)**:
```bash
pnpm db:migrate:prod
```

### Code Quality

**Check for Issues**:
```bash
pnpm check
```

**Auto-Fix Issues**:
```bash
pnpm fix
```

**Type Check**:
```bash
pnpm typecheck
```

### Building & Deployment

**Build for Production**:
```bash
pnpm build
```

**Preview Production Build**:
```bash
pnpm preview
```

**Deploy to Cloudflare**:
```bash
pnpm deploy
# Automatically builds and deploys
```

### Adding Features

#### Add New TRPC Procedures

1. Create DTO in `src/server/trpc/dtos/`:
   ```typescript
   export const createItemInput = z.object({
     name: z.string().min(1),
     description: z.string().optional(),
   });
   ```

2. Create router in `src/server/trpc/routers/`:
   ```typescript
   export const itemsRouter = createTRPCRouter({
     create: protectedProcedure
       .input(createItemInput)
       .mutation(async ({ input, ctx }) => {
         // Implementation
       }),
   });
   ```

3. Add to main router in `src/server/trpc/routers/index.ts`:
   ```typescript
   export const trpcRouter = createTRPCRouter({
     auth: authRouter,
     items: itemsRouter,  // Add new router
   });
   ```

#### Add New Routes

1. Create file in `src/routes/`:
   ```typescript
   // src/routes/items/index.tsx
   import { createFileRoute } from '@tanstack/react-router';

   export const Route = createFileRoute('/items')({
     component: ItemsComponent,
   });

   function ItemsComponent() {
     return <div>Items</div>;
   }
   ```

2. For protected routes, add middleware:
   ```typescript
   export const Route = createFileRoute('/items')({
     beforeLoad: async ({ context, location }) => {
       await authMiddleware({
         context,
         location: location.pathname,
       });
     },
     component: ItemsComponent,
   });
   ```

#### Add UI Components

**Using Shadcn/UI**:
```bash
pnpm dlx shadcn add button
pnpm dlx shadcn add card
pnpm dlx shadcn add dialog
```

**Custom Components**:
Create in `src/shared/components/`:
```typescript
// src/shared/components/custom-component.tsx
export function CustomComponent() {
  return <div>Custom</div>;
}
```

#### Add Database Tables

1. Create schema in `src/server/db/schema/`:
   ```typescript
   export const items = sqliteTable('items', {
     id: text('id').primaryKey(),
     name: text('name').notNull(),
     userId: text('user_id')
       .notNull()
       .references(() => userTable.id, { onDelete: 'cascade' }),
     createdAt: integer('created_at', { mode: 'timestamp_ms' })
       .notNull()
       .default(sql`(unixepoch() * 1000)`),
   });
   ```

2. Generate migration:
   ```bash
   pnpm db:generate
   ```

3. Apply migration:
   ```bash
   pnpm db:migrate:local
   ```

### Best Practices

#### Type Safety

- ✅ **Use explicit types** for function parameters and return values
- ✅ **Prefer `unknown` over `any`** when type is genuinely unknown
- ✅ **Use const assertions** for immutable values
- ❌ **Avoid type assertions** (use type narrowing instead)
- ❌ **Never use `any`** (enforced by linter)

#### Error Handling

- ✅ **Use `tryCatch` utility** for async operations
- ✅ **Handle errors explicitly** in UI (show messages)
- ✅ **Throw descriptive errors** from API procedures
- ❌ **Don't swallow errors** silently
- ❌ **Don't use try-catch** without handling

#### React Best Practices

- ✅ **Use function components** exclusively
- ✅ **Call hooks at top level** only
- ✅ **Specify all hook dependencies** correctly
- ✅ **Use semantic HTML** (`<button>`, not `<div onClick>`)
- ✅ **Add accessibility attributes** (ARIA, alt, labels)
- ❌ **Don't define components inside components**
- ❌ **Don't use array indices as keys**

#### Performance

- ✅ **Use React Compiler** (automatic memoization)
- ✅ **Leverage React Query caching** (5 min stale time)
- ✅ **Batch TRPC requests** (automatic with httpBatchStreamLink)
- ✅ **Use proper image components** (when adding images)
- ❌ **Don't use `useEffect` for data fetching** (use React Query)

#### Security

- ✅ **Validate all inputs** with Zod schemas
- ✅ **Use httpOnly cookies** for sessions
- ✅ **Enable HTTPS in production** (Cloudflare handles this)
- ✅ **Use protected procedures** for authenticated routes
- ❌ **Never expose secrets** to client
- ❌ **Don't use `dangerouslySetInnerHTML`** unless necessary

### Debugging

**View Logs (Local)**:
```bash
# Logs appear in terminal where pnpm dev is running
```

**View Logs (Production)**:
```bash
wrangler tail work-track --env prod
```

**React DevTools**:
- Install browser extension
- Uncomment `<TanStackRouterDevtools />` in `__root.tsx`

**Database Inspection**:
```bash
# Local database
wrangler d1 execute local-work-track --env local --command "SELECT * FROM users"

# Production database
wrangler d1 execute prod-work-track --env prod --command "SELECT * FROM users" --remote
```

### Common Issues

**Issue**: TRPC procedures not typed correctly
- **Solution**: Restart TypeScript server in IDE

**Issue**: Database migrations not applying
- **Solution**: Check `wrangler.jsonc` for correct database ID

**Issue**: Authentication not working
- **Solution**: Verify `BETTER_AUTH_SECRET` is set and consistent

**Issue**: Components not found
- **Solution**: Check path aliases in `tsconfig.json` (`@/` → `src/`)

---

## Appendix

### File References

Quick reference for key files:

| Purpose | File Path |
|---------|-----------|
| Main router config | `src/router.tsx` |
| TRPC router | `src/server/trpc/routers/index.ts` |
| Auth procedures | `src/server/trpc/routers/auth.ts` |
| Database schemas | `src/server/db/schema/auth.ts` |
| Better Auth config | `src/shared/lib/auth/index.ts` |
| TRPC client setup | `src/shared/lib/trpc.ts` |
| React Query setup | `src/shared/lib/query-client.ts` |
| Auth middleware | `src/shared/middlewares/auth.ts` |
| Environment (server) | `src/shared/lib/env/server.ts` |
| Environment (client) | `src/shared/lib/env/client.ts` |
| Providers | `src/shared/components/providers/index.tsx` |
| Root layout | `src/routes/__root.tsx` |
| Vite config | `vite.config.ts` |
| Wrangler config | `wrangler.jsonc` |
| Drizzle config | `drizzle.config.ts` |

### Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2026-02-08 | Initial architecture documentation |

### Contributors

- Architecture: TanStack Start + TRPC + Better Auth + Cloudflare
- Implementation: work-track team
- Documentation: Generated from codebase analysis

---

**End of Architecture Documentation**
