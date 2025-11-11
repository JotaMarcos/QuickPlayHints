# Jobs Connection - Multiplayer Matching Game

## Overview

Jobs Connection is a real-time multiplayer matching game where players work together to connect jobs with their associated items (tools, skills, and workplaces). The application features a React-based frontend with WebSocket connectivity for real-time multiplayer functionality, built on an Express.js backend.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- **React 18** with TypeScript for UI components
- **Vite** as the build tool and development server
- **TailwindCSS** with custom design tokens for styling
- **Radix UI** components for accessible, unstyled primitives
- **Zustand** for client-side state management
- **React Query** (@tanstack/react-query) for server state management

**State Management Strategy:**
The application uses multiple Zustand stores to separate concerns:
- `useJobsGame`: Manages WebSocket connection, game state, player data, and matching logic
- `useAudio`: Handles audio playback and mute state
- `useGame`: Controls game phase transitions (ready, playing, ended)

This separation allows each store to focus on a specific domain while avoiding prop drilling throughout the component tree.

**Component Structure:**
- Core game components (`JobsGame`, `Lobby`, `GameBoard`) handle the primary user flows
- UI components library based on Radix UI primitives with custom Tailwind styling
- Path aliases (`@/` for client src, `@shared/` for shared types) simplify imports

### Backend Architecture

**Technology Stack:**
- **Express.js** with TypeScript for the HTTP server
- **WebSocket (ws library)** for real-time bidirectional communication
- **Drizzle ORM** configured for PostgreSQL (schema defined, database connection via Neon serverless)

**Server Structure:**
- Single entry point (`server/index.ts`) that initializes Express and middleware
- Route registration separated into `server/routes.ts` for WebSocket game logic
- In-memory storage implementation (`MemStorage`) for user data, easily swappable with database-backed version
- Vite integration for development (HMR) and production (static file serving)

**WebSocket Game Architecture:**
The server manages game rooms where multiple players can join and collaborate. Each room maintains:
- Set of connected players (identified by player names)
- Game items (jobs and their associated tools, skills, workplaces)
- Match history (stored as pair IDs to track which items have been matched)
- Game statistics (correct matches count, hints used)

When players connect, they either create a new room or join an existing one via room code. All game actions (matching items, requesting hints, restarting) are broadcast to all players in the room to maintain synchronized state.

**Key Design Decision - In-Memory Game State:**
Game rooms and active matches are stored in memory rather than persisted to the database. This choice prioritizes:
- Low latency for real-time interactions
- Simplicity for a quick, casual game experience
- Reduced database load for transient game sessions

Trade-off: Games cannot survive server restarts, but this is acceptable for the quick-play multiplayer design.

### Data Storage Solutions

**Database Configuration:**
- PostgreSQL via Neon serverless driver (`@neondatabase/serverless`)
- Drizzle ORM for type-safe schema definitions and migrations
- Schema location: `shared/schema.ts` (shared between client and server)
- Migration output: `./migrations` directory

**User Schema:**
```typescript
users table:
- id: serial primary key
- username: text unique not null
- password: text not null
```

**Current Storage Pattern:**
The application currently uses `MemStorage` (in-memory) for user data. This allows the game to function without a live database connection during development. The storage interface (`IStorage`) defines a contract that can be implemented by a database-backed version when needed.

**Migration Path:**
To switch to persistent storage, implement `IStorage` interface with Drizzle queries and swap the storage instance in the server initialization. The interface pattern ensures no changes to route handlers.

### External Dependencies

**Real-time Communication:**
- **WebSocket (ws library):** Chosen for native WebSocket support without additional abstraction layers
- Connection established at `/ws` endpoint
- Custom message protocol defined in `@shared/schema` (GameMessage type)
- Binary message format: JSON over WebSocket

**UI Component Library:**
- **Radix UI:** Provides accessible, unstyled component primitives
- Benefits: WCAG compliance out-of-the-box, flexible styling, no opinions on visual design
- Extensive component coverage (30+ primitives included)

**Styling and Design:**
- **TailwindCSS:** Utility-first CSS framework
- **class-variance-authority:** Type-safe variant handling for components
- **clsx + tailwind-merge:** Conditional class application and conflict resolution
- Custom design system via CSS variables (colors, radii) defined in `client/index.html`

**3D/Visual Enhancements (Installed but not actively used in game logic):**
- **@react-three/fiber:** React renderer for Three.js
- **@react-three/drei:** Helper components for R3F
- **@react-three/postprocessing:** Post-processing effects
- **vite-plugin-glsl:** GLSL shader support

These libraries suggest potential for 3D visualizations or enhanced visual effects in future iterations.

**Database and ORM:**
- **Drizzle ORM:** Type-safe ORM with excellent TypeScript support
- **Drizzle Kit:** Schema management and migrations
- **@neondatabase/serverless:** Serverless Postgres driver optimized for edge environments

**Development Tools:**
- **TSX:** TypeScript execution for development server
- **esbuild:** Fast bundler for production server build
- **Vite plugins:** React support, runtime error overlay, GLSL shader compilation

**Audio Support:**
The application includes audio capabilities (hit sound, success sound) managed through the Zustand audio store, though specific audio files are not visible in the repository structure.