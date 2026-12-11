# Proyecto Final - Tienda en Línea

Backend con Node.js, Express, MongoDB y JWT. Frontend con HTML, CSS y JavaScript.

## Integrantes y áreas

| Integrante | Matrícula | Área |
|---|---|---|
| Wanda Rosmeily Medina de los Santos | 2025-1969 | Autenticación y usuarios |
| Angel Junior Olaverria Castillo | 2024-1178 | Productos y catálogo |
| Johan Xavier Corcino Abreu | 2025-1973 | Carrito y pedidos |

El panel de administración y la documentación fueron desarrollados por los tres integrantes.

## Requisitos

- Node.js
- MongoDB local o MongoDB Atlas

## Instalación

```bash
cd backend
npm install
```

## Variables de entorno

Crear `backend/.env` a partir de `backend/.env.example`:

```env
MONGODB_URI=
PORT=3000
JWT_SECRET=
```

## Datos de prueba

Desde la carpeta `backend`:

```bash
npm run seed
```

Crea 6 productos, un administrador y un cliente. Borra los datos anteriores.

Credenciales:

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@tienda.com | admin123 |
| Cliente | cliente@tienda.com | cliente123 |

## Ejecución

Desde la carpeta `backend`:

```bash
npm run dev
```

Abrir `frontend/index.html`.

## Endpoints

| Método | Ruta | Acción | Acceso |
|---|---|---|---|
| POST | /auth/registro | Registrar usuario | Público |
| POST | /auth/login | Iniciar sesión | Público |
| GET | /auth/perfil | Ver perfil | Autenticado |
| GET | /auth/admin/usuarios | Listar usuarios | Admin |
| GET | /productos | Listar productos (buscar, categoria) | Público |
| GET | /productos/:id | Detalle de producto | Público |
| POST | /productos | Crear producto | Admin |
| PUT | /productos/:id | Actualizar producto | Admin |
| DELETE | /productos/:id | Eliminar producto | Admin |
| POST | /pedidos | Crear pedido | Cliente |
| GET | /pedidos/mis-pedidos | Historial del cliente | Cliente |
| GET | /pedidos | Listar pedidos | Admin |
| PUT | /pedidos/:id/estado | Cambiar estado | Admin |
