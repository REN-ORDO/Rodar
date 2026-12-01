-- =====================================================================
-- 0001_cimientos.sql
-- Tablas base de Rodar, función es_administrador(), perfil automático al
-- registrarse y políticas de seguridad (RLS).
--
-- Se puede ejecutar más de una vez sin romper nada (es idempotente):
-- usa IF NOT EXISTS, OR REPLACE y DROP ... IF EXISTS antes de crear.
--
-- Cómo leer este archivo: un bloque por tabla, siempre en el mismo orden:
--   1. la tabla con sus restricciones
--   2. sus índices
--   3. activar RLS y sus políticas (con el porqué de cada una)
--
-- Regla general de seguridad:
--   - Quien no está autenticado solo ve productos publicados.
--   - Un cliente solo ve SUS pedidos y SUS reservas.
--   - El administrador ve y gestiona todo.
--   - Nadie escribe directo en pedidos ni reservas: eso lo hacen las
--     funciones SQL de las migraciones 0002 y 0003.
-- =====================================================================


-- ---------------------------------------------------------------------
-- Extensión necesaria para la restricción anti-solapamiento de reservas.
-- btree_gist permite mezclar "igualdad de unidad" con "rangos que se
-- cruzan" dentro de un mismo índice (ver la tabla reservas).
-- ---------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS btree_gist WITH SCHEMA extensions;


-- =====================================================================
-- TABLA perfiles
-- Un perfil por cada usuario de Supabase Auth. Guarda el nombre y el rol.
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.perfiles (
  -- Es el mismo id que auth.users: si se borra el usuario, se borra el perfil.
  id               uuid         PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  nombre_completo  text         NOT NULL DEFAULT '',
  -- El rol NUNCA lo edita el usuario (ver permisos de columna más abajo).
  rol              text         NOT NULL DEFAULT 'cliente'
                                CHECK (rol IN ('cliente', 'administrador')),
  creado_en        timestamptz  NOT NULL DEFAULT now()
);


-- ---------------------------------------------------------------------
-- Función es_administrador(): responde "¿quien hace la consulta es administrador?"
--
-- Por qué es SECURITY DEFINER: se usa dentro de las políticas RLS de otras
-- tablas (y de perfiles misma). Si leyera perfiles con los permisos de quien
-- consulta, la política de perfiles se llamaría a sí misma sin fin.
-- Con SECURITY DEFINER lee la tabla con permisos del dueño y evita ese ciclo.
--
-- Por qué search_path vacío: evita que alguien cree un objeto con el mismo
-- nombre en otro esquema y engañe a la función. Por eso todo va con "public.".
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.es_administrador()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.perfiles
    WHERE id = (SELECT auth.uid())
      AND rol = 'administrador'
  );
$$;

-- Los visitantes sin sesión también evalúan políticas que llaman a
-- es_administrador(); para ellos simplemente devuelve false.
REVOKE ALL ON FUNCTION public.es_administrador() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.es_administrador() TO anon, authenticated;


-- ---------------------------------------------------------------------
-- Trigger: crear el perfil automáticamente al registrarse.
--
-- Importante: el rol SIEMPRE nace como 'cliente'. No se lee del metadata
-- del usuario porque ese metadata lo puede escribir cualquiera al registrarse.
-- El nombre se toma de raw_user_meta_data ->> 'nombre_completo' (así lo envía
-- el formulario de registro).
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.crear_perfil_al_registrarse()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.perfiles (id, nombre_completo)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'nombre_completo', '')
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.crear_perfil_al_registrarse() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS al_crear_usuario ON auth.users;
CREATE TRIGGER al_crear_usuario
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.crear_perfil_al_registrarse();


-- ---------------------------------------------------------------------
-- RLS de perfiles
-- ---------------------------------------------------------------------
ALTER TABLE public.perfiles ENABLE ROW LEVEL SECURITY;

-- Cada persona lee su propio perfil.
-- (SELECT auth.uid()) se evalúa una sola vez por consulta y no fila por fila.
DROP POLICY IF EXISTS "Cada persona lee su propio perfil" ON public.perfiles;
CREATE POLICY "Cada persona lee su propio perfil"
  ON public.perfiles FOR SELECT
  TO authenticated
  USING (id = (SELECT auth.uid()));

-- El administrador necesita ver los perfiles (por ejemplo, el nombre del
-- cliente en un pedido).
DROP POLICY IF EXISTS "El administrador lee todos los perfiles" ON public.perfiles;
CREATE POLICY "El administrador lee todos los perfiles"
  ON public.perfiles FOR SELECT
  TO authenticated
  USING (public.es_administrador());

