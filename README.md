# Trivial — Juego de preguntas

App sencilla de Trivial Pursuit en español: elige una de las 6 categorías
clásicas y un nivel de dificultad (1-5) y responde preguntas con 4 opciones.
150 preguntas en total (25 por categoría, 5 por nivel), con explicación tras
cada respuesta, marcador de aciertos y racha.

Sin backend ni base de datos: las preguntas viven en `data/questions/` como
JSON y se importan directamente en la app.

## Desarrollo local

```bash
npm install
npm run dev
```

Abre http://localhost:3000

## Build de producción

```bash
npm run build
npm run start
```

## Despliegue en Vercel (plan gratis)

1. Crea un repositorio en GitHub con este proyecto y súbelo.
2. En [vercel.com](https://vercel.com) → Add New → Project → importa el
   repositorio.
3. Vercel detecta el preset **Next.js** solo. No hace falta ninguna variable
   de entorno.
4. Deploy. Cada push a `main` redespliega automáticamente.

## Estructura

- `app/` — App Router de Next.js (pantalla principal y de pregunta)
- `lib/questions.ts` — categorías, niveles y carga de los JSON
- `data/questions/` — banco de preguntas (6 archivos, uno por categoría)
