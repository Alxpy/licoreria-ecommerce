# E-commerce Licorería — Backend

API REST con Node.js + Express + Prisma ORM + SQLite + TypeScript + JWT

## 🚀 Inicio Rápido

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar variables de entorno
cp .env.example .env

# 3. Crear la base de datos y aplicar el schema
npm run db:push

# 4. Poblar con datos de prueba
npm run seed

# 5. Iniciar el servidor en modo desarrollo
npm run dev
```

El servidor correrá en `http://localhost:3000`

## 📋 Credenciales de Prueba

| Rol | Email | Contraseña |
|-----|-------|------------|
| Admin | admin@licoreria.com | admin123 |
| Cliente | cliente@test.com | client123 |

## 🛣️ Endpoints

### Auth
| Método | Ruta | Acceso | Descripción |
|--------|------|--------|-------------|
| POST | `/api/auth/register` | Público | Registrar usuario |
| POST | `/api/auth/login` | Público | Iniciar sesión |
| GET | `/api/auth/me` | Auth | Usuario actual |

### Products
| Método | Ruta | Acceso | Descripción |
|--------|------|--------|-------------|
| GET | `/api/products` | Público | Listar productos |
| GET | `/api/products/:id` | Público | Detalle producto |
| POST | `/api/products` | Admin | Crear producto |
| PUT | `/api/products/:id` | Admin | Editar producto |
| DELETE | `/api/products/:id` | Admin | Eliminar producto |

### Orders
| Método | Ruta | Acceso | Descripción |
|--------|------|--------|-------------|
| POST | `/api/orders` | Auth | Crear pedido |
| GET | `/api/orders/my-orders` | Auth | Mis pedidos |
| GET | `/api/orders` | Admin | Todos los pedidos |
| PUT | `/api/orders/:id/status` | Admin | Actualizar estado |

## 🗄️ Base de Datos

Modelos: `User`, `Product`, `Order`, `OrderItem`

```bash
npm run db:studio   # Abrir Prisma Studio
npm run db:reset    # Resetear BD y re-seedear
```
