# Atom Technical - Challenge Técnico

Aplicación de lista de tareas desarrollada como challenge técnico, implementando las mejores prácticas de Angular y arquitectura hexagonal en el backend.

## 📋 Descripción del Proyecto

Este proyecto es una aplicación completa de gestión de tareas que incluye:

- **Frontend:** Aplicación Angular 21 con arquitectura basada en features
- **Backend:** API REST con Express + TypeScript y Cloud Functions
- **Base de Datos:** Firebase Firestore
- **Documentación:** Sitio de documentación con Fumadocs

## 🏗️ Estructura del Monorepo

```
atom-technical/
├── apps/
│   ├── web/          # Angular Frontend Application
│   ├── server/       # Express Backend + Cloud Functions
│   └── docs/         # Fumadocs Documentation Site
├── packages/
│   ├── ui/           # Shared UI Components Library
│   └── typescript-config/  # Shared TypeScript configurations
└── pnpm-workspace.yaml
```

## 🚀 Inicio Rápido

### Prerrequisitos

- Node.js >= 18
- pnpm >= 9.0.0
- Firebase CLI (para deploy)

### Instalación

```bash
# Instalar dependencias
pnpm install

# Iniciar todos los proyectos en modo desarrollo
pnpm dev

# O iniciar proyectos específicos
pnpm --filter web dev      # Angular app (puerto 4200)
pnpm --filter server dev   # Express server (puerto 3000)
pnpm --filter docs dev     # Documentation (puerto 4000)
```

## 📦 Aplicaciones

### Web (Angular)

Aplicación frontend desarrollada con Angular 21.

```bash
# Desarrollo
pnpm --filter web start

# Build
pnpm --filter web build

# Tests
pnpm --filter web test
```

**Tecnologías:**
- Angular 21
- Angular Material
- Tailwind CSS
- RxJS
- TypeScript 5.9

### Server (Express + Cloud Functions)

API REST con Express y TypeScript, deployable en Firebase Cloud Functions.

```bash
# Desarrollo local
pnpm --filter server dev

# Build
pnpm --filter server build

# Deploy a Cloud Functions
pnpm --filter server deploy:functions
```

**Tecnologías:**
- Express 5
- TypeScript
- Firebase Cloud Functions
- Firebase Firestore
- Arquitectura Hexagonal (DDD)

### Docs (Fumadocs)

Sitio de documentación generado con Fumadocs y Next.js.

```bash
# Desarrollo
pnpm --filter docs dev

# Build
pnpm --filter docs build
```

**Acceso:** http://localhost:4000

## 📚 Documentación

La documentación completa del proyecto está disponible en:

- **Local:** http://localhost:4000/docs
- **Archivos:** `apps/docs/content/docs/`

### Documentación Disponible

- [Requisitos del Challenge](/docs/requirements)
- [Especificación de Implementación](/docs/implementation-spec)
- [Plan de Implementación](/docs/implementation-plan)

## 🛠️ Scripts Disponibles

### Desde la raíz del proyecto

```bash
# Desarrollo
pnpm dev              # Inicia todos los proyectos

# Build
pnpm build            # Construye todos los proyectos

# Lint
pnpm lint             # Ejecuta lint en todos los proyectos

# Tests
pnpm test             # Ejecuta tests en todos los proyectos
```

### Scripts por aplicación

```bash
# Web (Angular)
pnpm --filter web start
pnpm --filter web build
pnpm --filter web test

# Server (Express)
pnpm --filter server dev
pnpm --filter server build
pnpm --filter server deploy:functions

# Docs (Fumadocs)
pnpm --filter docs dev
pnpm --filter docs build
```

## 🏛️ Arquitectura

### Frontend (Angular)

- **Arquitectura:** Feature-based structure
- **Estado:** RxJS Observables
- **Routing:** Lazy loading con guards
- **UI:** Angular Material + Tailwind CSS

### Backend (Express)

- **Arquitectura:** Hexagonal (Ports & Adapters)
- **Capas:**
  - Domain (Entities, Repositories interfaces)
  - Application (Use Cases, DTOs)
  - Infrastructure (Firestore implementations)
  - Presentation (Controllers, Routes, Middleware)

## 🔧 Configuración

### Variables de Entorno

Crea un archivo `.env` en `apps/server/`:

```env
PORT=3000
NODE_ENV=development
```

### Firebase

1. Instala Firebase CLI: `npm install -g firebase-tools`
2. Login: `firebase login`
3. Configura tu proyecto en `apps/server/.firebaserc`
4. Inicializa Firestore en Firebase Console

## 🧪 Testing

```bash
# Tests del frontend
pnpm --filter web test

# Tests del backend
pnpm --filter server test
```

## 📦 Gestión de Paquetes

Este proyecto usa **pnpm** como gestor de paquetes. Todos los comandos deben ejecutarse con pnpm.

```bash
# Agregar dependencia a una app específica
pnpm --filter web add <package>

# Agregar dependencia de desarrollo
pnpm --filter web add -D <package>

# Agregar dependencia a workspace
pnpm add -w <package>
```

## 🚢 Deploy

### Frontend (Firebase Hosting)

```bash
cd apps/web
pnpm build
firebase deploy --only hosting
```

### Backend (Cloud Functions)

```bash
cd apps/server
pnpm deploy:functions
```

## 📖 Tecnologías Principales

- **Frontend:** Angular 21, Angular Material, Tailwind CSS
- **Backend:** Express 5, TypeScript, Firebase Cloud Functions
- **Base de Datos:** Firebase Firestore
- **Monorepo:** Turborepo
- **Package Manager:** pnpm
- **Documentación:** Fumadocs (Next.js)

## 🤝 Contribución

Este es un proyecto de challenge técnico. Para más información sobre la arquitectura y decisiones de diseño, consulta la [documentación](/docs).

## 📝 Licencia

Este proyecto es parte de un challenge técnico.

## 🔗 Enlaces Útiles

- [Documentación del Proyecto](/docs)
- [Angular Documentation](https://angular.dev)
- [Firebase Documentation](https://firebase.google.com/docs)
- [Turborepo Documentation](https://turborepo.org/docs)