-- Cada persona puede editar su propio perfil...
DROP POLICY IF EXISTS "Cada persona edita su propio perfil" ON public.perfiles;
CREATE POLICY "Cada persona edita su propio perfil"
  ON public.perfiles FOR UPDATE
  TO authenticated
  USING (id = (SELECT auth.uid()))
  WITH CHECK (id = (SELECT auth.uid()));

-- ...pero SOLO la columna nombre_completo. Quitamos el permiso general de
-- UPDATE y concedemos únicamente esa columna: así nadie puede ascenderse a
-- administrador. (No hay política de INSERT ni DELETE: el perfil lo crea el trigger.)
REVOKE UPDATE ON public.perfiles FROM anon, authenticated;
GRANT UPDATE (nombre_completo) ON public.perfiles TO authenticated;
REVOKE INSERT, DELETE ON public.perfiles FROM anon, authenticated;


-- =====================================================================
-- TABLA productos
-- Bicicletas y accesorios. Un mismo producto puede venderse, alquilarse o ambas.
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.productos (
  id              uuid         PRIMARY KEY DEFAULT gen_random_uuid(),
  -- Texto para la URL, por ejemplo "trail-x1".
  slug            text         NOT NULL UNIQUE,
  nombre          text         NOT NULL,
  categoria       text         NOT NULL
                               CHECK (categoria IN ('montana', 'ruta', 'urbana')),
  tipo            text         NOT NULL DEFAULT 'bicicleta'
                               CHECK (tipo IN ('bicicleta', 'accesorio')),
  descripcion     text         NOT NULL DEFAULT '',
  -- Texto corto bajo el nombre, por ejemplo "Montaña · Rin 29".
  especificacion  text         NOT NULL DEFAULT '',
  -- Ruta dentro de /public. Puede ser nula si todavía no hay foto.
  ruta_imagen     text,
  -- Todos los precios son pesos colombianos enteros (sin decimales).
  precio_cop      integer      NOT NULL CHECK (precio_cop >= 0),
  -- Nulos cuando el producto no se alquila.
  precio_alquiler_por_hora_cop  integer CHECK (precio_alquiler_por_hora_cop >= 0),
  precio_alquiler_por_dia_cop   integer CHECK (precio_alquiler_por_dia_cop >= 0),
  -- Unidades disponibles para VENDER (las de alquiler están en unidades_de_alquiler).
  existencias     integer      NOT NULL DEFAULT 0 CHECK (existencias >= 0),
  esta_publicado  boolean      NOT NULL DEFAULT false,
  creado_en       timestamptz  NOT NULL DEFAULT now(),

  -- Solo las bicicletas se alquilan, y siempre con las dos tarifas o con ninguna.
  CONSTRAINT productos_alquiler_coherente CHECK (
    (precio_alquiler_por_hora_cop IS NULL AND precio_alquiler_por_dia_cop IS NULL)
    OR (
      tipo = 'bicicleta'
      AND precio_alquiler_por_hora_cop IS NOT NULL
      AND precio_alquiler_por_dia_cop IS NOT NULL
    )
  )
);

CREATE INDEX IF NOT EXISTS productos_publicado_tipo_idx ON public.productos (esta_publicado, tipo);
CREATE INDEX IF NOT EXISTS productos_categoria_idx ON public.productos (categoria);

ALTER TABLE public.productos ENABLE ROW LEVEL SECURITY;

-- Cualquiera (con o sin sesión) puede ver lo que está publicado: es el catálogo.
DROP POLICY IF EXISTS "Cualquiera lee productos publicados" ON public.productos;
CREATE POLICY "Cualquiera lee productos publicados"
  ON public.productos FOR SELECT
  TO anon, authenticated
  USING (esta_publicado);

-- El administrador ve también los productos sin publicar...
DROP POLICY IF EXISTS "El administrador lee todos los productos" ON public.productos;
CREATE POLICY "El administrador lee todos los productos"
  ON public.productos FOR SELECT
  TO authenticated
  USING (public.es_administrador());

-- ...y puede crearlos, editarlos y borrarlos.
DROP POLICY IF EXISTS "El administrador gestiona productos" ON public.productos;
CREATE POLICY "El administrador gestiona productos"
  ON public.productos FOR ALL
  TO authenticated
  USING (public.es_administrador())
  WITH CHECK (public.es_administrador());

-- Los visitantes nunca escriben.
REVOKE INSERT, UPDATE, DELETE ON public.productos FROM anon;


