# Portfolio 3D · Javier Pérez Pérez

Portfolio interactivo en español e inglés: una taberna de fantasía en 3D donde cada objeto abre una sección.

**Web publicada:** https://portfolio-javierperezperez.pages.dev

**Tecnologías:** React, TypeScript, Vite, Three.js (React Three Fiber), GSAP, Zustand, Tailwind CSS e i18next.
Los modelos se generan con scripts de Python en Blender.

```bash
npm install
npm run dev
npm run build
```

## Estructura

- `src/data/`: contenido (proyectos, tecnologías y perfil).
- `src/scene/`: escena 3D, cámara y objetos interactivos.
- `src/ui/`: interfaz y secciones.
- `functions/`: formulario de contacto.
- `blender/`: scripts que generan los modelos de `public/models/`.

## Créditos

- `public/models/nube.glb`: [«CLOUD»](https://sketchfab.com/3d-models/cloud-5237b676f309443c95157c5d9ab516d8), de
  [asimchitrakar](https://sketchfab.com/asimchitrakar), con licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
  Cambios: geometría comprimida con Draco y material propio.
