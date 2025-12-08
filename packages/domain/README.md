# @atom-technical/domain

Domain types, value objects, enums, and Zod schemas for atom-technical.

## Purpose

This package contains the core domain models and types used across the atom-technical application. It provides a single source of truth for domain entities, value objects, and type definitions.

## Usage

### Entities

```typescript
import { Task, User } from '@atom-technical/domain/entities';
```

### Types

```typescript
import type { Task, User } from '@atom-technical/domain/types';
```

### Repositories

```typescript
import { TaskRepository, UserRepository } from '@atom-technical/domain/repositories';
```

### Auth helpers

```typescript
import { AuthProvider, AuthUser } from '@atom-technical/domain/auth';
```

### Value Objects

```typescript
import { /* value objects */ } from '@atom-technical/domain/value-objects';
```

## Development

### Build

```bash
pnpm build
```

### Watch Mode

```bash
pnpm dev:watch
```

### Type Check

```bash
pnpm check-types
```

### Test

```bash
pnpm test
```

## Structure

- `entities/` - Domain entities (Task, User)
- `repositories/` - Repository interfaces (TaskRepository, UserRepository)
- `value-objects/` - Value objects for domain modeling
- `types/` - TypeScript type exports

