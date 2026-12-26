# react-star-wars-app

Aplicación en React 19 y Vite para consultar los personajes de Star Wars. Usa la
API pública [swapi.py4e.com](https://swapi.py4e.com), sin clave.

- `/`: listado paginado. Si una página falla, se conserva la anterior y se puede
  reintentar.
- `/character/:id`: ficha con los datos personales y el número de películas,
  vehículos y naves.

## Puesta en marcha

Requiere Node 24 (ver `.nvmrc`).

```sh
npm install
npm run dev
```

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run lint` | ESLint |
| `npm test` | Tests con Vitest |
| `npm run build` | Compila en `dist/` |
| `npm run preview` | Sirve la compilación en local |

Las rutas usan el historial del navegador: al publicar `dist/`, el servidor debe
devolver `index.html` para cualquier ruta.

## Estructura

- `src/pages/`: listado y detalle.
- `src/components/`: barra de navegación y tarjeta de personaje.
- `src/services/swapiService.js`: llamadas a la API con axios.
