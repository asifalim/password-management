# Global Rules: AI Password Manager

## Project Overview

This is a secure desktop password manager application built with Tauri. The application allows users to store, manage, and generate passwords securely using client-side encryption. The UI is built with React + TypeScript using Material Design components and Tailwind CSS for a minimalist, clean interface.

**Key Features:**
- Secure password storage with client-side encryption
- User registration and authentication
- Password CRUD operations
- Password generation with customizable complexity
- Folder organization
- Clipboard integration
- Session management with auto-lock
- Import/export functionality

## Tech Stack

**Frontend:**
- React 18.2.0 + TypeScript 5.3.0
- Tauri 2.0.0 (desktop framework)
- Material-UI 5.15.0 + Material Icons
- Emotion CSS styling
- Tailwind CSS 3.4.0
- React Router 6.20.0
- React Query 3.39.3
- Zustand for state management

**Backend/Storage:**
- SQLite database (via Tauri)
- bcryptjs for password hashing
- crypto-js for encryption
- Dexie for IndexedDB operations

**Development Tools:**
- Vite 5.0.0 for bundling
- ESLint + Prettier for code quality
- TypeScript strict mode
- Vitest for testing
- @testing-library/react for component testing

**Build & Deployment:**
- Tauri CLI for desktop packaging
- GitHub Actions for CI/CD
- Automatic updater support

## Commands

### Development
```bash
npm run dev              # Start development server with Tauri
npm run tauri:dev        # Start Tauri development mode
npm run tauri            # Run Tauri CLI commands
```

### Building
```bash
npm run build            # Build for production
npm run tauri:build      # Build and package with Tauri
npm run typecheck        # TypeScript type checking
```

### Testing
```bash
npm run test             # Run Vitest tests
npm run test:ui          # Run Vitest with UI
npm run lint             # ESLint code linting
npm run format           # Prettier code formatting
```

### Project Management
```bash
# View project structure
ls -la

# Check git status
git status

# View git log
git log --oneline -10

# View current branch
git branch
```

## Structure

### Source Code Organization
```
src/
├── components/           # Reusable UI components
├── features/             # Feature-specific modules
│   ├── auth/            # Authentication module
│   │   ├── contexts/    # React contexts
│   │   ├── components/  # Auth UI components
│   │   └── api/         # API clients
│   └── passwords/        # Password management module
│       ├── contexts/    # Password-related contexts
│       ├── components/  # Password UI components
│       └── api/         # Password API clients
├── shared/               # Shared utilities and components
│   ├── components/       # Shared UI components
│   ├── hooks/           # Custom hooks
│   ├── lib/             # Shared libraries
│   ├── styles/          # Global styles
│   └── types/           # Type definitions
├── store/               # Global state management
├── api/                 # API clients
├── App.tsx              # Main application component
└── main.tsx             # React root rendering
```

### Configuration Files
- `package.json` - Project dependencies and scripts
- `tauri.conf.json` - Tauri desktop configuration
- `vite.config.ts` - Vite build configuration (if exists)
- `eslint.config.js` - ESLint configuration
- `tsconfig.json` - TypeScript configuration

### Key Directories
- `src/components/` - Reusable UI components
- `src/features/auth/` - Authentication logic
- `src/features/passwords/` - Password management logic
- `src/shared/` - Shared utilities and components
- `src/store/` - Global state management

## Patterns

### Code Patterns

**Component Structure:**
- Functional components with TypeScript
- Custom hooks for reusable logic
- Context providers for state management
- Props interfaces for component communication

**API Client Pattern:**
```typescript
// src/api/auth.ts
export const authAPI = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    return await invoke('login', { credentials });
  },
  // ... other methods
};
```

**Context Pattern:**
```typescript
// src/features/auth/contexts/AuthContext.tsx
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialState);
  // ... context logic
}
```

**Type Pattern:**
```typescript
// src/types/index.ts
export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}
```

### State Management Pattern

**React Query:**
- Used for server state management
- Automatic caching and invalidation
- Built-in loading and error states

**Zustand:**
- Simple global state management
- No boilerplate
- Persists state across components

### Security Pattern

**Client-side Encryption:**
- Master password derived to encryption key using PBKDF2
- AES-256 encryption for password storage
- No sensitive data sent to server
- Automatic session timeout and auto-lock

### Testing Pattern

**Unit Tests:**
- Vitest framework
- React Testing Library for component testing
- Mock API calls with proper error handling

**Component Tests:**
- Test component rendering and interactions
- Test accessibility features
- Test responsive behavior

## Key Files

### Essential Files to Know

1. **`src/App.tsx`** - Main application entry point
   - Contains routing configuration
   - Manages authentication flow
   - Sets up global providers

2. **`src/features/auth/contexts/AuthContext.tsx`** - Authentication context
   - Manages user authentication state
   - Handles login/logout operations
   - Provides auth state to components

3. **`src/api/auth.ts`** - Authentication API client
   - Communicates with Tauri backend
   - Handles login/register requests
   - Manages authentication tokens

4. **`src/types/index.ts`** - Type definitions
   - User, Password, and API response types
   - Shared type definitions across modules

5. **`package.json`** - Project configuration
   - Dependencies and scripts
   - Build and development commands

6. **`tauri.conf.json`** - Tauri configuration
   - Desktop app window settings
   - Security permissions
   - Build configuration

### Important Directories

- **`src/components/`** - Reusable UI components
- **`src/features/auth/`** - Authentication module
- **`src/features/passwords/`** - Password management module
- **`src/shared/`** - Shared utilities and components

## Development Guidelines

### Code Quality
- Use TypeScript strict mode
- Follow ESLint rules
- Format code with Prettier
- Write comprehensive unit tests
- Document public APIs

### Security
- Never expose encryption keys
- Implement proper input validation
- Use secure password hashing
- Implement session timeout
- Provide secure clipboard operations

### Performance
- Use React Query for efficient data fetching
- Implement lazy loading for components
- Optimize bundle size
- Use Web Workers for encryption
- Implement proper caching strategies

### User Experience
- Provide clear feedback for all actions
- Implement keyboard navigation
- Ensure accessibility compliance
- Handle errors gracefully
- Provide loading states

## Next Steps

1. **Review this AGENTS.md file** - Understand project conventions
2. **Set up development environment** - Install dependencies
3. **Explore existing code** - Look at components and features
4. **Start with authentication** - Build login/register functionality
5. **Implement password management** - Add CRUD operations
6. **Add encryption** - Implement client-side encryption
7. **Build UI components** - Create reusable components
8. **Test thoroughly** - Ensure functionality and security
9. **Package for desktop** - Use Tauri to build executable
10. **Deploy and distribute** - Release for users

## References

- [Tauri Documentation](https://tauri.app/)
- [React Documentation](https://react.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/)
- [Material-UI Documentation](https://mui.com/)
- [Tailwind CSS Documentation](https://tailwindcss.com/)
- [React Query Documentation](https://react-query.tanstack.com/)

---

*This document was generated based on the current project structure and patterns.*
*Update as the project evolves and new patterns emerge.*

Generated: June 14, 2026
Version: 1.0