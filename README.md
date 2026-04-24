# 🔐 Next Auth Project

Sistema de autenticación completo con **Next.js 14 App Router + TypeScript + Prisma + JWT + bcrypt**.

## Stack

| Tecnología | Uso |
|---|---|
| **Next.js 14** | Framework full-stack con App Router |
| **TypeScript** | Tipado estático en todo el código |
| **Prisma** | ORM para la base de datos |
| **SQLite** | DB local para desarrollo (sin instalar nada) |
| **bcryptjs** | Hasheo de contraseñas |
| **jsonwebtoken** | Generación y verificación de JWTs |
| **Cookies httpOnly** | Almacenamiento seguro de tokens (protege de XSS) |

---

## Puesta en marcha

```bash
# 1. Instalar dependencias
npm install

# 2. Crear la DB y aplicar el schema
npm run db:migrate

# 3. Generar el cliente de Prisma
npm run db:generate

# 4. Iniciar en desarrollo
npm run dev
```

Abre **http://localhost:3000** → te redirige a `/login`.

---

## Crear un usuario ADMIN

Después de registrarte, ejecuta en la consola:

```bash
npx prisma studio
```

En Prisma Studio, encuentra tu usuario y cambia `role` de `USER` a `ADMIN`. Guarda y recarga la página para ver el panel de administración.

---

## Estructura

```
src/
├── app/
│   ├── (auth)/              # Route Group (no afecta la URL)
│   │   ├── layout.tsx       # Layout compartido login/register
│   │   ├── login/page.tsx   # Página de login
│   │   └── register/page.tsx # Página de registro
│   ├── dashboard/page.tsx   # Dashboard (protegido)
│   ├── admin/page.tsx       # Panel admin (solo ADMIN)
│   ├── api/auth/
│   │   ├── register/route.ts  # POST /api/auth/register
│   │   ├── login/route.ts     # POST /api/auth/login
│   │   ├── logout/route.ts    # POST /api/auth/logout
│   │   ├── refresh/route.ts   # POST /api/auth/refresh
│   │   └── me/route.ts        # GET  /api/auth/me
│   ├── layout.tsx
│   ├── page.tsx              # Redirige a /login o /dashboard
│   └── globals.css
├── components/
│   ├── LogoutButton.tsx      # Client Component con logout
│   └── ApiTester.tsx         # Panel interactivo de pruebas
├── lib/
│   ├── prisma.ts             # Singleton de PrismaClient
│   ├── jwt.ts                # generateAccessToken, verify...
│   ├── password.ts           # hashPassword, comparePassword
│   ├── cookies.ts            # set/get/clear cookies (Next.js)
│   ├── validation.ts         # Validaciones sin dependencias
│   └── auth.ts               # getCurrentUser, getTokenPayload
├── middleware.ts             # Protección de rutas (Edge Runtime)
├── types/index.ts            # Tipos compartidos
└── ...
```

---

## Cómo funciona la autenticación

```
1. Register/Login
   └─→ Genera accessToken (15min) + refreshToken (7d)
   └─→ Guarda refreshToken en DB (para poder revocarlo)
   └─→ Setea ambos como cookies httpOnly

2. Request a ruta protegida
   └─→ middleware.ts lee la cookie accessToken
   └─→ Verifica firma JWT (sin tocar DB — Edge Runtime)
   └─→ Si no hay token o está expirado → redirect /login

3. Server Components (dashboard, admin)
   └─→ getCurrentUser() lee cookie + busca usuario en DB
   └─→ Datos siempre frescos

4. Logout
   └─→ Borra refreshToken de DB (revocación real)
   └─→ Limpia ambas cookies
```

---

## En producción

1. Cambiar `DATABASE_URL` a PostgreSQL/MySQL en `.env`
2. Generar nuevos secrets JWT con `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`
3. Cambiar `NODE_ENV=production` (activa `secure: true` en cookies → requiere HTTPS)
