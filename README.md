# Mediciones Ocupacionales

Sistema web para consultores de higiene y seguridad ocupacional. Sirve para:

- Registrar empresas cliente y sus puestos o áreas de trabajo.
- Organizar el trabajo por **reportes con código según su tipo** (ILU-2026-001 iluminación, RUI ruido, VIB vibración, CF carga de fuego, OTR otras): las evaluaciones de un reporte quedan juntas aunque se hagan en días distintos, y su informe sale con un clic.
- Registrar mediciones de iluminación, ruido, vibración, carga de fuego y otras (temperatura, humedad, polvo…). El sistema calcula los resultados y dice si cumplen.
- Hacer seguimiento de las acciones correctivas, las próximas mediciones y la calibración de los equipos.
- Ver las evaluaciones de cada empresa por tipo y por año, con un resumen anual (año × tipo) y una vista general de todas las empresas.
- Generar el informe técnico listo para imprimir o guardar en PDF, incluido el **informe anual** por tipo de evaluación o general.

Funciona en computadora y en celular, y se puede instalar como app.

## Modo demostración

Con `config.js` vacío, los datos se guardan solo en el navegador y se cargan solas 3 empresas de prueba.

## Valores de referencia

Los límites que trae el sistema (85 dB(A), 2,5 y 5 m/s², la tabla de lux por tarea, etc.) son **valores de partida editables** en Ajustes. Antes de entregar informes, verifica que coincidan con la normativa boliviana vigente y con lo que pida cada empresa. Cada medición guarda los límites con los que fue evaluada, así un informe antiguo no cambia si luego ajustas los valores.

## Cálculos

| Tipo | Cálculo |
| --- | --- |
| Iluminación | Promedio, mínimo y uniformidad (mínimo ÷ promedio). Cumple si el promedio llega al nivel requerido; "Atención" si la uniformidad es baja. |
| Ruido | Dosis = Σ (horas ÷ tiempo permitido); tiempo permitido = 8 ÷ 2^((L − criterio) ÷ tasa). Nivel 8 h = criterio + tasa × log2(dosis). No cumple si la dosis pasa el 100 % o el pico pasa el máximo. |
| Vibración | Mano-brazo: valor total de los 3 ejes. Cuerpo entero: el mayor de 1,4·x, 1,4·y, z. A(8) = a × √(horas ÷ 8), con varias operaciones sumadas en raíz cuadrática. |
| Carga de fuego | Σ (masa × poder calorífico) ÷ superficie, en MJ/m², y en kg de madera equivalente (÷ 18,4). |

## Instalar con base de datos (Supabase)

1. Crea un proyecto en Supabase.
2. En **SQL Editor** ejecuta el bloque de abajo.
3. En **Authentication → Users** crea el usuario (correo y contraseña) del consultor. Desactiva el registro público en **Authentication → Sign In / Providers** (que nadie pueda crearse una cuenta solo).
4. Copia la **Project URL** y la clave **publishable** (o *anon*) en `config.js`. **Nunca** pongas la clave `service_role` ni la `secret`.
5. Sube la carpeta a Cloudflare Pages (o GitHub Pages) y entra con el usuario creado.

```sql
do $$
declare t text;
begin
  foreach t in array array['empresas','puestos','visitas','mediciones','equipos','acciones','ajustes'] loop
    execute format('create table if not exists public.%I (id text primary key, data jsonb not null, updated_at timestamptz default now())', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "solo usuarios" on public.%I', t);
    execute format('create policy "solo usuarios" on public.%I for all to authenticated using (true) with check (true)', t);
    execute format('alter publication supabase_realtime add table public.%I', t);
  end loop;
end $$;
```

(Si al repetir el bloque dice que una tabla "ya es miembro de la publicación", es normal: ya estaba configurada.)

## Pasar los datos de la demostración a la base de datos

En la demo, **Ajustes → Descargar respaldo**. Ya con Supabase configurado, **Ajustes → Restaurar respaldo** y elige ese archivo.

## Archivos

- `index.html`: todo el sistema.
- `config.js`: conexión a Supabase, nombre y color.
- `manifest.json`, `sw.js`, íconos: la app para el celular.
- `vendor/supabase.js`: librería de Supabase.