-- =====================================================================
-- TABLA unidades_de_alquiler
-- Cada bicicleta física que se puede alquilar ("Trail X1 #2").
-- Aquí vive el estado FÍSICO (¿está en taller?). Que esté reservada o no
-- NO se guarda aquí: eso lo dicen las reservas.
-- Su política de lectura para clientes está más abajo, después de la tabla
-- reservas, porque depende de ella.
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.unidades_de_alquiler (
  id           uuid  PRIMARY KEY DEFAULT gen_random_uuid(),
  producto_id  uuid  NOT NULL REFERENCES public.productos (id) ON DELETE RESTRICT,
  etiqueta     text  NOT NULL,
  estado       text  NOT NULL DEFAULT 'disponible'
                     CHECK (estado IN ('disponible', 'en_mantenimiento')),

  -- No puede haber dos unidades con la misma etiqueta del mismo producto.
  CONSTRAINT unidades_etiqueta_unica UNIQUE (producto_id, etiqueta)
);

CREATE INDEX IF NOT EXISTS unidades_producto_idx ON public.unidades_de_alquiler (producto_id);

ALTER TABLE public.unidades_de_alquiler ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "El administrador gestiona unidades de alquiler" ON public.unidades_de_alquiler;
CREATE POLICY "El administrador gestiona unidades de alquiler"
  ON public.unidades_de_alquiler FOR ALL
  TO authenticated
  USING (public.es_administrador())
  WITH CHECK (public.es_administrador());

REVOKE INSERT, UPDATE, DELETE ON public.unidades_de_alquiler FROM anon;


-- =====================================================================
-- TABLA pedidos
-- Un pedido de compra. Solo se crea con la función crear_pedido (0002).
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.pedidos (
  id          uuid         PRIMARY KEY DEFAULT gen_random_uuid(),
  cliente_id  uuid         NOT NULL REFERENCES public.perfiles (id),
  estado      text         NOT NULL DEFAULT 'confirmado'
                           CHECK (estado IN ('confirmado', 'cancelado')),
  total_cop   integer      NOT NULL CHECK (total_cop >= 0),
  -- Identificador del intento de compra. Lo genera el navegador una vez por
  -- checkout: si el cliente hace doble clic o reintenta, llega el mismo
  -- intento_id y la función devuelve el pedido ya creado en vez de duplicarlo.
  intento_id  uuid         NOT NULL,
  creado_en   timestamptz  NOT NULL DEFAULT now(),

  CONSTRAINT pedidos_intento_unico_por_cliente UNIQUE (cliente_id, intento_id)
);

CREATE INDEX IF NOT EXISTS pedidos_cliente_creado_idx ON public.pedidos (cliente_id, creado_en DESC);


-- =====================================================================
-- TABLA lineas_de_pedido
-- Las líneas de un pedido. Guardan el precio del momento de la compra,
-- así un cambio de precio posterior no altera pedidos antiguos.
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.lineas_de_pedido (
  id                   uuid     PRIMARY KEY DEFAULT gen_random_uuid(),
  pedido_id            uuid     NOT NULL REFERENCES public.pedidos (id) ON DELETE CASCADE,
  producto_id          uuid     NOT NULL REFERENCES public.productos (id) ON DELETE RESTRICT,
  cantidad             integer  NOT NULL CHECK (cantidad > 0),
  precio_unitario_cop  integer  NOT NULL CHECK (precio_unitario_cop >= 0)
);

CREATE INDEX IF NOT EXISTS lineas_pedido_idx ON public.lineas_de_pedido (pedido_id);
CREATE INDEX IF NOT EXISTS lineas_producto_idx ON public.lineas_de_pedido (producto_id);


