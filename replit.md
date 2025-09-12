# Overview

AI News Commentator is a full-stack web application that helps tech professionals and content creators discover, analyze, and create content from curated AI/tech news. The platform provides a personalized news feed, AI-powered elaborations with citations, and automated draft generation for LinkedIn and Substack posts. Users can set their preferences during onboarding, save articles for later, and generate weekly roundups of their selected content.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client-side is built with React and TypeScript using a component-based architecture. The application uses Wouter for routing and TanStack Query for state management and API communication. The UI is constructed with shadcn/ui components built on top of Radix UI primitives, styled with Tailwind CSS using a custom design system with CSS variables for theming.

**Key architectural decisions:**
- **React with TypeScript**: Provides type safety and modern development experience
- **Component composition**: Modular UI components for reusability and maintainability
- **Client-side routing**: Wouter provides lightweight routing without the complexity of React Router
- **Query-based state management**: TanStack Query handles server state, caching, and synchronization

## Backend Architecture
The server follows a RESTful API design using Express.js with TypeScript. The application implements a layered architecture with clear separation between routes, services, and data access layers. Authentication is handled through Replit's OAuth system with session-based persistence.

**Key architectural decisions:**
- **Express.js framework**: Proven, lightweight framework for REST APIs
- **Service layer pattern**: Business logic separated from route handlers for better testability
- **Type-safe database access**: Drizzle ORM provides type safety and schema management
- **Session-based authentication**: Leverages Replit's OAuth with PostgreSQL session storage

## Data Storage Architecture
The application uses PostgreSQL as the primary database with Drizzle ORM for type-safe database operations. The schema supports user preferences, article management, AI-generated content, and user interactions through a normalized relational design.

**Key architectural decisions:**
- **PostgreSQL database**: Reliable relational database for structured data and complex queries
- **Drizzle ORM**: Type-safe queries with excellent TypeScript integration
- **Schema-first design**: Database schema defined in shared TypeScript files for consistency
- **Migration-based deployments**: Structured database versioning and deployment

## AI Integration Architecture
OpenAI's API is integrated for content elaboration and draft generation. The service layer abstracts AI interactions, allowing for different content types and platforms while maintaining consistent error handling and response formatting.

**Key architectural decisions:**
- **OpenAI API integration**: Leverages GPT models for content analysis and generation
- **Service abstraction**: AI functionality encapsulated in dedicated service classes
- **Platform-specific templates**: Different content generation strategies for LinkedIn vs Substack
- **Citation tracking**: AI responses include source attribution and trust scores

# External Dependencies

## Authentication & Session Management
- **Replit OAuth**: Integrated authentication system using OpenID Connect
- **connect-pg-simple**: PostgreSQL-based session storage for server-side session management
- **passport**: Authentication middleware for handling OAuth flows

## Database & ORM
- **Neon Database**: PostgreSQL-compatible serverless database via @neondatabase/serverless
- **Drizzle ORM**: Type-safe database toolkit with drizzle-orm and drizzle-kit for migrations
- **WebSocket support**: ws library for Neon's WebSocket connections

## AI & Content Generation
- **OpenAI API**: GPT model integration for article elaboration and draft generation
- **Content processing**: AI-powered summarization, key takeaway extraction, and personalized content creation

## Frontend Dependencies
- **Radix UI**: Accessible component primitives for building the user interface
- **Tailwind CSS**: Utility-first CSS framework for styling
- **TanStack Query**: Server state management and data fetching
- **React Hook Form**: Form state management with @hookform/resolvers for validation

## Development & Build Tools
- **Vite**: Fast build tool and development server with React plugin
- **TypeScript**: Type safety across the entire application stack
- **ESBuild**: Fast JavaScript bundler for production builds
- **PostCSS**: CSS processing with Tailwind CSS integration