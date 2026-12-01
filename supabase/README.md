# Base de datos de Rodar (Supabase)

Todo el SQL está en español (tablas, columnas, funciones, estados y mensajes de error) y las palabras clave van en MAYÚSCULAS.

## Orden de ejecución

Ejecuta los archivos en el editor SQL de Supabase (o con la CLI), en este orden. Todos son idempotentes: correrlos dos veces no rompe nada.

1. `migrations/0001_cimientos.sql`
2. `migrations/0002_*.sql`
3. `migrations/0003_*.sql`
4. `migrations/0004_*.sql`
5. `seed.sql` (datos de ejemplo; solo en desarrollo)

## Qué contiene cada migración

| Archivo | Contenido |
| --- | --- |
| `0001_cimientos` | Tablas `perfiles`, `productos`, `unidades_de_alquiler`, `pedidos`, `lineas_de_pedido`, `reservas`; función `es_administrador()`; trigger `al_crear_usuario` que crea el perfil al registrarse; RLS en todas las tablas; restricción que impide reservas solapadas. |
| `0002_*` (Compra) | Función `crear_pedido(p_intento_id, p_lineas)`: recalcula precios, valida y descuenta existencias, crea pedido y líneas en una transacción; el mismo `intento_id` devuelve el mismo pedido. |
| `0003_*` (Alquiler) | Funciones `contar_unidades_libres(...)` y `crear_reserva(...)`: calculan fin y total en el servidor y asignan una unidad libre; el mismo `intento_id` devuelve la misma reserva. |
| `0004_*` (Admin) | Funciones `admin_cambiar_estado_de_reserva`, `admin_cambiar_estado_de_unidad`, `admin_cambiar_existencias`, `admin_cambiar_publicacion`; todas verifican `es_administrador()`. |

## Crear el primer administrador

El rol no se puede cambiar desde la aplicación (a propósito). Regístrate en la web y luego, en el editor SQL:

```sql
UPDATE public.perfiles
SET rol = 'administrador'
WHERE id = (SELECT id FROM auth.users WHERE email = 'tu-correo@ejemplo.com');
```

## Registro y nombre del cliente

El formulario de registro debe enviar el nombre en los metadatos del usuario con la clave `nombre_completo` (`options: { data: { nombre_completo } }`); el trigger lo copia a `perfiles`. El rol siempre nace como `cliente`.

## Variables de entorno

Copia `.env.example` a `.env.local` con la URL del proyecto y la clave publicable (Project Settings > API). La clave `service_role` no se usa en este proyecto.