-- ---------------------------------------------------------------------
-- RLS de pedidos y lineas_de_pedido
-- ---------------------------------------------------------------------
ALTER TABLE public.pedidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lineas_de_pedido ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Cada cliente lee sus pedidos" ON public.pedidos;
CREATE POLICY "Cada cliente lee sus pedidos"
  ON public.pedidos FOR SELECT
  TO authenticated
  USING (cliente_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "El administrador lee todos los pedidos" ON public.pedidos;
CREATE POLICY "El administrador lee todos los pedidos"
  ON public.pedidos FOR SELECT
  TO authenticated
  USING (public.es_administrador());

-- Una línea se puede ver si el pedido al que pertenece es del cliente.
DROP POLICY IF EXISTS "Cada cliente lee las líneas de sus pedidos" ON public.lineas_de_pedido;
CREATE POLICY "Cada cliente lee las líneas de sus pedidos"
  ON public.lineas_de_pedido FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.pedidos p
      WHERE p.id = lineas_de_pedido.pedido_id
        AND p.cliente_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS "El administrador lee todas las líneas de pedido" ON public.lineas_de_pedido;
CREATE POLICY "El administrador lee todas las líneas de pedido"
  ON public.lineas_de_pedido FOR SELECT
  TO authenticated
  USING (public.es_administrador());

-- No hay políticas de escritura: quitamos también los permisos de tabla como
-- segunda barrera. Las funciones SECURITY DEFINER de 0002 siguen pudiendo
-- escribir porque se ejecutan con los permisos de su dueño.
REVOKE INSERT, UPDATE, DELETE ON public.pedidos FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.lineas_de_pedido FROM anon, authenticated;


-- =====================================================================
-- TABLA reservas
-- Un alquiler de una unidad durante un rango de tiempo.
-- Solo se crea con la función crear_reserva (0003).
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.reservas (
  id                     uuid         PRIMARY KEY DEFAULT gen_random_uuid(),
  cliente_id             uuid         NOT NULL REFERENCES public.perfiles (id),
  unidad_de_alquiler_id  uuid         NOT NULL REFERENCES public.unidades_de_alquiler (id) ON DELETE RESTRICT,
  -- timestamptz guarda el instante exacto con zona horaria; la app lo muestra
  -- en America/Bogota.
  inicia_en              timestamptz  NOT NULL,
  termina_en             timestamptz  NOT NULL,
  tipo_de_tarifa         text         NOT NULL CHECK (tipo_de_tarifa IN ('hora', 'dia')),
  total_cop              integer      NOT NULL CHECK (total_cop >= 0),
  estado                 text         NOT NULL DEFAULT 'confirmada'
                                      CHECK (estado IN ('confirmada', 'activa', 'completada', 'cancelada')),
  -- Mismo propósito que en pedidos: reintentos devuelven la misma reserva.
  intento_id             uuid         NOT NULL,
  creado_en              timestamptz  NOT NULL DEFAULT now(),

  CONSTRAINT reservas_fin_despues_del_inicio CHECK (termina_en > inicia_en),
  CONSTRAINT reservas_intento_unico_por_cliente UNIQUE (cliente_id, intento_id),

  -- LA regla importante: la misma unidad no puede tener dos reservas vigentes
  -- que se solapen en el tiempo.
  --   * tstzrange(..., '[)') es un rango semiabierto: incluye el inicio y NO
  --     incluye el fin. Así una reserva puede empezar justo cuando termina
  --     la anterior (10:00–12:00 y 12:00–14:00 son compatibles).
  --   * "&&" significa "se solapa con".
  --   * El WHERE hace que solo cuenten las reservas confirmada y activa:
  --     una cancelada o completada libera la unidad.
  -- La base de datos hace cumplir esto aunque dos clientes reserven a la vez.
  CONSTRAINT reservas_sin_solapamiento EXCLUDE USING gist (
    unidad_de_alquiler_id WITH =,
    tstzrange(inicia_en, termina_en, '[)') WITH &&
  ) WHERE (estado IN ('confirmada', 'activa'))
);

CREATE INDEX IF NOT EXISTS reservas_cliente_idx ON public.reservas (cliente_id);
CREATE INDEX IF NOT EXISTS reservas_unidad_idx ON public.reservas (unidad_de_alquiler_id);

ALTER TABLE public.reservas ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Cada cliente lee sus reservas" ON public.reservas;
CREATE POLICY "Cada cliente lee sus reservas"
  ON public.reservas FOR SELECT
  TO authenticated
  USING (cliente_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "El administrador lee todas las reservas" ON public.reservas;
CREATE POLICY "El administrador lee todas las reservas"
  ON public.reservas FOR SELECT
  TO authenticated
  USING (public.es_administrador());

-- Sin políticas de escritura: se escribe solo con las funciones de 0003 y 0004.
REVOKE INSERT, UPDATE, DELETE ON public.reservas FROM anon, authenticated;


-- ---------------------------------------------------------------------
-- RLS de unidades_de_alquiler para clientes (va aquí porque usa reservas)
--
-- El público NO ve las unidades: la disponibilidad se consulta con la función
-- contar_unidades_libres (migración 0003), que no expone el inventario interno.
-- Un cliente solo puede ver la unidad que tiene en una de sus reservas.
-- ---------------------------------------------------------------------
DROP POLICY IF EXISTS "Cada cliente ve las unidades de sus reservas" ON public.unidades_de_alquiler;
CREATE POLICY "Cada cliente ve las unidades de sus reservas"
  ON public.unidades_de_alquiler FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.reservas r
      WHERE r.unidad_de_alquiler_id = unidades_de_alquiler.id
        AND r.cliente_id = (SELECT auth.uid())
    )
  );
