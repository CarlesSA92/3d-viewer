# Visor 3D web

Proyecto inicial de un visor web interactivo de modelos 3D, pensado para integrarse más adelante en una tienda online de productos para impresión 3D. Permite visualizar modelos GLB/GLTF y manipular la cámara desde escritorio o dispositivos táctiles.

<p align="center">
    <img src="Visor3D-visual.png" alt="Visor3D" width="50%">
</p>

## Stack tecnológico

- Next.js con App Router
- React y TypeScript
- Three.js
- React Three Fiber
- Drei
- Tailwind CSS y Lucide React

## Funcionalidades por fase

### Fase 1: visor básico

- Aplicación con App Router y componentes organizados bajo `visor-3d/src/`.
- Carga del visor y del modelo bajo demanda, tras pulsar el botón de activación. Los componentes 3D se ejecutan en el navegador.
- Modelo de calibración GLB, centrado y encuadrado automáticamente sobre un fondo oscuro uniforme.
- OrbitControls para rotar, ampliar, reducir y desplazar la cámara con ratón o controles táctiles.
- Wireframe superpuesto, pantalla completa y restablecimiento del encuadre inicial.
- Indicador de carga y modal de error con opción de volver a intentar cuando el modelo no está disponible.
- Interfaz adaptable a escritorio y móvil.

### Fase 2: apariencia e iluminación

- Wireframe negro para mejorar el contraste sobre la pieza.
- Material gris mate sin texturas e iluminación de estudio con luz ambiental, principal y de relleno, incluida una luz inferior.
- Oclusión ambiental en pantalla (SSAO) para resaltar cavidades, sin descargar HDRI ni recursos externos.

### Fase 3: vistas, controles y estilos

- Menú lateral desplegable con vistas frontal, trasera, lateral izquierda, lateral derecha, superior e inferior.
- Cada vista centra la cámara en la pieza y recupera el encuadre inicial; la cámara sigue disponible para manipulación manual.
- Menú lateral derecho con rotación automática de la pieza sobre el eje vertical Y, wireframe, restablecimiento y pantalla completa. Al desactivar la rotación, la pieza conserva su orientación actual.
- Los menús laterales son desplegables y al abrir uno se cierra el otro.
- Migración de los estilos de la interfaz a utilidades Tailwind CSS.

### Fase 4: dimensiones, estilo visual y compatibilidad

- Cálculo automático de las dimensiones del modelo a partir de sus límites geométricos iniciales.
- Visualización de ancho (eje X), largo (eje Z) y alto (eje Y), en milímetros. Las medidas no cambian al girar la pieza ni la cámara.
- Las medidas aparecen en el pie del visor cuando el modelo termina de cargar y se ocultan si falla la carga.

- Actualización de la interfaz con la paleta Forge & Fidelity: superficies oscuras, acentos dorados y controles con acabado translúcido.
- Tipografía Space Grotesk para titulares, Hanken Grotesk para texto y JetBrains Mono para etiquetas y medidas técnicas.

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

Si el archivo no existe o no se puede cargar, el visor muestra el mensaje **«No hay modelo 3D para visualizar»** y permite volver a intentar. El visor aplica actualmente un material gris mate sin texturas a las mallas del modelo.

### Escala de las dimensiones

El cubo de calibración mide 20 × 20 × 20 unidades en el archivo y representa 20 × 20 × 20 mm. Por ello, el factor `MODEL_MILLIMETERS_PER_UNIT`, configurado junto a la ruta del modelo en `src/components/viewer/Viewer3D.tsx`, es actualmente **1 mm por unidad**.

La configuración actual es:

```ts
const MODEL_URL = "/models/test.glb";
const MODEL_MILLIMETERS_PER_UNIT = 1;
```

Las dimensiones mostradas corresponden a la caja envolvente del modelo en su orientación inicial y se redondean a un máximo de tres decimales. Para otro archivo, verifica su escala de exportación y ajusta el factor si es necesario: el cubo no permite determinar automáticamente la escala real de modelos exportados con otras unidades. Por ejemplo, si una unidad del archivo representa un metro, el factor debe ser 1000 mm por unidad. Comprueba las medidas antes de utilizarlas para impresión.

### Controles del visor

- Arrastrar con el ratón o un dedo para rotar la cámara.
- Rueda del ratón o gesto de pellizco para acercar y alejar.
- Mayús + arrastrar para desplazar la cámara.
- **Mostrar vistas** para elegir una vista frontal, trasera, lateral, superior o inferior.
- **Mostrar controles** abre el menú derecho. **Rotación automática** hace girar la pieza sobre el eje vertical Y, independientemente de los controles de cámara; al desactivarla, la pieza se detiene en su posición actual.
- **Wireframe** activa o desactiva la malla negra superpuesta al modelo sólido.
- **Restablecer vista** recupera el encuadre y la orientación iniciales, y desactiva la rotación automática y el wireframe.
- **Pantalla completa** amplía el visor; el botón cambia para salir de ella.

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
- Mostrar una vista explosionada de modelos compuestos por piezas.
- Añadir pruebas automatizadas permanentes para las interacciones y las dimensiones.

