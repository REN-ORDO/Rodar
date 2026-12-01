-- =====================================================================
-- seed.sql
-- Datos de ejemplo para desarrollo. Precios en pesos colombianos (ficticios).
-- Ejecutar DESPUÉS de 0001_cimientos.sql, en el editor SQL de Supabase
-- (corre con permisos de administrador de la base, por eso no le afecta RLS).
--
-- Se puede ejecutar varias veces: si un producto o unidad ya existe, se omite.
-- =====================================================================


-- ---------------------------------------------------------------------
-- BICICLETAS
-- Las fotos son las de /public/bicicletas.
-- creado_en fija el orden en que aparecen en la portada y el catálogo.
-- Velo R3 es solo de venta: sus tarifas de alquiler van en NULL.
-- ---------------------------------------------------------------------
INSERT INTO public.productos (
  slug, nombre, categoria, tipo, descripcion, especificacion, ruta_imagen,
  precio_cop, precio_alquiler_por_hora_cop, precio_alquiler_por_dia_cop,
  existencias, esta_publicado, creado_en
)
VALUES
  (
    'trail-x1', 'Trail X1', 'montana', 'bicicleta',
    'Bicicleta de montaña con cuadro ligero y suspensión delantera, pensada para senderos y bajadas.',
    'Montaña · Rin 29', '/bicicletas/gris-grafito.webp',
    1850000, 15000, 85000,
    8, true, '2026-01-01 10:00:00+00'
  ),
  (
    'velo-r2', 'Velo R2', 'ruta', 'bicicleta',
    'Bicicleta de ruta liviana y rápida para recorrer kilómetros con comodidad.',
    'Ruta · Rin 700', '/bicicletas/azul-petroleo.webp',
    2490000, 20000, 110000,
    5, true, '2026-01-01 10:01:00+00'
  ),
  (
    'urban-one', 'Urban One', 'urbana', 'bicicleta',
    'Bicicleta urbana cómoda y ágil para moverte por la ciudad todos los días.',
    'Urbana · Rin 700', '/bicicletas/blanca-rodar.webp',
    1290000, 10000, 60000,
    12, true, '2026-01-01 10:02:00+00'
  ),
  (
    'trail-x2', 'Trail X2', 'montana', 'bicicleta',
    'La hermana mayor de la Trail X1: más recorrido de suspensión y frenos de disco hidráulicos.',
    'Montaña · Rin 29', '/bicicletas/negra.webp',
    2150000, 17000, 95000,
    4, true, '2026-01-01 10:03:00+00'
  ),
  (
    'velo-r3', 'Velo R3', 'ruta', 'bicicleta',
    'Edición de ruta en verde lima con cuadro de carbono. Solo disponible para compra.',
    'Ruta · Rin 700', '/bicicletas/verde-lima.webp',
    2890000, NULL, NULL,
    3, true, '2026-01-01 10:04:00+00'
  ),
  (
    'urban-sol', 'Urban Sol', 'urbana', 'bicicleta',
    'Urbana en naranja con canasta ligera y guardabarros, ideal para el paseo del domingo.',
    'Urbana · Rin 700', '/bicicletas/naranja.webp',
    1490000, 12000, 70000,
    6, true, '2026-01-01 10:05:00+00'
  )
-- Si el producto ya existe solo se actualiza la foto, para no pisar precios ni existencias editados.
ON CONFLICT (slug) DO UPDATE SET ruta_imagen = EXCLUDED.ruta_imagen;


-- ---------------------------------------------------------------------
-- ACCESORIOS
-- Las fotos son las de /public/accesorios. No se alquilan.
-- ---------------------------------------------------------------------
INSERT INTO public.productos (
  slug, nombre, categoria, tipo, descripcion, especificacion, ruta_imagen,
  precio_cop, existencias, esta_publicado, creado_en
)
VALUES
  (
    'casco-aero', 'Casco Aero', 'ruta', 'accesorio',
    'Casco ligero con buena ventilación para ruta.',
    'Talla M/L', '/accesorios/casco-aero.webp',
    189000, 25, true, '2026-01-01 10:10:00+00'
  ),
  (
    'candado-u', 'Candado U-Lock', 'urbana', 'accesorio',
    'Candado en U de acero endurecido para dejar tu bici segura en la ciudad.',
    'Acero · 18 cm', '/accesorios/candado-u-lock.webp',
    119000, 30, true, '2026-01-01 10:11:00+00'
  ),
  (
    'luces-led', 'Set de luces LED', 'urbana', 'accesorio',
    'Luz delantera y trasera recargables por USB.',
    'Recargable USB', '/accesorios/set-de-luces-led.webp',
    79000, 40, true, '2026-01-01 10:12:00+00'
  ),
  (
    'kit-herramientas', 'Kit de herramientas', 'montana', 'accesorio',
    'Multiherramienta, parches y palancas para arreglar un pinchazo en el sendero.',
    '12 piezas', '/accesorios/kit-de-herramientas.webp',
    99000, 20, true, '2026-01-01 10:13:00+00'
  ),
  (
    'casco-urban', 'Casco Urban', 'urbana', 'accesorio',
    'Casco urbano liviano con visera corta, pensado para el trayecto diario por la ciudad.',
    'Talla S/M', '/accesorios/casco-urban.webp',
    149000, 20, true, '2026-01-01 10:14:00+00'
  )
-- Si el producto ya existe solo se actualiza la foto, para no pisar precios ni existencias editados.
ON CONFLICT (slug) DO UPDATE SET ruta_imagen = EXCLUDED.ruta_imagen;


-- ---------------------------------------------------------------------
-- UNIDADES DE ALQUILER
-- Cada bicicleta alquilable tiene varias unidades físicas ("Trail X1 #1", ...).
-- La lista indica cuántas unidades crear por producto.
-- ---------------------------------------------------------------------
WITH unidades_por_producto (slug, cantidad) AS (
  VALUES
    ('trail-x1', 3),
    ('velo-r2', 2),
    ('urban-one', 3),
    ('trail-x2', 2),
    ('urban-sol', 2)
)
INSERT INTO public.unidades_de_alquiler (producto_id, etiqueta, estado)
SELECT
  p.id,
  p.nombre || ' #' || numero,
  'disponible'
FROM unidades_por_producto u
JOIN public.productos p ON p.slug = u.slug
CROSS JOIN LATERAL generate_series(1, u.cantidad) AS numero
ON CONFLICT (producto_id, etiqueta) DO NOTHING;

-- Una unidad en taller, para probar que el estado físico bloquea el alquiler.
UPDATE public.unidades_de_alquiler
SET estado = 'en_mantenimiento'
WHERE etiqueta = 'Urban One #3'
  AND estado = 'disponible';
