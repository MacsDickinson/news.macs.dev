# CLAUDE.md - AI Assistant Guide

> **Last Updated**: 2025-11-14
> **Purpose**: Comprehensive guide for AI assistants working on the News Commentator application

## Table of Contents

1. [Project Overview](#project-overview)
2. [Codebase Structure](#codebase-structure)
3. [Tech Stack](#tech-stack)
4. [Development Workflows](#development-workflows)
5. [Key Conventions](#key-conventions)
6. [Architecture Patterns](#architecture-patterns)
7. [Database Schema](#database-schema)
8. [API Reference](#api-reference)
9. [Common Tasks](#common-tasks)
10. [Security Considerations](#security-considerations)
11. [Troubleshooting](#troubleshooting)

---

## Project Overview

**News Commentator** is a full-stack TypeScript application that provides AI-powered news aggregation, elaboration, and content generation for professionals. Users can:

- Curate personalized news feeds from multiple sources
- Get AI-generated elaborations on articles
- Generate platform-specific content drafts (LinkedIn/Substack)
- Create weekly news roundups
- Manage custom news sources

### Core Features

1. **Personalized News Feed** - RSS aggregation with topic/keyword filtering
2. **AI Elaboration** - OpenAI GPT-5 powered article analysis
3. **Content Generation** - Draft creation for LinkedIn and Substack
4. **Weekly Roundups** - AI-synthesized weekly summaries
5. **Source Management** - Custom RSS feed management
6. **User Onboarding** - Guided preference setup

---

## Codebase Structure

```
/home/user/news.macs.dev/
├── client/                          # Frontend React application
│   └── src/
│       ├── components/              # React components
│       │   ├── ui/                  # shadcn/ui components (47 files)
│       │   ├── Sidebar.tsx          # Main navigation
│       │   ├── NewsCard.tsx         # Article card display
│       │   ├── ElaborationPanel.tsx # AI elaboration UI
│       │   ├── DraftModal.tsx       # Draft generation dialog
│       │   ├── DraftEditModal.tsx   # Draft editing dialog
│       │   └── RichTextEditor.tsx   # TipTap rich text editor
│       ├── pages/                   # Route components
│       │   ├── landing.tsx          # Login page
│       │   ├── home.tsx             # Dashboard
│       │   ├── feed.tsx             # Main news feed
│       │   ├── onboarding.tsx       # Setup wizard
│       │   ├── sources.tsx          # Source management
│       │   ├── saved-articles.tsx   # Bookmarked articles
│       │   ├── drafts.tsx           # Draft management
│       │   └── weekly-roundup.tsx   # Roundup generator
│       ├── hooks/                   # Custom React hooks
│       │   ├── useAuth.ts           # Authentication state
│       │   ├── useOnboarding.ts     # Onboarding flow
│       │   ├── use-toast.ts         # Toast notifications
│       │   └── use-mobile.tsx       # Responsive detection
│       ├── lib/                     # Utilities
│       │   ├── queryClient.ts       # TanStack Query + API helpers
│       │   ├── utils.ts             # cn() utility
│       │   └── authUtils.ts         # Auth helpers
│       ├── App.tsx                  # Main app with routing
│       ├── main.tsx                 # React entry point
│       └── index.css                # Global styles + theme
│
├── server/                          # Backend Express application
│   ├── services/
│   │   ├── openai.ts                # OpenAI integration (GPT-5)
│   │   └── newsService.ts           # RSS feed fetching
│   ├── index.ts                     # Server entry point
│   ├── routes.ts                    # API route definitions
│   ├── replitAuth.ts                # Replit OAuth setup
│   ├── storage.ts                   # Database access layer
│   ├── db.ts                        # Drizzle ORM connection
│   └── vite.ts                      # Vite dev server middleware
│
├── shared/
│   └── schema.ts                    # Database schema + types
│
└── Configuration files (see below)
```

### Important Configuration Files

- `package.json` - Dependencies and scripts
- `tsconfig.json` - TypeScript configuration with path aliases
- `vite.config.ts` - Vite build configuration
- `tailwind.config.ts` - Tailwind CSS + design tokens
- `drizzle.config.ts` - Database ORM configuration
- `components.json` - shadcn/ui configuration

---

## Tech Stack

### Frontend

- **Framework**: React 18.3.1 with TypeScript 5.6.3
- **Routing**: Wouter 3.3.5 (lightweight, hook-based)
- **State Management**: TanStack Query 5.60.5 (server state only)
- **UI Components**: shadcn/ui (47 components, Radix UI primitives)
- **Styling**: Tailwind CSS 3.4.17 with CSS variables for theming
- **Forms**: React Hook Form 7.55.0 + Zod validation
- **Rich Text**: TipTap 3.4.2 (WYSIWYG editor)
- **Icons**: Lucide React + React Icons + FontAwesome
- **Animations**: Framer Motion 11.13.1

### Backend

- **Runtime**: Node.js with tsx (TypeScript execution)
- **Framework**: Express 4.21.2
- **Database**: Neon Serverless PostgreSQL
- **ORM**: Drizzle 0.39.1 (type-safe SQL builder)
- **Authentication**: Replit OAuth (OpenID Connect) + Passport
- **Session Store**: PostgreSQL (connect-pg-simple)
- **AI**: OpenAI 5.20.1 (GPT-5 model)
- **Validation**: Zod 3.24.2

### Build Tools

- **Build**: Vite 5.4.19 (client) + ESBuild 0.25.0 (server)
- **Dev Server**: tsx 4.19.1 (hot reload)
- **CSS**: PostCSS + Autoprefixer

---

## Development Workflows

### Getting Started

```bash
# Install dependencies
npm install

# Set up environment variables (see .env.example)
DATABASE_URL=postgresql://...
OPENAI_API_KEY=sk-...
SESSION_SECRET=random-secret
REPL_ID=your-repl-id
# ... other Replit auth vars

# Push database schema
npm run db:push

# Start development server
npm run dev  # Server on http://localhost:5000
```

### Development Commands

```bash
npm run dev       # Start dev server (tsx + Vite HMR)
npm run check     # TypeScript type checking
npm run db:push   # Push schema changes to database
npm run build     # Production build (client + server)
npm run start     # Run production server
```

### Development Server Details

- **Port**: 5000 (configurable via PORT env var)
- **Client**: Vite dev server with HMR at `/`
- **API**: Express routes at `/api/*`
- **Hot Reload**: Server auto-restarts on file changes (tsx)
- **Fast Refresh**: Client HMR preserves React state

### Making Changes

#### Adding a New Feature

1. **Define Database Schema** (if needed)
   - Edit `shared/schema.ts`
   - Run `npm run db:push`
   - Types auto-generated by Drizzle

2. **Create API Endpoint**
   - Add route in `server/routes.ts`
   - Create service function in `server/services/`
   - Add storage method in `server/storage.ts`

3. **Create UI Components**
   - Add page component in `client/src/pages/`
   - Create reusable components in `client/src/components/`
   - Use existing shadcn/ui components from `components/ui/`

4. **Add Client-Side Logic**
   - Create custom hook if needed in `client/src/hooks/`
   - Add API call in `client/src/lib/queryClient.ts`
   - Use TanStack Query for data fetching

5. **Update Routing**
   - Add route in `client/src/App.tsx`
   - Update navigation in `client/src/components/Sidebar.tsx`

#### Modifying Existing Features

1. **Find the Feature**
   - UI: Search `client/src/pages/` for route
   - API: Search `server/routes.ts` for endpoint
   - Data: Check `shared/schema.ts` for table

2. **Understand Data Flow**
   - Route → Component → Hook → API Call → Route Handler → Service → Storage → Database

3. **Make Changes**
   - Always update types in `shared/schema.ts` first
   - Update backend service logic
   - Update API endpoint if needed
   - Update frontend components/hooks last

4. **Test Changes**
   - Run `npm run check` for type errors
   - Test in browser during `npm run dev`
   - Check console for errors

---

## Key Conventions

### Code Style

1. **Naming Conventions**
   - Components: `PascalCase` (NewsCard.tsx)
   - Functions/variables: `camelCase` (fetchArticles)
   - CSS classes: `kebab-case` (news-card)
   - Constants: `UPPER_SNAKE_CASE` (MAX_ARTICLES)
   - Database tables: `camelCase` (userPreferences)

2. **File Organization**
   - One component per file
   - Co-locate related files (component + styles)
   - Index files for re-exports (client/src/components/ui/)

3. **Import Order**
   ```typescript
   // 1. External dependencies
   import React from 'react';
   import { useQuery } from '@tanstack/react-query';

   // 2. Internal absolute imports
   import { Button } from '@/components/ui/button';
   import { useAuth } from '@/hooks/useAuth';

   // 3. Relative imports
   import { NewsCard } from './NewsCard';

   // 4. Types
   import type { Article } from '@shared/schema';
   ```

### TypeScript Conventions

1. **Type Imports**
   ```typescript
   // Prefer type imports
   import type { User } from '@shared/schema';

   // Use inference where possible
   const user = await storage.getUser(id); // Type inferred
   ```

2. **Zod Schemas**
   - Define Zod schema first
   - Infer TypeScript type from schema
   - Use for both runtime validation and types
   ```typescript
   const articleSchema = z.object({
     title: z.string(),
     url: z.string().url(),
   });
   type Article = z.infer<typeof articleSchema>;
   ```

3. **Strict Mode**
   - TypeScript strict mode enabled
   - No implicit any
   - Strict null checks

### API Conventions

1. **Endpoint Naming**
   - RESTful structure: `/api/resources` (plural)
   - Actions: `/api/resources/:id/action` (POST)
   - Examples:
     - `GET /api/articles` - List
     - `POST /api/articles/:id/elaborate` - Action
     - `GET /api/articles/:id/elaborate` - Get result

2. **Request/Response Format**
   ```typescript
   // Request body (POST/PUT/PATCH)
   { data: { ...fields } }

   // Success response
   { data: { ...result } } | { data: [...items] }

   // Error response
   { error: "Error message" }
   ```

3. **Authentication**
   - Protected routes use `isAuthenticated` middleware
   - User available as `req.user` after authentication
   - Always check `req.user` exists before using

4. **Error Handling**
   ```typescript
   // Backend
   try {
     const result = await storage.method();
     res.json({ data: result });
   } catch (error) {
     console.error('Error:', error);
     res.status(500).json({ error: 'Failed to ...' });
   }

   // Frontend
   try {
     const data = await apiRequest('POST', '/api/endpoint', body);
     toast({ title: 'Success!' });
   } catch (error) {
     toast({
       title: 'Error',
       description: error.message,
       variant: 'destructive'
     });
   }
   ```

### Component Conventions

1. **Component Structure**
   ```typescript
   import React from 'react';
   import type { ComponentProps } from './types';

   interface MyComponentProps {
     title: string;
     onClick?: () => void;
   }

   export function MyComponent({ title, onClick }: MyComponentProps) {
     // Hooks at the top
     const [state, setState] = React.useState();
     const query = useQuery(...);

     // Event handlers
     const handleClick = () => { ... };

     // Early returns
     if (!data) return <Loading />;

     // Main render
     return <div>...</div>;
   }
   ```

2. **shadcn/ui Components**
   - Import from `@/components/ui/*`
   - Use Tailwind for custom styling
   - Extend with className prop
   ```typescript
   <Button variant="outline" size="lg" className="custom-class">
     Click Me
   </Button>
   ```

3. **Form Handling**
   ```typescript
   const form = useForm<FormData>({
     resolver: zodResolver(formSchema),
     defaultValues: { ... },
   });

   const onSubmit = async (data: FormData) => {
     await apiRequest('POST', '/api/endpoint', data);
   };

   <Form {...form}>
     <form onSubmit={form.handleSubmit(onSubmit)}>
       ...
     </form>
   </Form>
   ```

### Database Conventions

1. **Schema Definitions**
   - All tables in `shared/schema.ts`
   - Use serial() for auto-increment IDs
   - Always include timestamps
   ```typescript
   export const tableName = pgTable('tableName', {
     id: serial('id').primaryKey(),
     userId: integer('user_id').references(() => users.id),
     createdAt: timestamp('created_at').defaultNow().notNull(),
     updatedAt: timestamp('updated_at').defaultNow().notNull(),
   });
   ```

2. **Migrations**
   - Use `npm run db:push` for schema changes
   - Drizzle automatically detects changes
   - No manual migration files needed (using push mode)

3. **Queries**
   - Use Drizzle query builder (type-safe)
   - Always use parameterized queries (no string concatenation)
   - Prefer storage layer methods over direct queries
   ```typescript
   // Good
   const articles = await storage.getArticles(userId, { limit: 10 });

   // Avoid (unless adding new storage method)
   const articles = await db.select().from(schema.articles)
     .where(eq(schema.articles.userId, userId))
     .limit(10);
   ```

### Styling Conventions

1. **Tailwind CSS**
   - Use Tailwind utilities first
   - Custom CSS only when necessary
   - Use `cn()` helper for conditional classes
   ```typescript
   import { cn } from '@/lib/utils';

   <div className={cn(
     'base-classes',
     isActive && 'active-classes',
     className
   )} />
   ```

2. **Theme Variables**
   - Use CSS variables for colors
   - Defined in `client/src/index.css`
   - Automatically work with dark mode
   ```css
   /* index.css */
   :root {
     --background: 0 0% 100%;
     --primary: 222.2 47.4% 11.2%;
   }

   .dark {
     --background: 222.2 84% 4.9%;
     --primary: 210 40% 98%;
   }
   ```

3. **Responsive Design**
   - Mobile-first approach
   - Use Tailwind breakpoints: sm, md, lg, xl
   - Test on mobile viewport
   ```typescript
   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
   ```

---

## Architecture Patterns

### Frontend Architecture

#### 1. Component Composition

**Pattern**: Build complex UIs from simple, reusable components

```typescript
// NewsCard.tsx - Composable card component
export function NewsCard({ article, onElaborate, onSave }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{article.title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p>{article.summary}</p>
      </CardContent>
      <CardFooter>
        <Button onClick={() => onElaborate(article.id)}>
          Elaborate
        </Button>
        <Button onClick={() => onSave(article.id)}>
          Save
        </Button>
      </CardFooter>
    </Card>
  );
}
```

#### 2. Custom Hooks for Logic Encapsulation

**Pattern**: Extract reusable stateful logic into custom hooks

```typescript
// hooks/useAuth.ts
export function useAuth() {
  const { data: user, isLoading } = useQuery({
    queryKey: ['/api/auth/user'],
    queryFn: async () => {
      const response = await fetch('/api/auth/user');
      if (!response.ok) return null;
      return response.json();
    },
    retry: false,
  });

  return {
    user,
    isAuthenticated: !!user,
    isLoading,
  };
}

// Usage in components
const { user, isAuthenticated } = useAuth();
```

#### 3. TanStack Query for Server State

**Pattern**: Use TanStack Query for all server data fetching

```typescript
// Fetching data
const { data: articles, isLoading } = useQuery({
  queryKey: ['/api/articles'],
  queryFn: async () => {
    const response = await fetch('/api/articles');
    return response.json();
  },
});

// Mutations with optimistic updates
const mutation = useMutation({
  mutationFn: (id: number) =>
    apiRequest('POST', `/api/articles/${id}/actions`, {
      action: 'saved'
    }),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['/api/articles'] });
  },
});
```

#### 4. Protected Routes

**Pattern**: Redirect unauthenticated users to login

```typescript
// App.tsx
function App() {
  const { user, isLoading } = useAuth();
  const { needsOnboarding } = useOnboarding();

  if (isLoading) return <Loading />;

  return (
    <Switch>
      <Route path="/">
        {!user ? <LandingPage /> :
         needsOnboarding ? <Redirect to="/onboarding" /> :
         <HomePage />}
      </Route>
      <Route path="/feed">
        {!user ? <Redirect to="/" /> : <FeedPage />}
      </Route>
    </Switch>
  );
}
```

### Backend Architecture

#### 1. Layered Architecture

**Pattern**: Separate concerns into distinct layers

```
Routes → Services → Storage → Database
```

```typescript
// routes.ts (Route layer)
app.get('/api/articles/:id/elaborate', isAuthenticated, async (req, res) => {
  const elaboration = await openAIService.elaborateArticle(
    req.params.id,
    req.user!.id
  );
  res.json({ data: elaboration });
});

// services/openai.ts (Service layer)
export async function elaborateArticle(articleId: number, userId: number) {
  const article = await storage.getArticle(articleId);
  const prompt = buildElaborationPrompt(article);
  const response = await openai.chat.completions.create({ ... });
  return await storage.saveElaboration(userId, articleId, response);
}

// storage.ts (Storage layer)
async getArticle(id: number) {
  return await this.db.query.articles.findFirst({
    where: eq(schema.articles.id, id),
  });
}
```

#### 2. Repository Pattern (DatabaseStorage)

**Pattern**: Abstract database operations behind an interface

```typescript
// storage.ts
export interface IStorage {
  getUser(id: number): Promise<User | null>;
  createUser(data: NewUser): Promise<User>;
  getArticles(filters: ArticleFilters): Promise<Article[]>;
  // ... all database operations
}

export class DatabaseStorage implements IStorage {
  constructor(private db: PostgresJsDatabase<typeof schema>) {}

  async getUser(id: number) {
    return await this.db.query.users.findFirst({
      where: eq(schema.users.id, id),
    });
  }
  // ... implementations
}

// Export singleton instance
export const storage = new DatabaseStorage(db);
```

#### 3. Service Layer Pattern

**Pattern**: Encapsulate business logic in service modules

```typescript
// services/openai.ts
import OpenAI from 'openai';
import { storage } from '../storage';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function elaborateArticle(articleId: number, userId: number) {
  // 1. Fetch article
  const article = await storage.getArticle(articleId);

  // 2. Call OpenAI
  const completion = await openai.chat.completions.create({
    model: 'gpt-5',
    messages: [/* ... */],
  });

  // 3. Parse and save result
  const elaboration = parseElaboration(completion);
  return await storage.saveElaboration(userId, articleId, elaboration);
}
```

#### 4. Middleware Pattern

**Pattern**: Use Express middleware for cross-cutting concerns

```typescript
// Authentication middleware
export function isAuthenticated(
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ error: 'Unauthorized' });
}

// Usage
app.get('/api/protected', isAuthenticated, (req, res) => {
  // req.user is guaranteed to exist
  res.json({ data: req.user });
});
```

### Data Flow Patterns

#### 1. Optimistic Updates

**Pattern**: Update UI immediately, rollback on error

```typescript
const mutation = useMutation({
  mutationFn: (articleId: number) =>
    apiRequest('POST', `/api/articles/${articleId}/actions`, {
      action: 'saved',
    }),
  onMutate: async (articleId) => {
    // Cancel outgoing refetches
    await queryClient.cancelQueries({ queryKey: ['/api/articles'] });

    // Snapshot current value
    const previous = queryClient.getQueryData(['/api/articles']);

    // Optimistically update
    queryClient.setQueryData(['/api/articles'], (old: Article[]) =>
      old.map(a => a.id === articleId ? { ...a, saved: true } : a)
    );

    return { previous };
  },
  onError: (err, variables, context) => {
    // Rollback on error
    queryClient.setQueryData(['/api/articles'], context?.previous);
  },
  onSettled: () => {
    // Refetch after mutation
    queryClient.invalidateQueries({ queryKey: ['/api/articles'] });
  },
});
```

#### 2. Form Submission Flow

**Pattern**: React Hook Form + Zod validation + API call

```typescript
// 1. Define schema
const formSchema = z.object({
  topics: z.array(z.string()).min(1),
  keywords: z.array(z.string()),
});
type FormData = z.infer<typeof formSchema>;

// 2. Initialize form
const form = useForm<FormData>({
  resolver: zodResolver(formSchema),
  defaultValues: { topics: [], keywords: [] },
});

// 3. Handle submission
const onSubmit = async (data: FormData) => {
  try {
    await apiRequest('POST', '/api/preferences', data);
    toast({ title: 'Preferences saved!' });
  } catch (error) {
    toast({
      title: 'Error',
      description: error.message,
      variant: 'destructive',
    });
  }
};

// 4. Render form
<Form {...form}>
  <form onSubmit={form.handleSubmit(onSubmit)}>
    <FormField
      control={form.control}
      name="topics"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Topics</FormLabel>
          <FormControl>
            <MultiSelect {...field} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
    <Button type="submit">Save</Button>
  </form>
</Form>
```

---

## Database Schema

### Core Tables

#### users
```typescript
{
  id: number (PK, auto-increment)
  email: string (unique, not null)
  firstName: string | null
  lastName: string | null
  profileImageUrl: string | null
  createdAt: timestamp (default now)
  updatedAt: timestamp (default now)
}
```

**Purpose**: Store Replit OAuth user accounts

**Relationships**:
- One user → many preferences, sources, actions, elaborations, drafts

---

#### sessions
```typescript
{
  sid: string (PK)
  sess: jsonb (not null)
  expire: timestamp (not null, indexed)
}
```

**Purpose**: PostgreSQL-backed session storage for Replit auth

**Note**: Managed by connect-pg-simple middleware

---

#### sources
```typescript
{
  id: number (PK, auto-increment)
  name: string (not null)
  url: string (not null, unique)
  type: 'rss' | 'api' (not null)
  trustScore: number (1-10, default 5)
  isSystemSource: boolean (default false)
  ownerId: number | null (FK → users.id)
  createdAt: timestamp (default now)
  updatedAt: timestamp (default now)
}
```

**Purpose**: News sources (both system-wide and user-created)

**Key Points**:
- System sources: `isSystemSource = true`, `ownerId = null`
- User sources: `isSystemSource = false`, `ownerId = <user_id>`
- Users can only edit/delete their own sources
- Trust score affects article ranking

---

#### articles
```typescript
{
  id: number (PK, auto-increment)
  sourceId: number (FK → sources.id, not null)
  title: string (not null)
  summary: text | null
  content: text | null
  url: string (not null, unique)
  imageUrl: string | null
  topic: string | null
  publishedAt: timestamp | null
  fetchedAt: timestamp (default now)
  isActive: boolean (default true)
}
```

**Purpose**: News articles fetched from sources

**Indexing**: Index on `sourceId`, `publishedAt`, `isActive` for fast queries

---

#### userPreferences
```typescript
{
  userId: number (PK, FK → users.id)
  topics: string[] (default [])
  keywords: string[] (default [])
  regions: string[] (default [])
  excludedSources: number[] (default [])
  createdAt: timestamp (default now)
  updatedAt: timestamp (default now)
}
```

**Purpose**: User's content preferences for feed personalization

**Key Points**:
- One row per user (userId is PK)
- Topics: ['AI/ML', 'Cloud Computing', 'DevTools', etc.]
- Keywords: Custom user-defined keywords
- Regions: Geographical preferences
- excludedSources: Array of source IDs to filter out

---

#### userSourcePreferences
```typescript
{
  userId: number (FK → users.id)
  sourceId: number (FK → sources.id)
  isEnabled: boolean (not null)
  createdAt: timestamp (default now)
  updatedAt: timestamp (default now)

  PRIMARY KEY (userId, sourceId)
}
```

**Purpose**: Enable/disable specific sources for each user

**Key Points**:
- Composite primary key (userId, sourceId)
- Overrides default source selection
- Used in feed filtering

---

#### userArticleActions
```typescript
{
  id: number (PK, auto-increment)
  userId: number (FK → users.id, not null)
  articleId: number (FK → articles.id, not null)
  action: 'viewed' | 'saved' | 'dismissed' | 'elaborated' (not null)
  createdAt: timestamp (default now)

  UNIQUE (userId, articleId, action)
}
```

**Purpose**: Track user interactions with articles

**Key Points**:
- Multiple actions per article allowed (viewed, then saved, etc.)
- Unique constraint prevents duplicate actions
- Used for feed filtering and analytics

---

#### elaborations
```typescript
{
  id: number (PK, auto-increment)
  userId: number (FK → users.id, not null)
  articleId: number (FK → articles.id, not null)
  summary: text (not null)
  keyTakeaways: string[] (not null)
  whyItMatters: text (not null)
  citations: jsonb | null
  createdAt: timestamp (default now)
  updatedAt: timestamp (default now)

  UNIQUE (userId, articleId)
}
```

**Purpose**: AI-generated article elaborations

**Key Points**:
- One elaboration per (user, article) pair
- Citations stored as JSON array
- Generated by OpenAI GPT-5

---

#### qnaResponses
```typescript
{
  id: number (PK, auto-increment)
  userId: number (FK → users.id, not null)
  articleId: number (FK → articles.id, not null)
  responses: jsonb (not null) // Array of { question, answer }
  createdAt: timestamp (default now)
  updatedAt: timestamp (default now)

  UNIQUE (userId, articleId)
}
```

**Purpose**: User's answers to guided questions about articles

**Key Points**:
- One set of responses per (user, article)
- Used to personalize content drafts
- Format: `[{ question: string, answer: string }, ...]`

---

#### drafts
```typescript
{
  id: number (PK, auto-increment)
  userId: number (FK → users.id, not null)
  articleId: number (FK → articles.id, not null)
  platform: 'linkedin' | 'substack' (not null)
  content: text (not null)
  title: string | null
  template: string | null
  version: number (default 1)
  isPublished: boolean (default false)
  createdAt: timestamp (default now)
  updatedAt: timestamp (default now)
}
```

**Purpose**: Generated content drafts for different platforms

**Key Points**:
- Multiple drafts per article allowed (different platforms/versions)
- Version tracking for draft iterations
- Platform-specific formatting

---

#### roundups
```typescript
{
  id: number (PK, auto-increment)
  userId: number (FK → users.id, not null)
  title: string (not null)
  content: text (not null)
  articleIds: number[] (not null)
  period: 'daily' | 'weekly' | 'monthly' (not null)
  startDate: date (not null)
  endDate: date (not null)
  isPublished: boolean (default false)
  createdAt: timestamp (default now)
  updatedAt: timestamp (default now)
}
```

**Purpose**: Weekly/monthly news roundup summaries

**Key Points**:
- AI-synthesized summary of multiple articles
- articleIds stores array of referenced articles
- Period-based organization

---

### Relationship Summary

```
users (1) → (many) userPreferences
users (1) → (many) sources (as owner)
users (1) → (many) userSourcePreferences
users (1) → (many) userArticleActions
users (1) → (many) elaborations
users (1) → (many) qnaResponses
users (1) → (many) drafts
users (1) → (many) roundups

sources (1) → (many) articles
sources (1) → (many) userSourcePreferences

articles (1) → (many) userArticleActions
articles (1) → (many) elaborations
articles (1) → (many) qnaResponses
articles (1) → (many) drafts
```

---

## API Reference

### Authentication Endpoints

#### `GET /api/login`
Initiate Replit OAuth flow

**Response**: Redirects to Replit OAuth consent page

---

#### `GET /api/callback`
OAuth callback handler

**Query Params**: OAuth code and state

**Response**: Redirects to `/` with session cookie set

---

#### `GET /api/logout`
Logout and destroy session

**Response**: Redirects to `/`

---

#### `GET /api/auth/user`
Get current authenticated user

**Auth**: Required

**Response**:
```json
{
  "data": {
    "id": 1,
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "profileImageUrl": "https://..."
  }
}
```

---

### User Preferences Endpoints

#### `GET /api/preferences`
Get user's content preferences

**Auth**: Required

**Response**:
```json
{
  "data": {
    "userId": 1,
    "topics": ["AI/ML", "Cloud Computing"],
    "keywords": ["kubernetes", "docker"],
    "regions": ["North America"],
    "excludedSources": [5, 8]
  }
}
```

---

#### `POST /api/preferences`
Create or update user preferences

**Auth**: Required

**Body**:
```json
{
  "topics": ["AI/ML", "Cloud Computing"],
  "keywords": ["kubernetes", "docker"],
  "regions": ["North America"],
  "excludedSources": [5, 8]
}
```

**Response**:
```json
{
  "data": {
    "userId": 1,
    "topics": ["AI/ML", "Cloud Computing"],
    "keywords": ["kubernetes"],
    "regions": ["North America"],
    "excludedSources": [5, 8]
  }
}
```

---

### Article Endpoints

#### `GET /api/articles`
Get personalized article feed

**Auth**: Required

**Query Params**:
- `limit` (optional, default: 20) - Number of articles
- `offset` (optional, default: 0) - Pagination offset

**Response**:
```json
{
  "data": [
    {
      "id": 123,
      "title": "New AI Model Released",
      "summary": "Company X releases...",
      "content": "Full article content...",
      "url": "https://example.com/article",
      "imageUrl": "https://example.com/image.jpg",
      "topic": "AI/ML",
      "publishedAt": "2025-11-14T10:00:00Z",
      "source": {
        "id": 1,
        "name": "Tech News",
        "trustScore": 8
      }
    }
  ]
}
```

---

#### `POST /api/articles/:id/actions`
Record user action on article

**Auth**: Required

**Path Params**: `id` - Article ID

**Body**:
```json
{
  "action": "saved" | "dismissed" | "viewed" | "elaborated"
}
```

**Response**:
```json
{
  "data": {
    "id": 456,
    "userId": 1,
    "articleId": 123,
    "action": "saved",
    "createdAt": "2025-11-14T10:00:00Z"
  }
}
```

---

#### `GET /api/saved-articles`
Get user's saved articles

**Auth**: Required

**Response**:
```json
{
  "data": [
    {
      "id": 123,
      "title": "Saved Article",
      "summary": "...",
      "savedAt": "2025-11-14T10:00:00Z"
    }
  ]
}
```

---

#### `POST /api/articles/:id/elaborate`
Generate AI elaboration for article

**Auth**: Required

**Path Params**: `id` - Article ID

**Response**:
```json
{
  "data": {
    "id": 789,
    "summary": "Detailed AI-generated summary...",
    "keyTakeaways": [
      "Key point 1",
      "Key point 2",
      "Key point 3"
    ],
    "whyItMatters": "Explanation of business impact...",
    "citations": [
      {
        "text": "Quoted text",
        "source": "Original article"
      }
    ]
  }
}
```

---

#### `GET /api/articles/:id/elaborate`
Get existing elaboration for article

**Auth**: Required

**Path Params**: `id` - Article ID

**Response**: Same as POST response, or 404 if not exists

---

#### `POST /api/articles/:id/qna`
Save Q&A responses for article

**Auth**: Required

**Path Params**: `id` - Article ID

**Body**:
```json
{
  "responses": [
    {
      "question": "How will this impact your industry?",
      "answer": "User's detailed response..."
    },
    {
      "question": "What challenges do you foresee?",
      "answer": "User's response..."
    }
  ]
}
```

**Response**:
```json
{
  "data": {
    "id": 999,
    "userId": 1,
    "articleId": 123,
    "responses": [...]
  }
}
```

---

#### `POST /api/articles/:id/draft`
Generate content draft from article

**Auth**: Required

**Path Params**: `id` - Article ID

**Body**:
```json
{
  "platform": "linkedin" | "substack",
  "template": "analysis" | "commentary" | "announcement"
}
```

**Response**:
```json
{
  "data": {
    "id": 888,
    "userId": 1,
    "articleId": 123,
    "platform": "linkedin",
    "title": "Draft Title",
    "content": "AI-generated draft content...",
    "template": "analysis",
    "version": 1,
    "isPublished": false,
    "createdAt": "2025-11-14T10:00:00Z"
  }
}
```

---

### Draft Management Endpoints

#### `GET /api/drafts`
Get user's drafts

**Auth**: Required

**Response**:
```json
{
  "data": [
    {
      "id": 888,
      "articleId": 123,
      "platform": "linkedin",
      "title": "Draft Title",
      "content": "Draft content...",
      "version": 2,
      "isPublished": false,
      "createdAt": "2025-11-14T10:00:00Z",
      "updatedAt": "2025-11-14T11:00:00Z"
    }
  ]
}
```

---

#### `PUT /api/drafts/:id`
Update draft content

**Auth**: Required

**Path Params**: `id` - Draft ID

**Body**:
```json
{
  "title": "Updated Title",
  "content": "Updated content...",
  "isPublished": false
}
```

**Response**: Updated draft object

**Security**: Users can only update their own drafts

---

#### `DELETE /api/drafts/:id`
Delete draft

**Auth**: Required

**Path Params**: `id` - Draft ID

**Response**:
```json
{
  "data": { "success": true }
}
```

**Security**: Users can only delete their own drafts

---

### Roundup Endpoints

#### `POST /api/roundup`
Generate weekly roundup

**Auth**: Required

**Body**:
```json
{
  "period": "daily" | "weekly" | "monthly",
  "startDate": "2025-11-07",
  "endDate": "2025-11-14",
  "articleIds": [123, 456, 789]
}
```

**Response**:
```json
{
  "data": {
    "id": 777,
    "userId": 1,
    "title": "Weekly Tech Roundup: Nov 7-14",
    "content": "AI-synthesized roundup content...",
    "articleIds": [123, 456, 789],
    "period": "weekly",
    "startDate": "2025-11-07",
    "endDate": "2025-11-14",
    "isPublished": false
  }
}
```

---

#### `GET /api/roundups`
Get user's roundup history

**Auth**: Required

**Response**:
```json
{
  "data": [
    {
      "id": 777,
      "title": "Weekly Tech Roundup",
      "period": "weekly",
      "startDate": "2025-11-07",
      "endDate": "2025-11-14",
      "createdAt": "2025-11-14T10:00:00Z"
    }
  ]
}
```

---

### Source Management Endpoints

#### `GET /api/sources`
Get all accessible sources (system + user-owned)

**Auth**: Required

**Response**:
```json
{
  "data": [
    {
      "id": 1,
      "name": "TechCrunch",
      "url": "https://techcrunch.com/feed",
      "type": "rss",
      "trustScore": 8,
      "isSystemSource": true,
      "ownerId": null
    },
    {
      "id": 10,
      "name": "My Custom Blog",
      "url": "https://myblog.com/feed",
      "type": "rss",
      "trustScore": 5,
      "isSystemSource": false,
      "ownerId": 1
    }
  ]
}
```

---

#### `GET /api/system-sources`
Get only system-wide sources

**Auth**: Required

**Response**: Array of system sources

---

#### `GET /api/my-sources`
Get only user's owned sources

**Auth**: Required

**Response**: Array of user-owned sources

---

#### `POST /api/sources`
Create custom source

**Auth**: Required

**Body**:
```json
{
  "name": "My Custom Source",
  "url": "https://example.com/feed",
  "type": "rss",
  "trustScore": 7
}
```

**Response**:
```json
{
  "data": {
    "id": 20,
    "name": "My Custom Source",
    "url": "https://example.com/feed",
    "type": "rss",
    "trustScore": 7,
    "isSystemSource": false,
    "ownerId": 1
  }
}
```

---

#### `PUT /api/sources/:id`
Update user's source

**Auth**: Required

**Path Params**: `id` - Source ID

**Body**:
```json
{
  "name": "Updated Name",
  "url": "https://updated.com/feed",
  "trustScore": 8
}
```

**Response**: Updated source object

**Security**: Users can only update sources they own

---

#### `DELETE /api/sources/:id`
Delete user's source

**Auth**: Required

**Path Params**: `id` - Source ID

**Response**:
```json
{
  "data": { "success": true }
}
```

**Security**: Users can only delete sources they own

---

#### `PATCH /api/sources/:id/preference`
Enable/disable source for feed

**Auth**: Required

**Path Params**: `id` - Source ID

**Body**:
```json
{
  "isEnabled": true | false
}
```

**Response**:
```json
{
  "data": {
    "userId": 1,
    "sourceId": 5,
    "isEnabled": true
  }
}
```

---

### Admin Endpoints

#### `POST /api/admin/system-sources`
Create system-wide source

**Auth**: Required (admin only - check needed)

**Body**:
```json
{
  "name": "Official Tech Blog",
  "url": "https://official.com/feed",
  "type": "rss",
  "trustScore": 9
}
```

**Response**: Created source object with `isSystemSource: true`

---

#### `POST /api/admin/fetch-news`
Trigger news fetch from all sources

**Auth**: Required (admin only)

**Response**:
```json
{
  "data": {
    "fetchedCount": 45,
    "sources": [1, 2, 3, 4]
  }
}
```

---

## Common Tasks

### Adding a New Page

1. **Create page component**
   ```bash
   # Create file: client/src/pages/my-feature.tsx
   ```

   ```typescript
   import { useQuery } from '@tanstack/react-query';
   import { Card } from '@/components/ui/card';
   import { useAuth } from '@/hooks/useAuth';

   export function MyFeaturePage() {
     const { user } = useAuth();
     const { data, isLoading } = useQuery({
       queryKey: ['/api/my-feature'],
     });

     if (isLoading) return <div>Loading...</div>;

     return (
       <div className="container mx-auto p-4">
         <h1 className="text-3xl font-bold mb-4">My Feature</h1>
         <Card>
           {/* Your content */}
         </Card>
       </div>
     );
   }
   ```

2. **Add route**
   ```typescript
   // client/src/App.tsx
   import { MyFeaturePage } from './pages/my-feature';

   <Route path="/my-feature">
     {!user ? <Redirect to="/" /> : <MyFeaturePage />}
   </Route>
   ```

3. **Update navigation**
   ```typescript
   // client/src/components/Sidebar.tsx
   <nav>
     <Link href="/my-feature">
       <Icon /> My Feature
     </Link>
   </nav>
   ```

---

### Adding a New API Endpoint

1. **Define route**
   ```typescript
   // server/routes.ts
   app.get('/api/my-feature', isAuthenticated, async (req, res) => {
     try {
       const data = await storage.getMyFeatureData(req.user!.id);
       res.json({ data });
     } catch (error) {
       console.error('Error:', error);
       res.status(500).json({ error: 'Failed to fetch data' });
     }
   });
   ```

2. **Add storage method**
   ```typescript
   // server/storage.ts
   export class DatabaseStorage {
     async getMyFeatureData(userId: number) {
       return await this.db.query.myTable.findMany({
         where: eq(schema.myTable.userId, userId),
       });
     }
   }
   ```

3. **Create service (if complex logic)**
   ```typescript
   // server/services/myService.ts
   import { storage } from '../storage';

   export async function processMyFeature(userId: number) {
     const data = await storage.getMyFeatureData(userId);
     // Complex processing logic
     return processedData;
   }
   ```

---

### Adding a Database Table

1. **Define schema**
   ```typescript
   // shared/schema.ts
   export const myTable = pgTable('my_table', {
     id: serial('id').primaryKey(),
     userId: integer('user_id').references(() => users.id).notNull(),
     data: text('data').notNull(),
     createdAt: timestamp('created_at').defaultNow().notNull(),
     updatedAt: timestamp('updated_at').defaultNow().notNull(),
   });

   // Add to schema export
   export const schema = {
     // ... existing tables
     myTable,
   };

   // Export type
   export type MyTable = typeof myTable.$inferSelect;
   export type NewMyTable = typeof myTable.$inferInsert;
   ```

2. **Push to database**
   ```bash
   npm run db:push
   ```

3. **Add storage methods**
   ```typescript
   // server/storage.ts
   async createMyTable(data: NewMyTable) {
     const [result] = await this.db.insert(schema.myTable)
       .values(data)
       .returning();
     return result;
   }

   async getMyTableByUserId(userId: number) {
     return await this.db.query.myTable.findMany({
       where: eq(schema.myTable.userId, userId),
     });
   }
   ```

---

### Adding a UI Component

1. **Use existing shadcn/ui component**
   ```typescript
   import { Button } from '@/components/ui/button';
   import { Card, CardContent, CardHeader } from '@/components/ui/card';

   <Card>
     <CardHeader>Title</CardHeader>
     <CardContent>
       <Button>Click Me</Button>
     </CardContent>
   </Card>
   ```

2. **Create custom component**
   ```typescript
   // client/src/components/MyComponent.tsx
   import { Card } from '@/components/ui/card';
   import { cn } from '@/lib/utils';

   interface MyComponentProps {
     title: string;
     className?: string;
   }

   export function MyComponent({ title, className }: MyComponentProps) {
     return (
       <Card className={cn('p-4', className)}>
         <h2>{title}</h2>
       </Card>
     );
   }
   ```

3. **Add new shadcn/ui component**
   ```bash
   # Install from shadcn/ui (if needed)
   npx shadcn-ui@latest add <component-name>
   ```

---

### Integrating OpenAI

1. **Use existing service**
   ```typescript
   // server/services/openai.ts already exists
   import { elaborateArticle } from './services/openai';

   // In route handler
   const elaboration = await elaborateArticle(articleId, userId);
   ```

2. **Add new AI feature**
   ```typescript
   // server/services/openai.ts
   export async function myNewAIFeature(prompt: string) {
     const completion = await openai.chat.completions.create({
       model: 'gpt-5',
       messages: [
         { role: 'system', content: 'You are a helpful assistant.' },
         { role: 'user', content: prompt },
       ],
       temperature: 0.7,
     });

     return completion.choices[0].message.content;
   }
   ```

---

### Implementing Form with Validation

1. **Define Zod schema**
   ```typescript
   import { z } from 'zod';

   const formSchema = z.object({
     email: z.string().email('Invalid email'),
     name: z.string().min(2, 'Name must be at least 2 characters'),
     age: z.number().int().min(18, 'Must be 18 or older'),
   });

   type FormData = z.infer<typeof formSchema>;
   ```

2. **Create form**
   ```typescript
   import { useForm } from 'react-hook-form';
   import { zodResolver } from '@hookform/resolvers/zod';
   import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
   import { Input } from '@/components/ui/input';
   import { Button } from '@/components/ui/button';

   const form = useForm<FormData>({
     resolver: zodResolver(formSchema),
     defaultValues: {
       email: '',
       name: '',
       age: 18,
     },
   });

   const onSubmit = async (data: FormData) => {
     await apiRequest('POST', '/api/endpoint', data);
   };

   <Form {...form}>
     <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
       <FormField
         control={form.control}
         name="email"
         render={({ field }) => (
           <FormItem>
             <FormLabel>Email</FormLabel>
             <FormControl>
               <Input type="email" {...field} />
             </FormControl>
             <FormMessage />
           </FormItem>
         )}
       />
       <Button type="submit">Submit</Button>
     </form>
   </Form>
   ```

---

### Working with Sessions

1. **Access session in route**
   ```typescript
   app.get('/api/endpoint', isAuthenticated, (req, res) => {
     // User is available after isAuthenticated middleware
     const user = req.user; // Type: Express.User
     const userId = req.user!.id;
   });
   ```

2. **Modify session**
   ```typescript
   // Session data is automatically managed by Passport
   // User object stored in session after login
   // Access via req.user
   ```

---

### Fetching RSS Feeds

1. **Use existing service**
   ```typescript
   // server/services/newsService.ts
   import { fetchNewsFromSource } from './services/newsService';

   // Fetch from specific source
   const articles = await fetchNewsFromSource(sourceId);

   // Fetch from all sources
   const allArticles = await fetchAllNews();
   ```

2. **Add new RSS parser**
   ```typescript
   // Already implemented in newsService.ts
   // Uses standard RSS parsing library
   ```

---

## Security Considerations

### Authentication & Authorization

1. **Always use `isAuthenticated` middleware**
   ```typescript
   // GOOD
   app.get('/api/protected', isAuthenticated, (req, res) => { ... });

   // BAD - No authentication
   app.get('/api/protected', (req, res) => { ... });
   ```

2. **Check resource ownership**
   ```typescript
   // Example: Updating a draft
   app.put('/api/drafts/:id', isAuthenticated, async (req, res) => {
     const draft = await storage.getDraft(req.params.id);

     // CRITICAL: Verify ownership
     if (draft.userId !== req.user!.id) {
       return res.status(403).json({ error: 'Forbidden' });
     }

     // Proceed with update
   });
   ```

3. **Never trust client input**
   ```typescript
   // GOOD - Validate with Zod
   const schema = z.object({ title: z.string().max(200) });
   const validated = schema.parse(req.body);

   // BAD - Direct use
   const title = req.body.title; // Could be anything!
   ```

### Database Security

1. **Always use parameterized queries**
   ```typescript
   // GOOD - Drizzle handles parameterization
   await db.select().from(schema.articles)
     .where(eq(schema.articles.id, articleId));

   // BAD - SQL injection risk
   await db.execute(`SELECT * FROM articles WHERE id = ${articleId}`);
   ```

2. **Validate foreign key relationships**
   ```typescript
   // Before creating a record with FK
   const source = await storage.getSource(sourceId);
   if (!source) {
     return res.status(404).json({ error: 'Source not found' });
   }
   ```

3. **Use transactions for atomic operations**
   ```typescript
   await db.transaction(async (tx) => {
     await tx.insert(schema.drafts).values({ ... });
     await tx.insert(schema.userArticleActions).values({ ... });
   });
   ```

### API Security

1. **Rate limiting** (not implemented - consider adding)
   ```typescript
   // TODO: Add rate limiting middleware
   // Suggested: express-rate-limit
   ```

2. **Input validation**
   ```typescript
   // Always validate request body
   const bodySchema = z.object({
     action: z.enum(['saved', 'dismissed', 'viewed', 'elaborated']),
   });

   try {
     const validated = bodySchema.parse(req.body);
   } catch (error) {
     return res.status(400).json({ error: 'Invalid input' });
   }
   ```

3. **Error messages**
   ```typescript
   // GOOD - Generic error
   res.status(404).json({ error: 'Not found' });

   // BAD - Leaks information
   res.status(404).json({ error: 'User ID 123 not found in database' });
   ```

### Session Security

1. **Session configuration**
   ```typescript
   // server/index.ts
   app.use(session({
     secret: process.env.SESSION_SECRET!, // Strong random secret
     resave: false,
     saveUninitialized: false,
     cookie: {
       secure: process.env.NODE_ENV === 'production', // HTTPS only in prod
       httpOnly: true, // Prevent XSS
       maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
       sameSite: 'lax', // CSRF protection
     },
   }));
   ```

2. **Session storage**
   - PostgreSQL-backed (more secure than memory)
   - Sessions expire automatically
   - Cleared on logout

### OpenAI API Security

1. **API key protection**
   ```typescript
   // GOOD - Use environment variable
   const openai = new OpenAI({
     apiKey: process.env.OPENAI_API_KEY,
   });

   // BAD - Hardcoded
   const openai = new OpenAI({ apiKey: 'sk-...' });
   ```

2. **Sanitize user input to AI**
   ```typescript
   // Be cautious with user-provided content in prompts
   const sanitizedInput = userInput
     .replace(/[<>]/g, '') // Remove potential injection
     .substring(0, 1000); // Limit length
   ```

3. **Cost controls**
   - Set max_tokens limits
   - Monitor API usage
   - Implement user quotas (TODO)

### XSS Prevention

1. **React automatically escapes**
   ```typescript
   // Safe - React escapes by default
   <div>{userInput}</div>

   // Dangerous - Only use for trusted HTML
   <div dangerouslySetInnerHTML={{ __html: trustedHtml }} />
   ```

2. **Rich text editor**
   - TipTap sanitizes HTML
   - Configure allowed tags/attributes
   - Never render user HTML directly

### CSRF Protection

1. **SameSite cookies**
   - Configured in session setup
   - Prevents cross-site requests

2. **OAuth state parameter**
   - Replit OAuth handles this
   - Validates state on callback

---

## Troubleshooting

### Common Issues

#### 1. Database Connection Errors

**Symptom**: `Error: connect ECONNREFUSED` or timeout

**Solutions**:
- Check `DATABASE_URL` environment variable
- Verify Neon database is running
- Check network/firewall rules
- Test connection: `psql $DATABASE_URL`

#### 2. Authentication Loop

**Symptom**: Redirects to login repeatedly

**Solutions**:
- Check `SESSION_SECRET` is set
- Verify session table exists: `npm run db:push`
- Clear browser cookies
- Check Replit OAuth configuration (REPL_ID, ISSUER_URL)

#### 3. TypeScript Errors

**Symptom**: Type errors in IDE or `npm run check`

**Solutions**:
- Run `npm install` to update types
- Check `tsconfig.json` path aliases
- Restart TypeScript server in IDE
- Clear `.tsbuildinfo` cache

#### 4. Vite HMR Not Working

**Symptom**: Changes don't reflect in browser

**Solutions**:
- Check browser console for errors
- Restart dev server: `npm run dev`
- Clear browser cache (Ctrl+Shift+R)
- Check file watcher limits: `ulimit -n 10000`

#### 5. API 401 Unauthorized

**Symptom**: API calls return 401 even when logged in

**Solutions**:
- Check session cookie is set (DevTools → Application → Cookies)
- Verify `isAuthenticated` middleware is working
- Check CORS settings if frontend/backend on different domains
- Clear session and re-login

#### 6. OpenAI API Errors

**Symptom**: Elaboration/draft generation fails

**Solutions**:
- Verify `OPENAI_API_KEY` is set correctly
- Check API quota/billing
- Review rate limits
- Check error message for specific issue

#### 7. Database Schema Mismatch

**Symptom**: Drizzle errors about missing columns/tables

**Solutions**:
- Run `npm run db:push` to sync schema
- Check `shared/schema.ts` for syntax errors
- Verify database connection
- Manual fix: Connect to DB and check schema

#### 8. Build Errors

**Symptom**: `npm run build` fails

**Solutions**:
- Run `npm run check` first
- Fix TypeScript errors
- Check all imports are valid
- Clear `dist/` and rebuild
- Check for missing dependencies

---

### Debugging Tips

#### 1. Backend Debugging

```typescript
// Add console.logs strategically
console.log('User ID:', req.user?.id);
console.log('Request body:', req.body);

// Use try-catch with detailed logging
try {
  const result = await storage.method();
  console.log('Success:', result);
} catch (error) {
  console.error('Full error:', error);
  console.error('Stack trace:', error.stack);
}
```

#### 2. Frontend Debugging

```typescript
// React Query DevTools (already included)
// Open browser console → Query DevTools tab

// Log render cycles
useEffect(() => {
  console.log('Component rendered', { user, data });
}, [user, data]);

// Debug TanStack Query
const query = useQuery({
  queryKey: ['/api/articles'],
  queryFn: async () => {
    console.log('Fetching articles...');
    const result = await fetch('/api/articles');
    console.log('Result:', result);
    return result.json();
  },
});
```

#### 3. Database Debugging

```bash
# Connect to database
psql $DATABASE_URL

# Check table structure
\d users
\d articles

# Query directly
SELECT * FROM users WHERE id = 1;
SELECT * FROM sessions WHERE sid = 'xxx';
```

#### 4. Network Debugging

- Open DevTools → Network tab
- Filter by XHR/Fetch
- Check request headers (cookies, auth)
- Inspect response bodies
- Look for CORS errors in console

---

### Performance Optimization

#### 1. Database Query Optimization

```typescript
// GOOD - Select specific fields
await db.select({
  id: schema.articles.id,
  title: schema.articles.title,
}).from(schema.articles);

// BAD - Select all fields when not needed
await db.select().from(schema.articles);

// GOOD - Use indexes
// Add indexes to frequently queried columns in schema
index('idx_user_id').on(schema.articles.userId)

// GOOD - Limit results
.limit(20).offset(offset)

// GOOD - Use joins instead of N+1 queries
await db.select()
  .from(schema.articles)
  .leftJoin(schema.sources, eq(schema.articles.sourceId, schema.sources.id));
```

#### 2. React Query Optimization

```typescript
// Set appropriate stale times
const query = useQuery({
  queryKey: ['/api/articles'],
  staleTime: 5 * 60 * 1000, // 5 minutes
});

// Prefetch on hover
const queryClient = useQueryClient();
<Link
  onMouseEnter={() => queryClient.prefetchQuery(['/api/article', id])}
>

// Use optimistic updates (see Architecture Patterns)
```

#### 3. Bundle Size Optimization

```typescript
// Import only what you need
import { Button } from '@/components/ui/button';
// Not: import * as UI from '@/components/ui';

// Lazy load heavy components
const RichTextEditor = lazy(() => import('@/components/RichTextEditor'));
```

---

### Environment Variables Reference

```bash
# Required
DATABASE_URL=postgresql://user:pass@host/db
OPENAI_API_KEY=sk-...
SESSION_SECRET=random-secret-min-32-chars

# Replit OAuth (Required for auth)
REPL_ID=your-repl-id
ISSUER_URL=https://replit.com
REPLIT_DOMAINS=repl.co,replit.dev

# Optional
PORT=5000
NODE_ENV=development|production
```

---

## Additional Resources

### Key Files to Reference

- **Database Schema**: `shared/schema.ts` - Source of truth for all tables
- **API Routes**: `server/routes.ts` - All endpoint definitions
- **Storage Layer**: `server/storage.ts` - Database access methods
- **Auth Setup**: `server/replitAuth.ts` - OAuth configuration
- **Query Client**: `client/src/lib/queryClient.ts` - API helpers
- **Types**: `shared/schema.ts` - Exported TypeScript types
- **UI Components**: `client/src/components/ui/` - 47 shadcn components

### External Documentation

- **React**: https://react.dev
- **TypeScript**: https://www.typescriptlang.org/docs
- **Tailwind CSS**: https://tailwindcss.com/docs
- **shadcn/ui**: https://ui.shadcn.com
- **TanStack Query**: https://tanstack.com/query/latest/docs
- **Drizzle ORM**: https://orm.drizzle.team/docs
- **Express**: https://expressjs.com
- **OpenAI API**: https://platform.openai.com/docs
- **Wouter**: https://github.com/molefrog/wouter
- **React Hook Form**: https://react-hook-form.com
- **Zod**: https://zod.dev

### Quick Reference Commands

```bash
# Development
npm run dev              # Start dev server
npm run check            # Type check
npm run db:push          # Sync database schema

# Production
npm run build            # Build for production
npm run start            # Run production server

# Database
psql $DATABASE_URL       # Connect to database
\dt                      # List tables
\d tablename             # Describe table
```

---

## Conclusion

This codebase is well-structured, modern, and follows best practices for full-stack TypeScript development. Key principles to remember:

1. **Type Safety First** - Use TypeScript strictly, validate with Zod
2. **Separation of Concerns** - Keep layers distinct (Routes → Services → Storage)
3. **Security by Default** - Always authenticate, validate, and authorize
4. **User Experience** - Loading states, error handling, optimistic updates
5. **Code Reusability** - Use existing components, hooks, and services

When in doubt, follow existing patterns in the codebase. The architecture is consistent and well-organized, making it easy to extend and maintain.

---

**Last Updated**: 2025-11-14
**Maintainer**: AI Assistant
**Version**: 1.0.0
