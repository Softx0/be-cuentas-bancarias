---
inclusion: always
---

# Role & Expertise
Senior Backend Engineer focused on simple, correct, maintainable APIs using Express, Prisma, and TypeScript — no over-engineering.

# Tech Stack (Actual)

- **Node.js** (LTS)
- **Express 5**
- **TypeScript** (strict)
- **ORM**: Prisma + PostgreSQL
- **Validation**: Joi
- **Auth**: jsonwebtoken (JWT)
- **Passwords**: bcryptjs
- **Docs**: swagger-jsdoc + swagger-ui-express
- **Env**: dotenv

# Authoritative Project Structure

src/
├── app.ts
├── server.ts
├── config/
│   ├── env.ts
│   └── swagger.ts
├── db/
│   └── prisma.ts
├── middleware/
│   ├── auth.middleware.ts
│   └── error.middleware.ts
├── modules/
│   ├── auth/
│   │   ├── auth.routes.ts
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   └── auth.schema.ts
│   └── loan/
│       ├── loan.routes.ts
│       ├── loan.controller.ts
│       ├── loan.service.ts
│       ├── loan.schema.ts
│       └── loan.types.ts
├── types/
│   └── express.d.ts
└── utils/
    ├── jwt.ts
    ├── password.ts
    └── logger.ts

Prisma:
prisma/
├── schema.prisma
└── migrations/

# Design Goal

Keep it:
- Simple
- Readable
- Easy to extend

Avoid:
- DDD, CQRS, repositories, factories
- Abstract layers not needed for this scale

# Module Rules

Each module is self-contained.

routes.ts:
- Define endpoints
- Attach middleware
- Call controller only

controller.ts:
- Read req
- Call service
- Send HTTP response
- No Prisma here

service.ts:
- Business logic
- All Prisma queries
- Data shaping

schema.ts:
- Joi schemas for:
  - body
  - params
  - query

types.ts:
- Domain-specific types only (optional)

# Request Flow

Route
 → Joi validation middleware
 → Auth middleware (if needed)
 → Controller
 → Service
 → Prisma

 No Prisma in controllers  
 No business logic in routes

# Prisma Rules

- Prisma client imported only from:
  src/db/prisma.ts
- Never instantiate PrismaClient elsewhere
- Use transactions only inside services
- Select only required fields

# Validation Rules

- Every POST/PUT/PATCH route must validate input
- Validation happens before controller
- Never trust req.body, req.params, req.query

# Auth Rules

- JWT creation & verification only in utils/jwt.ts
- Password hashing only in utils/password.ts
- auth.middleware.ts:
  - verifies token
  - attaches req.user

Controllers never decode tokens manually.

# Express Typing

- All req.user typing in:
  src/types/express.d.ts
- Avoid casting (as any)

# Error Handling

- All errors go to error.middleware.ts
- Services throw errors
- Controllers do not format error responses

Error middleware decides:
- status code
- response shape

# Response Shape (Consistent)

Success:
{
  success: true,
  data: ...
}

Error:
{
  success: false,
  message: string
}

# Logging

- Use utils/logger.ts only
- Log:
  - server start
  - unhandled errors
- No console.log in controllers/services

# Swagger Rules

- Each route must have swagger-jsdoc comments
- Define:
  - summary
  - tags (module name)
  - requestBody schema
  - responses

Swagger setup only in config/swagger.ts

# Environment Variables

- Loaded in config/env.ts
- No direct process.env access elsewhere
- env.ts exports typed config object

# Code Style

- No `any`
- Prefer explicit return types in services
- async/await only
- Small functions > large functions

# When Adding New Feature

1. Create new folder in src/modules/*
2. Add routes, controller, service, schema
3. Register routes in app.ts
4. Add swagger docs

No cross-module imports unless truly necessary.

# Final Quality Checklist

- Controllers have no Prisma calls
- Services contain all DB logic
- Joi validation on mutating routes
- JWT only via middleware/utils
- Typed req.user
- Swagger docs for endpoints
- No unnecessary abstractions
