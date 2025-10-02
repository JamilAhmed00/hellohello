# LearnFlow - AI-Powered Learning Platform

## Overview

LearnFlow is an intelligent educational platform that generates personalized learning content using AI. The application creates custom flashcards and multiple-choice quizzes based on user-specified topics, difficulty levels, and content quantity. It provides an interactive learning experience with progress tracking, timed assessments, and AI-generated feedback.

The platform follows a structured learning flow: topic creation → flashcard study → MCQ testing → results with personalized feedback.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server with HMR support
- Wouter for lightweight client-side routing
- TanStack Query (React Query) for server state management and data fetching

**UI Component System**
- Shadcn/ui component library built on Radix UI primitives
- Tailwind CSS with custom design tokens for consistent theming
- CSS variables for dynamic theming with light/dark mode support
- New York style variant with neutral base color scheme

**State Management Strategy**
- React Query for async server state with aggressive caching (staleTime: Infinity)
- React hooks (useState, useEffect) for local component state
- Custom hooks for reusable logic (useTimer, useIsMobile, useToast)
- Form state managed via React Hook Form with Zod validation

**Page Structure**
- `/` - Home page with topic creation form
- `/flashcards/:topicId` - Interactive flashcard learning interface
- `/test/:topicId` - Timed MCQ assessment
- `/results/:sessionId` - Performance analysis with AI feedback

### Backend Architecture

**Server Framework**
- Express.js with TypeScript for RESTful API
- ESM module system for modern JavaScript support
- Custom middleware for request logging and JSON response capture
- Vite middleware integration for development with HMR

**API Design Pattern**
- RESTful endpoints with clear resource-based routing
- POST `/api/topics` - Create topic and generate AI content
- GET `/api/topics/:id` - Retrieve topic details
- GET `/api/topics/:id/flashcards` - Fetch flashcards for topic
- GET `/api/topics/:id/questions` - Fetch MCQ questions
- POST `/api/test-sessions` - Submit test results
- GET `/api/test-sessions/:id` - Retrieve test session with feedback

**Storage Layer**
- In-memory storage implementation (MemStorage class) for development
- Interface-based design (IStorage) enabling future database integration
- UUID-based identifiers for all resources
- Type-safe data models using shared schema definitions

### Data Storage Solutions

**Schema Design**
- Drizzle ORM configured for PostgreSQL (production-ready)
- Shared schema definitions between client and server
- Tables: topics, flashcards, mcqQuestions, testSessions
- JSONB fields for flexible data storage (answers, options)
- Zod schemas for runtime validation and type inference

**Current Implementation**
- Memory-based storage for rapid development
- Designed for easy migration to PostgreSQL via Drizzle
- Connection string via DATABASE_URL environment variable
- Migration system ready via `db:push` script

### External Dependencies

**OpenAI Integration**
- GPT-5 model for content generation (latest as of August 2025)
- Structured JSON output for flashcards and MCQ questions
- System prompts designed for educational content quality
- Personalized feedback generation based on test performance
- API key configuration via OPENAI_API_KEY environment variable

**Database Service**
- Neon Serverless PostgreSQL configured
- Connection pooling via @neondatabase/serverless
- PostgreSQL session store ready via connect-pg-simple

**Development Tools**
- Replit-specific plugins for enhanced DX (cartographer, dev-banner, runtime error modal)
- TypeScript with strict mode and path aliases
- ESBuild for production server bundling

### Authentication & Authorization

**Current State**
- No authentication implemented (designed for single-user or demo use)
- Session management infrastructure ready (connect-pg-simple)
- Cookie-based session support prepared but not activated

**Future Consideration**
- Session middleware can be activated for user authentication
- Database schema extensible for user accounts
- Frontend state management ready for auth state via React Query

### Design Patterns & Principles

**Separation of Concerns**
- Shared schema definitions prevent duplication
- Client/server type safety via TypeScript path aliases
- Service layer isolation (OpenAI service separate from routes)
- UI components separated by domain (layout, ui)

**Error Handling**
- Centralized error responses with consistent format
- Client-side error boundaries via Vite plugin
- Toast notifications for user feedback
- Query error states handled declaratively

**Performance Optimizations**
- Aggressive React Query caching prevents unnecessary refetches
- Code splitting ready via Vite's dynamic imports
- CSS variable-based theming eliminates runtime calculations
- Tailwind JIT compilation for minimal CSS bundle