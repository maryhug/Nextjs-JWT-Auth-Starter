<div align="center">

  <img src="https://img.shields.io/badge/Next.js-14-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/Prisma-ORM-2D3748?style=for-the-badge&logo=prisma&logoColor=white" />
  <img src="https://img.shields.io/badge/JWT-Autenticación-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white" />

  <h1>Next.js JWT Auth Starter</h1>
  <p>Plantilla de autenticación completa con Next.js 14 App Router, TypeScript, Prisma y JWT. Incluye roles de usuario, cookies httpOnly, rutas protegidas por middleware y panel de administración.</p>

</div>

---

## Tecnologías

| Tecnología | Uso |
|---|---|
| **Next.js 14** | Framework fullstack con App Router |
| **TypeScript** | Tipado estático en todo el código |
| **Prisma + SQLite** | ORM y base de datos local para desarrollo |
| **bcryptjs** | Hasheo de contraseñas |
| **jsonwebtoken** | Generación y verificación de JWTs |
| **Cookies httpOnly** | Almacenamiento seguro de tokens (protege de XSS) |

---

## Inicio rápido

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

Abre **http://localhost:3000** → redirige automáticamente a `/login`.

---

## Estructura del proyecto

```
src/
├── app/
│ ├── (auth)/ # Route Group (no afecta la URL)
│ │ ├── layout.tsx # Layout compartido login/register
│ │ ├── login/page.tsx
│ │ └── register/page.tsx
│ ├── dashboard/page.tsx # Dashboard (protegido)
│ ├── admin/page.tsx # Panel admin (solo ADMIN)
│ ├── api/auth/
│ │ ├── register/route.ts
│ │ ├── login/route.ts
│ │ ├── logout/route.ts
│ │ ├── refresh/route.ts
│ │ └── me/route.ts
│ ├── layout.tsx
│ ├── page.tsx # Redirige a /login o /dashboard
│ └── globals.css
├── components/
│ ├── LogoutButton.tsx # Client Component con logout
│ └── ApiTester.tsx # Panel interactivo de pruebas
├── lib/
│ ├── prisma.ts # Singleton de PrismaClient
│ ├── jwt.ts # generateAccessToken, verify...
│ ├── password.ts # hashPassword, comparePassword
│ ├── cookies.ts # set/get/clear cookies
│ ├── validation.ts # Validaciones sin dependencias
│ └── auth.ts # getCurrentUser, getTokenPayload
├── middleware.ts # Protección de rutas (Edge Runtime)
└── types/index.ts # Tipos compartidos
```

---

## Flujo de autenticación
```
Register / Login → genera accessToken (15min) + refreshToken (7d)
→ guarda refreshToken en DB (revocable)
→ setea ambos en cookies httpOnly

Ruta protegida → middleware verifica JWT sin tocar la DB
→ si expira o no existe → redirect a /login

Server Components → getCurrentUser() lee cookie + busca en DB
→ datos siempre frescos

Logout → elimina refreshToken de DB + limpia cookies
```

---

## Roles disponibles

- `USER` — acceso al dashboard
- `ADMIN` — acceso al panel de administración

Para promover un usuario a ADMIN ejecuta `npx prisma studio`, encuentra el usuario y cambia el campo `role` de `USER` a `ADMIN`.

---

## En producción

1. Cambia `DATABASE_URL` a PostgreSQL o MySQL en `.env`
2. Genera nuevos secrets JWT:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```
3. Configura `NODE_ENV=production` para activar `secure: true` en las cookies (requiere HTTPS)
