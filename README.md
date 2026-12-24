# Portfolio 3D · Javier Pérez Pérez

Habitación 3D Dark Fantasy interactiva (React + Vite + TS + R3F + GSAP + Tailwind v4 + i18next).

**Web publicada:** https://portfolio-javierperezperez.pages.dev

```bash
npm install
npm run dev        # http://localhost:5173  ·  ?fx=low fuerza calidad baja
npm run build
```

## Arquitectura

```
src/
├─ types/content.ts        Tipos de dominio: Lang, Localized<T>, View, Project, TimelineEntry…
├─ data/                   CONTENIDO (lo único que tocas para añadir cosas)
│  ├─ techs.ts             Registro de tecnologías → genera el tipo TechId
│  ├─ projects.ts          Proyectos del Grimorio (ES/EN obligatorios por tipo)
│  └─ profile.ts           Historia, formación, experiencia, idiomas, contacto
├─ i18n/                   Textos de interfaz ES/EN (en.ts tipado contra es.ts) + helpers
├─ store/useSceneStore.ts  Máquina de estados (zustand): view + phase + hovered…
├─ scene/                  Todo lo 3D
│  ├─ layout.ts            ANCHORS (posición de objetos) y PANEL (medidas UI↔cámara)
│  ├─ camera/shots.ts      Encuadres + adaptación a aspect ratio y al panel
│  ├─ camera/CameraRig.tsx Único dueño de la cámara (GSAP sobre un rig virtual)
│  ├─ Interactive.tsx      Envoltorio clicable (hover, marcador de misión, etiqueta)
│  ├─ HoverLight.tsx       Una sola luz de realce compartida
│  ├─ Warmup.tsx           Compila shaders en paralelo y sube texturas antes de mostrar la escena
│  ├─ painted/             Texturas procedurales en canvas: textures.ts (tela, papel, carteles),
│  │                       screen.ts (terminal y runas) y parchments.ts (grimorio y tablón)
│  ├─ shaders/             Reloj único (time.tsx), ruido GLSL (noise.ts) y contraluz de luna (rim.ts)
│  ├─ sky/Sky.tsx          Cielo nocturno: nebulosa, estrellas, luna con halo y mar de nubes
│  ├─ diorama/             Isla flotante, hierba y árboles instanciados, poste de señales,
│  │                       edificio oriental de ébano y teja carbón, ventana-luna y mobiliario
│  ├─ dragon/              Dragón: ruta y medidas (config.ts), geometría (anatomy.ts), nubes
│  ├─ objects/             Objetos interactivos: escritorio, grimorio, tablón, cuervo
│  └─ props/               Llamas y velas, partículas (ascuas, polvo, humo), haz de luz, emblemas
└─ ui/                     HUD, panel responsive, pantalla de carga, secciones
```

## Flujo de estados

```
loading ─(Suspense listo + fade)→ intro ─tween→ idle
idle ─goTo(sección)→ moving ─tween→ focused (panel visible)
focused ─goTo(otra)→ moving → focused
loading/intro ─goTo(sección)→ el intro vuela directo a la sección → focused
focused ─Esc / clic en vacío / volver→ moving → idle
```

Los objetos 3D y el HUD solo llaman a `goTo()`. Solo `CameraRig` mueve la cámara.

`src/store/urlSync.ts` refleja ese estado en la URL (`#/contact`, `#/projects/hospital-data`): cada sección y
proyecto tiene enlace propio, y Atrás/Adelante funcionan.

## Añadir un proyecto
Copia un bloque en `src/data/projects.ts`. Imágenes en `public/projects/<id>/`.

## Sustituir placeholders por modelos de Blender
1. Exporta cada objeto como `.glb` (Draco + texturas webp/KTX2) con el origen igual que el placeholder.
2. Ponlo en `public/models/` y crea el componente con `useGLTF('/models/desk.glb')`.
3. Reemplaza `<Desk />` dentro de su `<Interactive>` en `scene/Room.tsx`.
La pantalla de carga ya espera a Suspense + `useProgress`, no hay que tocarla.

## Modelos 3D con Blender (generados por script)

Los modelos de `public/models/*.glb` se generan con Python dentro de Blender, sin abrir la interfaz:

```powershell
& "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b -P blender/build.py              # todos
& "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b -P blender/build.py -- raven desk # solo esos
```

- `blender/lib/core.py`: primitivas (cajas biseladas, tornos, láminas curvadas…) en coordenadas de three.js,
  materiales "pintados" (veta de madera, piedra, pergamino) y el horneado: luz cenital + oclusión ambiental +
  brillo de aristas se hornean en una textura de color por modelo y, salvo en las piezas de `MATTE`
  (vegetación, tierra), también mapas de rugosidad/metal y de normales. Se exportan en WebP dentro del `.glb`.
- `blender/assets/<nombre>.py`: un modelo por archivo, con `build()` → `(objetos, tamaño_textura)`.
- `blender/out/`: textura horneada y render de revisión de cada modelo (no se sube al repositorio).
- En React, `useBaked('<nombre>')` (src/scene/models/useBaked.ts) los carga con material
  Standard en calidad alta y Lambert en `?fx=low`; lo que brilla o se mueve
  (pantalla, runas, velas, ojos del cuervo) sigue en el componente para poder animarlo.

Para añadir uno: crear `blender/assets/<nombre>.py`, añadirlo a `ASSETS` en `build.py` y a `MODELS` en `useBaked.ts`.

## Despliegue (Cloudflare Pages)

La web es estática y se publica en Cloudflare Pages conectada a este repositorio:
cada push a `main` la vuelve a construir y publicar.

- Build command: `npm run build`
- Build output directory: `dist`
- Versión de Node: la fija `.node-version` (22; Vite 8 necesita ≥ 20.19)

### Formulario de contacto

`functions/api/contact.ts` es una Pages Function que envía el mensaje por correo con [Resend](https://resend.com).
Variables en Cloudflare Pages → Settings → Variables and Secrets (Production); después hay que volver a desplegar:

- `RESEND_API_KEY` (secreto): clave de API de Resend.
- `CONTACT_TO`: correo que recibe los mensajes. Sin dominio verificado, tiene que ser el de la cuenta de Resend.
- `CONTACT_FROM` (opcional): remitente de un dominio verificado en Resend.

Si no está configurado o falla, la web conserva el texto y ofrece enviarlo desde el cliente de correo.
`npm run dev` no ejecuta la función, así que en local siempre se ve esa alternativa.

## Créditos

- `public/models/nube.glb`: [«CLOUD»](https://sketchfab.com/3d-models/cloud-5237b676f309443c95157c5d9ab516d8), de
  [asimchitrakar](https://sketchfab.com/asimchitrakar), con licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
  Cambios: geometría comprimida con Draco y material propio.
