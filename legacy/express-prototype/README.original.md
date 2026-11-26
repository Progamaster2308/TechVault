# TechVault API - Sistema de Gestión y Tienda Tecnológica

API RESTful desarrollada bajo la arquitectura de Django REST Framework (DRF), SimpleJWT y documentación OpenAPI (drf-yasg / Swagger).

##  Cambios Implementados

### 1. Nombre y Tema Propio (No "restaurante")
- **Nombre elegido**: `TechVault API`
- **Tema**: Sistema de Gestión Administrativa y Tienda de Hardware y Tecnología.
- **Título en Swagger / OpenAPI**: `TechVault API - Sistema de Gestión y Tienda Tecnológica`.

### 2. Modelo de Usuario Extendido con Campos Extras
Se han agregado dos campos adicionales al modelo `User`:
- `telefono`: Cadena para el número telefónico de contacto (ej: `+52 55 1234 5678`).
- `matricula`: Cadena para identificación institucional / laboral (ej: `TECH-ADM-001`).

Ambos campos están completamente integrados en:
-  **Django Admin** (`/admin/`): Visualización en tabla, filtros y formulario de alta/edición.
-  **Serializer de DRF** (`UserSerializer`): Incluidos en los campos de entrada/salida.
-  **Swagger / OpenAPI** (`/swagger/`): Especificados en esquemas `User`, `UserCreateRequest` y `UserUpdateRequest`.

### 3. Configuración del Tiempo de Vida del Token
- `ACCESS_TOKEN_LIFETIME`: Configurado a **15 minutos** (900 segundos).
- `REFRESH_TOKEN_LIFETIME`: Configurado a **7 días** (604,800 segundos).

---

##  Errores y Fallas de Seguridad del Manual Corregidas

### Falla 1: Exposición de la Contraseña (Hash) en Respuestas
- **Problema en el manual**: El serializer incluía `password` sin `write_only=True`, devolviendo el hash en respuestas JSON (incluyendo `/api/v1/auth/me/` y listados).
- **Corrección aplicada**: El campo `password` fue configurado como estrictamente **write-only**. El método de serialización sanitiza y purga de forma absoluta cualquier rastro de la contraseña o su hash en todas las respuestas de la API.

### Falla 2: Sobreescritura Indebida de Contraseña en `partial_update`
- **Problema en el manual**:
  ```python
  def partial_update(self, request, *args, **kwargs):
      if "password" in request.data:
          request.data["password"] = make_password(request.data["password"])
      else:
          request.data["password"] = request.user.password  # ¡VULNERABILIDAD CRÍTICA!
      return super().partial_update(request, *args, **kwargs)
  ```
  Al actualizar un usuario sin enviar contraseña, el código del manual le asignaba la contraseña del administrador que hacía la petición.
- **Corrección aplicada**:
  Si `"password"` no viene en la petición, **la contraseña del usuario objetivo no se toca** y se preserva íntegramente. Solo se actualiza y cifra cuando es enviada explícitamente en el cuerpo del request.

---

##  Rutas Principales

| Endpoint | Método | Descripción | Permisos |
|---|---|---|---|
| `/swagger/` | GET | Documentación interactiva Swagger UI | Público |
| `/redoc/` | GET | Documentación ReDoc | Público |
| `/admin/` | GET | Panel de administración estilo Django | Admin |
| `/api/v1/auth/token/` | POST | Login con Email/Username y Password | Público |
| `/api/v1/auth/token/refresh/` | POST | Refresco de Access Token | Público |
| `/api/v1/auth/me/` | GET | Datos personales del usuario activo | `IsAuthenticated` |
| `/api/v1/users/` | GET / POST | CRUD de usuarios con campos extras | `IsAdminUser` |
| `/api/v1/users/:id/` | GET / PATCH / DELETE | Detalle, actualización segura y borrado | `IsAdminUser` |
| `/products/categories/` | GET / POST | Categorías de la tienda | Público |
| `/products/products/` | GET / POST | Productos de tecnología | `IsAuthenticated` |
| `/products/precio-final/:id/`| GET | Cálculo de descuento dinámico (Strategy + Facade) | `IsAuthenticated` |

##  Cuentas de Prueba Pre-registradas
- **Administrador**: `admin@techvault.com` o `admin` (Contraseña: `admin123`)
- **Staff Desarrollador**: `progamaster@techvault.com` (Contraseña: `progamaster`)
- **Cliente Registrado**: `carlos.lopez@techvault.com` (Contraseña: `cliente2024`)
