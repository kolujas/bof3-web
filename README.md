# bof3-web

Web de presentación del port nativo de **Breath of Fire III** para Windows, con estética inspirada en la UI original del juego (marcos metálicos, textura verde oscura, manito cursor y selector de Color Caja 1–4).

No incluye ni distribuye ningún archivo del juego original.

## Cómo probarla en local

Desde la raíz del repo:

```sh
python -m http.server 8765
```

Y abrí `http://127.0.0.1:8765` en el navegador.

## Estructura

- `index.html`, `styles.css`, `app.js`: sitio 100% estático (listo para GitHub Pages, Netlify o Cloudflare Pages).
- `assets/logo.png`, `favicon.ico`: logo e ícono del proyecto.
- `data/showcase.json`: frases de muestra y zonas traducidas al español argentino.
