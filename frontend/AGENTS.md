# Agent Guidelines for BiteBase AI

## Build/Lint/Test Commands

```bash
bun dev                    # Full development (UI + Agent)
bun dev:ui                 # Next.js frontend only (port 3000)
bun dev:agent              # LangGraph agent only (port 8123)
bun build                  # Production build
bun lint                   # ESLint check
npx tsc --noEmit          # TypeScript check (no test framework detected)
```

## Code Style Guidelines

- **Imports**: Use `@/` for src imports, relative paths for components
- **Types**: Use TypeScript interfaces, prefer type imports with `type`
- **Components**: React.forwardRef pattern for UI components, use shadcn/ui conventions
- **Naming**: PascalCase for components, camelCase for functions/variables, kebab-case for files
- **Exports**: Named exports preferred, default for React components
- **Error Handling**: Use try/catch blocks, TypeScript strict mode enabled
- **Formatting**: Prettier configured, semicolons required, double quotes
- **State**: Use shared state providers for cross-component communication
- **Database**: Prisma ORM with PostgreSQL, generate schema before changes
- **AI Actions**: Follow ActionParameters type system in ai-actions.ts
- **Performance**: Lazy load heavy components (maps, charts), use Next.js optimization
