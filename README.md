<p align="center">
  <img src="docs/stardex-banner.svg" alt="StarDex — Red de inspiración" width="100%">
</p>

# StarDex

**Red social para descubrir y seguir a quien te inspira**: cantantes, actores, deportistas, escritores, científicos y talento que va empezando. Cada perfil reúne su biografía, su música, sus videos y sus novedades en un solo lugar.

![Next.js](https://img.shields.io/badge/Next.js_16-000000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?logo=supabase&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?logo=vitest&logoColor=white)

## Estado: fase 1 ✅ + rediseño

- ✨ **Constelación interactiva** en el inicio: una estrella por área; al pasar el cursor se ilumina y muestra quién es.
- 🔎 **Buscador con sugerencias en vivo** (Wikipedia), navegable con flechas, Enter y Esc.
- 🧭 **Explorar por área**: música, cine, deporte, literatura, ciencia, tecnología y arte.
- 🪪 **Perfil** con pestañas (Música / Biografía), categoría detectada y fuente citada.
- 🎵 **Reproductor** con los fragmentos oficiales de 30 s de Deezer, ecualizador animado y barra para adelantar.
- ⭐ **Seguir** estrellas y verlas en **Mis estrellas**; botón para compartir el perfil.
- 🔥 **Lo más visto**: cada visita se registra en Supabase.
- 🔐 **Login** con Google o enlace por correo (Supabase Auth).
- ♿ Navegación con teclado, foco visible, respeta "reducir movimiento" y se adapta a celular.

### Próximas fases

| Fase | Qué agrega |
|---|---|
| 2 | Línea de tiempo, tráilers (TMDB) y mejores jugadas (YouTube) |
| 3 | Seguidos sincronizados en Supabase, feed de novedades, reacciones y comentarios |
| 4 | Deporte (TheSportsDB), ciencia (OpenAlex), tecnología (GitHub), literatura (Open Library) |
| 5 | Juego "¿Quién es?", **Estrellas en ascenso**, "Postúlate", resúmenes con IA y notificaciones |

## Arquitectura

```
Usuario ──► Next.js (páginas + API) ──► Supabase (usuarios, estrellas, seguimientos)
                    │
                    └──► Conectores ──► Wikipedia · Deezer · (TMDB, YouTube, OpenAlex…)
```

- **Conectores** (`src/conectores/`): uno por API, todos devuelven la misma forma de datos. Agregar una fuente nueva es agregar un archivo.
- **Caché** con `"use cache"` de Next.js 16: las respuestas de las APIs se reutilizan por horas o días, así la app es rápida y no satura las APIs.
- **Contenido legal**: la música se reproduce con los previews oficiales de Deezer y las biografías citan a Wikipedia (CC BY-SA). No se descargan ni se suben clips.

```
src/
├── app/
│   ├── page.tsx                 # Inicio: buscador, categorías, tendencias, destacados
│   ├── buscar/                  # Resultados de búsqueda
│   ├── estrella/[slug]/         # Perfil de la estrella
│   ├── login/                   # Google o enlace por correo
│   └── auth/                    # Callback y cerrar sesión
├── conectores/                  # wikipedia.ts, deezer.ts, tipos.ts
├── components/                  # Buscador, tarjetas, reproductor, menú de usuario
├── lib/                         # Datos con caché, categorías, clientes de Supabase
└── proxy.ts                     # Renueva la sesión en cada navegación
supabase/migrations/             # Tablas y seguridad por filas (RLS)
tests/                           # Pruebas con Vitest
```

## Cómo ejecutarlo

```bash
npm install
cp .env.example .env.local   # opcional: datos de Supabase
npm run dev                  # http://localhost:3000
```

Sin Supabase la app funciona (búsqueda, perfiles y música); solo se desactivan el login y "Lo más visto".

### Configurar Supabase

1. Crea un proyecto en [supabase.com](https://supabase.com).
2. En **SQL Editor** ejecuta `supabase/migrations/0001_inicial.sql`.
3. Copia en `.env.local` la URL, la *publishable key* y la *service role key* (Project Settings → API).
4. En **Authentication → URL Configuration** agrega `http://localhost:3000/auth/callback` (y la URL de Vercel cuando publiques).

## Pruebas

```bash
npm test
```

## Autor

**Ulises Camacho Pérez** — Ingeniería en Sistemas Computacionales, ITSZ
[@TROPICENIGMA97](https://github.com/TROPICENIGMA97) · uxamp9769@gmail.com

## Licencia

MIT. Los textos de Wikipedia mantienen su licencia CC BY-SA 4.0 y la música pertenece a sus autores.
