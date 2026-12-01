# Base de datos de Rodar (Supabase)

Todo el SQL está en español (tablas, columnas, funciones, estados y mensajes de error) y las palabras clave van en MAYÚSCULAS.

## Orden de ejecución

Ejecuta los archivos en el editor SQL de Supabase (o con la CLI), en este orden. Todos son idempotentes: correrlos dos veces no rompe nada.

1. `migrations/0001_cimientos.sql`
2. `migrations/0002_*.sql`
3. `migrations/0003_*.sql`
4. `migrations/0004_*.sql`
5. `migrations/0005_nombre_desde_google.sql`
6. `migrations/0006_roles_de_usuario.sql`
7. `seed.sql` (datos de ejemplo; solo en desarrollo)

## Qué contiene cada migración

| Archivo | Contenido |
| --- | --- |
| `0001_cimientos` | Tablas `perfiles`, `productos`, `unidades_de_alquiler`, `pedidos`, `lineas_de_pedido`, `reservas`; función `es_administrador()`; trigger `al_crear_usuario` que crea el perfil al registrarse; RLS en todas las tablas; restricción que impide reservas solapadas. |
| `0002_*` (Compra) | Función `crear_pedido(p_intento_id, p_lineas)`: recalcula precios, valida y descuenta existencias, crea pedido y líneas en una transacción; el mismo `intento_id` devuelve el mismo pedido. |
| `0003_*` (Alquiler) | Funciones `contar_unidades_libres(...)` y `crear_reserva(...)`: calculan fin y total en el servidor y asignan una unidad libre; el mismo `intento_id` devuelve la misma reserva. |
| `0004_*` (Admin) | Funciones `admin_cambiar_estado_de_reserva`, `admin_cambiar_estado_de_unidad`, `admin_cambiar_existencias`, `admin_cambiar_publicacion` y `admin_obtener_indicadores`; todas verifican `es_administrador()`. |
| `0005_nombre_desde_google` | Actualiza el trigger del perfil para tomar el nombre de `full_name` o `name`, que es lo que envía Google. |
| `0006_roles_de_usuario` | Funciones `admin_listar_usuarios` (nombre, correo y rol) y `admin_cambiar_rol` (da o quita el rol de administrador); solo administradores, nadie cambia su propio rol y siempre queda al menos un administrador. |

## Crear el primer administrador

El rol no se puede editar directamente (a propósito): solo lo cambia un administrador con `admin_cambiar_rol`, desde `/admin/usuarios`. Para el primero no hay quien lo ascienda. Regístrate en la web y luego, en el editor SQL:

```sql
UPDATE public.perfiles
SET rol = 'administrador'
WHERE id = (SELECT id FROM auth.users WHERE email = 'tu-correo@ejemplo.com');
```

## Registro y nombre del cliente

El formulario de registro envía el nombre en los metadatos del usuario con la clave `nombre_completo` (`options: { data: { nombre_completo } }`); el trigger lo copia a `perfiles`. Con Google, el nombre llega en `full_name`. El rol siempre nace como `cliente`.

## Variables de entorno

Copia `.env.example` a `.env.local` con la URL del proyecto y la clave publicable (Project Settings > API). La clave `service_role` no se usa en este proyecto.

En producción (Vercel) se definen las mismas dos variables, y hay que volver a desplegar después de cambiarlas: las `NEXT_PUBLIC_` se incorporan al compilar.

## Direcciones de la aplicación (Authentication > URL Configuration)

| Campo | Valor |
| --- | --- |
| Site URL | `https://rodar-lilac.vercel.app` |
| Redirect URLs | `http://localhost:3000/**` y `https://rodar-lilac.vercel.app/**` |

El `/**` es necesario: al volver de Google, la dirección lleva un parámetro (`?siguiente=...`).

## Inicio de sesión con Google

1. En Google Cloud Console crea un ID de cliente OAuth de tipo "Aplicación web". Orígenes autorizados de JavaScript: `http://localhost:3000` y `https://rodar-lilac.vercel.app`. URI de redirección: `https://<ref-del-proyecto>.supabase.co/auth/v1/callback`.
2. En Supabase, en Authentication > Providers > Google, activa el proveedor y pega el Client ID y el Client Secret.
3. El Client Secret nunca va en el repositorio ni en `.env.local`: solo vive en Supabase.
