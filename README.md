# Visor 3D web

Proyecto inicial de un visor web interactivo de modelos 3D, pensado para integrarse más adelante en una tienda online de productos para impresión 3D. La primera fase permite visualizar un modelo GLB/GLTF y manipular la cámara desde escritorio o dispositivos táctiles.

## Stack tecnológico

- Next.js con App Router
- React y TypeScript
- Three.js
- React Three Fiber
- Drei

## Requisitos

- Node.js compatible con la versión de Next.js instalada (Node.js 20.9 o superior recomendado).
- npm.

## Ejecutar localmente

La aplicación Next.js está dentro de `visor-3d/`. Desde la raíz del repositorio:

```bash
cd visor-3d
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en el navegador. En GitHub Codespaces, inicia `npm run dev` y abre el puerto 3000 desde la pestaña **Ports**.

Para detener el servidor de desarrollo, pulsa `Ctrl+C` en la terminal donde se está ejecutando.

## Ver el modelo

La página muestra un botón para activar el visor. Al pulsarlo se carga bajo demanda el modelo de calibración ubicado en:

```text
visor-3d/public/models/test.glb
```

El nombre del archivo configurado actualmente es `test.glb`. Para usar otro, actualiza la ruta configurada en `src/components/viewer/Viewer3D.tsx`.

Si el archivo no existe o no se puede cargar, el visor muestra el mensaje **«No hay modelo 3D para visualizar»** y permite volver a intentar.

### Controles del visor

- Arrastrar con el ratón o un dedo para rotar la cámara.
- Rueda del ratón o gesto de pellizco para acercar y alejar.
- Mayús + arrastrar para desplazar la cámara.
- **Mostrar vistas** para elegir una vista frontal, trasera, lateral, superior o inferior.
- **Mostrar wireframe** para activar o desactivar la malla superpuesta.
- **Restablecer vista** para recuperar el encuadre inicial.
- **Pantalla completa** para ampliar el visor; el botón cambia para salir de ella.

## Estructura principal

```text
visor-3d/
├── public/
│   └── models/                 # Modelos GLB/GLTF servidos como recursos estáticos
└── src/
    ├── app/                    # Rutas, layout y estilos globales de Next.js
    └── components/
        └── viewer/             # Lanzador, visor 3D, modelo y controles
```

## Comprobaciones

Desde `visor-3d/`:

```bash
npm run lint       # ESLint
npx tsc --noEmit   # Comprobación de TypeScript
npm run build      # Compilación de producción
```

Para ejecutar localmente la compilación de producción, una vez compilado:

```bash
npm run start
```

La aplicación puede desplegarse en Vercel seleccionando `visor-3d/` como directorio raíz del proyecto si el repositorio completo se conecta como monorepositorio.

## Próximas ampliaciones

- Cargar modelos desde una base de datos o almacenamiento en la nube.
- Rotación automática.
- Mostrar dimensiones del modelo y vista explosionada.

