# CRM Backend API

API REST del sistema CRM construida con NestJS, TypeORM y MySQL. Diseñada para operar a gran escala con arquitectura modular, migraciones versionadas y documentación Swagger integrada.

---

## Tabla de contenidos

- [Stack tecnológico](#stack-tecnológico)
- [Requisitos previos](#requisitos-previos)
- [Variables de entorno](#variables-de-entorno)
- [Instalación — Ambiente de desarrollo](#instalación--ambiente-de-desarrollo)
- [Instalación — Ambiente de producción](#instalación--ambiente-de-producción)
- [Migraciones de base de datos](#migraciones-de-base-de-datos)
- [Documentación de la API](#documentación-de-la-api)
- [Endpoints disponibles](#endpoints-disponibles)
- [Scripts disponibles](#scripts-disponibles)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Convenciones de arquitectura](#convenciones-de-arquitectura)

---

## Stack tecnológico

| Tecnología | Versión | Rol |
|---|---|---|
| [NestJS](https://nestjs.com/) | ^11 | Framework principal |
| [TypeORM](https://typeorm.io/) | ^0.3 | ORM + migraciones |
| [MySQL](https://www.mysql.com/) | 8.x | Base de datos |
| [Swagger / OpenAPI](https://swagger.io/) | ^11 | Documentación de API |
| [class-validator](https://github.com/typestack/class-validator) | ^0.15 | Validación de DTOs |
| [TypeScript](https://www.typescriptlang.org/) | ^5.7 | Lenguaje |
| [Node.js](https://nodejs.org/) | ≥ 20 LTS | Runtime |

---

## Requisitos previos

Antes de comenzar asegúrate de tener instalado:

- **Node.js** ≥ 20 LTS — [descargar](https://nodejs.org/)
- **npm** ≥ 10 (incluido con Node.js)
- **MySQL** 8.x corriendo localmente o accesible remotamente
- **NestJS CLI** (opcional, para generar módulos)
  ```bash
  npm install -g @nestjs/cli
  ```

---

## Variables de entorno

El proyecto usa un archivo `.env` en la raíz. Copia la plantilla y completa los valores:

```bash
cp .env-template .env
```

| Variable | Descripción | Ejemplo |
|---|---|---|
| `NODE_ENV` | Entorno de ejecución | `development` / `production` |
| `PORT` | Puerto HTTP del servidor | `3000` |
| `DB_HOST` | Host del servidor MySQL | `localhost` |
| `DB_PORT` | Puerto MySQL | `3306` |
| `DB_NAME` | Nombre de la base de datos | `my-crm` |
| `DB_USER` | Usuario MySQL | `root` |
| `DB_PASSWORD` | Contraseña MySQL | `secret` |
| `JWT_SECRET` | Clave secreta para firmar los tokens. Generar con: `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"` | — |
| `JWT_EXPIRES_IN` | Tiempo de expiración del token. Formatos: `30s` `15m` `24h` `7d` | `1d` |

> **El archivo `.env` nunca debe commitearse al repositorio.** Está incluido en `.gitignore`.

---

## Instalación — Ambiente de desarrollo

### 1. Clonar el repositorio

```bash
git clone <url-del-repositorio>
cd my-crm-backend
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

```bash
cp .env-template .env
# Edita .env con tus credenciales locales de MySQL
```

### 4. Crear la base de datos en MySQL

```sql
CREATE DATABASE `my-crm`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

### 5. Ejecutar las migraciones

```bash
npm run migration:run
```

Esto crea todas las tablas e índices en la base de datos.

### 6. Iniciar el servidor en modo watch

```bash
npm run start:dev
```

El servidor se recargará automáticamente ante cualquier cambio en el código fuente.

**URLs disponibles en desarrollo:**

| Recurso | URL |
|---|---|
| API | `http://localhost:3000/api/v1` |
| Swagger UI | `http://localhost:3000/docs` |

---

## Instalación — Ambiente de producción

### 1. Configurar variables de entorno en el servidor

Crea el archivo `.env` en el servidor (o configura las variables de entorno del sistema / gestor de secretos):

```env
NODE_ENV=production
PORT=3000
DB_HOST=<host-de-produccion>
DB_PORT=3306
DB_NAME=<nombre-db-produccion>
DB_USER=<usuario-db-produccion>
DB_PASSWORD=<password-seguro>
```

> En producción se recomienda usar un gestor de secretos (AWS Secrets Manager, GCP Secret Manager, HashiCorp Vault, etc.) en lugar de un archivo `.env` plano.

### 2. Instalar solo dependencias de producción

```bash
npm ci --omit=dev
```

### 3. Compilar el proyecto

```bash
npm run build
```

Genera la carpeta `dist/` con el código JavaScript compilado.

### 4. Ejecutar migraciones

Siempre ejecutar **antes** de arrancar el servidor:

```bash
npm run migration:run
```

### 5. Iniciar el servidor

```bash
npm run start:prod
```

### Recomendaciones adicionales para producción

**Process manager con PM2:**

```bash
npm install -g pm2
pm2 start dist/main.js --name crm-backend
pm2 save
pm2 startup
```

Comandos útiles de PM2:

```bash
pm2 logs crm-backend       # Ver logs en tiempo real
pm2 restart crm-backend    # Reiniciar sin downtime
pm2 stop crm-backend       # Detener el proceso
pm2 monit                  # Monitor de recursos
```

**Reverse proxy (Nginx):**

Coloca Nginx o un load balancer frente al servidor Node para manejar TLS/SSL, compresión gzip y límites de conexión. Ejemplo básico de configuración:

```nginx
server {
    listen 443 ssl;
    server_name api.tudominio.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

**Swagger en producción:**

Se recomienda deshabilitar o proteger el endpoint `/docs` con autenticación básica para no exponer el contrato de la API públicamente.

---

## Migraciones de base de datos

El proyecto usa migraciones versionadas de TypeORM. **Nunca se usa `synchronize: true`** — todos los cambios de esquema pasan por una migración commiteable y reversible.

### Comandos

| Comando | Descripción |
|---|---|
| `npm run migration:run` | Aplica todas las migraciones pendientes |
| `npm run migration:revert` | Revierte la última migración aplicada |
| `npm run migration:show` | Lista el estado de todas las migraciones |
| `npm run migration:generate -- database/migrations/NombreCambio` | Genera migración automática desde cambios en entidades |
| `npm run migration:create -- database/migrations/NombreMigracion` | Crea una migración en blanco para escribir manualmente |

### Flujo de trabajo recomendado

1. Modifica la entidad en `src/modules/<modulo>/entities/<entidad>.entity.ts`
2. Genera la migración:
   ```bash
   npm run migration:generate -- database/migrations/DescripcionDelCambio
   ```
3. Revisa el archivo generado en `database/migrations/` — siempre valida el SQL antes de aplicarlo
4. Aplica la migración:
   ```bash
   npm run migration:run
   ```
5. Commitea la entidad y la migración juntas en el mismo commit

> Las migraciones se registran en la tabla `migrations` de la base de datos. TypeORM garantiza que cada migración se ejecute exactamente una vez.

---

## Documentación de la API

La documentación interactiva Swagger está disponible en:

```
http://localhost:3000/docs
```

Permite explorar todos los endpoints, ver esquemas de request/response y ejecutar llamadas directamente desde el navegador.

---

## Endpoints disponibles

Todas las rutas tienen el prefijo `/api/v1`.

### Auth

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| `POST` | `/api/v1/auth/login` | No | Inicia sesión y devuelve un JWE cifrado |
| `POST` | `/api/v1/auth/logout` | Bearer JWT | Revoca el token activo (blacklist por jti) |
| `GET` | `/api/v1/auth/me` | Bearer JWT | Devuelve el contexto del usuario autenticado |

### Users

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| `GET` | `/api/v1/users/me` | Bearer JWT | Devuelve el perfil completo del usuario autenticado |
| `PATCH` | `/api/v1/users/me` | Bearer JWT | Actualiza el perfil del usuario autenticado |

**`PATCH /api/v1/users/me` — Body (todos los campos son opcionales):**
```json
{
  "firstName": "Juan",
  "lastName": "García",
  "email": "nuevo@email.com",
  "currentPassword": "MiPasswordActual123!",
  "newPassword": "NuevoPassword456!"
}
```

> **Capa de seguridad para cambio de contraseña:** si se envía `newPassword`, el campo `currentPassword` es **obligatorio**. Si la contraseña actual es incorrecta se devuelve `401` y ningún campo se modifica.

**Códigos de error:**

| Código | Causa |
|---|---|
| `401` | Token inválido o `currentPassword` incorrecta |
| `409` | El nuevo `email` ya está en uso por otro usuario |

**Login — Body:**
```json
{ "email": "contacto@acme.com", "password": "MiContrasena123!" }
```

**Login — Respuesta `200`:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "tokenType": "Bearer",
  "expiresIn": 86400,
  "user": { "id": "uuid", "email": "contacto@acme.com", "isMaster": true },
  "company": { "id": "uuid", "name": "Acme Corporación", "slug": "acme-corporacion" }
}
```

**Errores:**

| Código | Causa |
|---|---|
| `401` | Email o contraseña incorrectos |
| `403` | Usuario o empresa desactivados |

> Envía el token en todas las peticiones protegidas: `Authorization: Bearer <accessToken>`

---

### Health

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/v1/health/db` | Verifica la conexión a MySQL y retorna la latencia |

**Ejemplo de respuesta:**
```json
{
  "status": "ok",
  "message": "Conexión a MySQL exitosa",
  "timestamp": "2026-04-16T10:00:00.000Z",
  "latencyMs": 4
}
```

---

### Companies

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| `POST` | `/api/v1/companies` | No | Registra una empresa y crea su usuario master en una operación atómica |
| `GET` | `/api/v1/companies/me` | Bearer JWT | Devuelve el perfil completo de la empresa en sesión |
| `PATCH` | `/api/v1/companies/me` | Bearer JWT + `isMaster` | Actualiza los datos de la empresa (solo usuario master) |

**Campos obligatorios:** `name`, `email`, `password`

**Body de ejemplo (`application/json`):**
```json
{
  "name": "Acme Corporación",
  "email": "contacto@acme.com",
  "password": "MiContrasena123!",
  "phone": "+52 55 1234 5678",
  "website": "https://www.acme.com",
  "industry": "Tecnología",
  "country": "MX",
  "city": "Ciudad de México",
  "address": "Av. Insurgentes Sur 1602"
}
```

**Respuesta `201 Created`:**
```json
{
  "company": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "name": "Acme Corporación",
    "slug": "acme-corporacion",
    "email": "contacto@acme.com",
    "isActive": true,
    "createdAt": "2026-04-16T10:00:00.000Z",
    "updatedAt": "2026-04-16T10:00:00.000Z"
  },
  "masterUser": {
    "id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
    "email": "contacto@acme.com",
    "firstName": null,
    "lastName": null,
    "isMaster": true,
    "isActive": true,
    "createdAt": "2026-04-16T10:00:00.000Z"
  }
}
```

**Códigos de error:**

| Código | Causa |
|---|---|
| `400` | Payload inválido — campo faltante o con formato incorrecto |
| `409` | Ya existe una cuenta registrada con ese correo electrónico |

> La contraseña se hashea con **bcrypt (10 rounds)** y nunca se devuelve en ninguna respuesta. La operación es **atómica**: si la creación del usuario falla, la empresa tampoco se guarda.

---

## Scripts disponibles

| Script | Descripción |
|---|---|
| `npm run start:dev` | Servidor en modo watch (desarrollo) |
| `npm run start:debug` | Servidor con debugger activo |
| `npm run start:prod` | Servidor desde el build compilado |
| `npm run build` | Compila TypeScript a `dist/` |
| `npm run lint` | ESLint con auto-fix |
| `npm run format` | Formatea el código con Prettier |
| `npm test` | Tests unitarios |
| `npm run test:watch` | Tests en modo watch |
| `npm run test:cov` | Tests con reporte de cobertura |
| `npm run test:e2e` | Tests end-to-end |
| `npm run migration:run` | Aplica migraciones pendientes |
| `npm run migration:revert` | Revierte la última migración |
| `npm run migration:generate` | Genera migración desde cambios en entidades |
| `npm run migration:show` | Estado de todas las migraciones |
| `npm run migration:create` | Crea una migración en blanco |

---

## Estructura del proyecto

```
my-crm-backend/
│
├── database/
│   ├── data-source.ts              # DataSource standalone para el CLI de TypeORM
│   └── migrations/                 # Migraciones versionadas (no editar manualmente)
│       └── *-CreateCompaniesTable.ts
│
├── src/
│   ├── main.ts                     # Bootstrap: Swagger, ValidationPipe, prefijo global
│   ├── app.module.ts               # Módulo raíz: TypeORM, ConfigModule, features
│   ├── app.controller.ts           # Endpoint raíz (excluido de Swagger)
│   │
│   ├── common/
│   │   └── utils/
│   │       └── slug.util.ts        # Generador de slugs con soporte para español
│   │
│   └── modules/
│       ├── health/                 # Verificación de estado del sistema
│       │   ├── health.module.ts
│       │   ├── health.controller.ts
│       │   ├── health.service.ts
│       │   └── dto/
│       │       └── health-response.dto.ts
│       │
│       ├── companies/              # Empresas — tenant raíz del CRM
│       │   ├── companies.module.ts
│       │   ├── companies.controller.ts
│       │   ├── companies.service.ts
│       │   ├── companies.repository.ts
│       │   ├── entities/
│       │   │   └── company.entity.ts
│       │   ├── dto/
│       │   │   ├── create-company.dto.ts
│       │   │   ├── company-response.dto.ts
│       │   │   └── register-company-response.dto.ts
│       │   └── interfaces/
│       │       └── companies-service.interface.ts
│       │
│       ├── auth/                   # Autenticación JWE + blacklist
│       │   ├── auth.module.ts
│       │   ├── auth.controller.ts
│       │   ├── auth.service.ts
│       │   ├── decorators/
│       │   │   └── current-user.decorator.ts
│       │   ├── dto/
│       │   ├── entities/
│       │   │   └── token-blacklist.entity.ts
│       │   ├── guards/
│       │   │   └── jwt-auth.guard.ts
│       │   ├── interfaces/
│       │   ├── repositories/
│       │   │   └── token-blacklist.repository.ts
│       │   └── services/
│       │       └── token.service.ts
│       │
│       ├── audit/                  # Bitácora global — @Global()
│       │   ├── audit.module.ts
│       │   ├── audit.service.ts
│       │   ├── audit.interceptor.ts  # APP_INTERCEPTOR — registra todas las rutas
│       │   ├── decorators/
│       │   │   ├── audit-action.decorator.ts
│       │   │   └── skip-audit.decorator.ts
│       │   ├── entities/
│       │   │   └── audit-log.entity.ts
│       │   └── repositories/
│       │       └── audit-log.repository.ts
│       │
│       └── users/                  # Usuarios por empresa
│           ├── users.module.ts
│           ├── users.controller.ts
│           ├── users.service.ts
│           ├── users.repository.ts
│           ├── entities/
│           │   └── user.entity.ts
│           └── dto/
│               ├── update-profile.dto.ts
│               └── user-response.dto.ts
│
├── .env-template                   # Plantilla de variables de entorno
├── .env                            # Variables locales (NO commitear)
├── nest-cli.json
├── tsconfig.json
├── tsconfig.build.json
└── package.json
```

---

## Bitácora de auditoría (Audit Log)

Cada acción del sistema queda registrada automáticamente en la tabla `audit_logs`.

### ¿Cómo funciona?

| Tipo de ruta | Mecanismo de registro |
|---|---|
| Rutas autenticadas (`JwtAuthGuard`) | `AuditInterceptor` — automático, fire-and-forget |
| Rutas públicas (login, registro de empresa) | `AuditService.log()` — explícito en el servicio, captura UUID del usuario resultado |

El interceptor lee la etiqueta semántica `@AuditAction('dominio.accion')` del endpoint. Si no existe, usa `METHOD /path` como fallback.

### Estructura de un registro

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | `bigint` | PK interno |
| `user_id` | `varchar(36)` | UUID del usuario (null en acciones públicas pre-autenticación) |
| `company_id` | `varchar(36)` | UUID de la empresa |
| `action` | `varchar(100)` | Etiqueta semántica (ej. `auth.login`, `users.update_profile`) |
| `method` | `varchar(10)` | Método HTTP |
| `path` | `varchar(500)` | Ruta del endpoint |
| `status_code` | `smallint` | Código HTTP de respuesta |
| `ip` | `varchar(45)` | IP del cliente (soporta IPv6) |
| `user_agent` | `varchar(500)` | Cabecera User-Agent |
| `created_at` | `datetime(3)` | Timestamp con precisión de milisegundos |

### Acciones registradas actualmente

| Acción | Cuándo |
|---|---|
| `auth.login` | Login exitoso |
| `companies.register` | Registro exitoso de empresa + usuario master |
| `users.update_profile` | Actualización de perfil de usuario |
| `POST /auth/logout` | Logout (automático vía interceptor) |
| `GET /auth/me` | Consulta de sesión activa (automático) |

### Decoradores disponibles

```typescript
// Etiqueta semántica del endpoint en la bitácora
@AuditAction('modulo.accion')

// Omite el logging automático del interceptor (usar en rutas con logging explícito)
@SkipAudit()
```

---

## Convenciones de arquitectura

### Principios generales

- **SOLID:** Cada módulo tiene responsabilidad única. Los servicios implementan interfaces; el controller no contiene lógica de negocio.
- **Arquitectura por feature:** Cada dominio vive en `src/modules/<feature>/` totalmente autocontenido y puede extraerse o escalarse de forma independiente.
- **Sin `synchronize`:** Todos los cambios de esquema pasan por migraciones versionadas y commiteadas.
- **UUID público, bigint interno:** El `id` expuesto en la API es siempre un UUID v4. El `id` interno de MySQL es `BIGINT UNSIGNED AUTO_INCREMENT` para máxima performance en JOINs y foreign keys.
- **Soft delete:** Todos los registros usan `@DeleteDateColumn`. Ningún dato se borra permanentemente sin una operación explícita.
- **Mapper en el servicio:** La entidad nunca se devuelve directamente. El método `toResponse()` mapea entidad → DTO de respuesta, desacoplando el esquema de BD del contrato de la API.

### Estructura de un módulo nuevo

```
src/modules/<feature>/
├── <feature>.module.ts
├── <feature>.controller.ts        # Solo HTTP: recibe, delega, responde
├── <feature>.service.ts           # Lógica de negocio, implementa la interfaz
├── <feature>.repository.ts        # Único acceso a TypeORM
├── entities/
│   └── <feature>.entity.ts        # @Index en todos los campos de filtro/búsqueda
├── dto/
│   ├── create-<feature>.dto.ts
│   ├── update-<feature>.dto.ts
│   └── <feature>-response.dto.ts  # Nunca exponer la entidad directamente
└── interfaces/
    └── <feature>-service.interface.ts
```

### Convenciones de índices en entidades

| Caso de uso | Tipo de índice |
|---|---|
| ID externo (`uuid`) | `UNIQUE` |
| Identificador alternativo (`slug`, `email`) | `UNIQUE` |
| Campo de filtro frecuente (`country`, `industry`, `isActive`) | Simple |
| Soft delete (`deletedAt`) | Simple |
| Query canónico de listado paginado | Compuesto `(isActive, deletedAt, createdAt)` |

### Versionado de la API

El prefijo global `/api/v1` permite introducir `/api/v2` en el futuro sin romper clientes existentes. Cada versión mayor implica un nuevo prefijo y puede coexistir con la anterior durante un período de transición.
