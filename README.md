# SiwoCut Web

Web estática en español para descargar [SiwoCut](https://github.com/Kokeeu/SiwoCut). Astro, TypeScript estricto, Tailwind y dos componentes React para el panel de color y el centro de descargas.

## Desarrollo

En Windows puedes abrir `Iniciar web.cmd` con doble clic. Deja la ventana abierta y visita la URL local que indique Astro. Para detener el servidor pulsa Ctrl+C.

Desde PowerShell, en la carpeta de la web, usa `npm.cmd run dev`. Si acabas de clonar el repositorio, instala primero las dependencias con `npm.cmd ci`. La extensión `.cmd` evita que PowerShell intente ejecutar `npm.ps1`.

Usa Node 24 y npm. Desde esta carpeta ejecuta `npm ci` y `npm run dev`. El puerto predeterminado de Astro es 4321. El sitio funciona independientemente de Tauri y de la carpeta del editor.

- `npm run check` comprueba los tipos y los archivos Astro.
- `npm run build` genera el sitio estático en `dist/`.
- `npm run preview` sirve el resultado localmente.

## AWS Amplify Gen 3

`amplify.jsonc` define la aplicación `siwocut-web`. Amplify instala las dependencias con `npm ci`, compila Astro en la nube y publica `dist/`. El sitio es estático. No necesita un adaptador de servidor, variables secretas ni base de datos.

La web se publica en [siwocut-web.amplify.app](https://siwocut-web.amplify.app). La región es `us-east-1`. Para preparar una vista previa manual con AWS CLI v2, selecciona tu identidad de despliegue en el navegador y comprueba el resultado de `get-caller-identity` antes de enviar el proyecto. Usa un perfil de desarrollo separado y evita el usuario raíz.

```powershell
aws login --profile siwocut-deploy --region us-east-1
aws sts get-caller-identity --profile siwocut-deploy --region us-east-1
aws amplifygen3 deploy --env preview --profile siwocut-deploy --region us-east-1
```

La línea `Visit` muestra la URL de la vista previa. Cada push a la rama `main` de `Kokeeu/SiwoCutWeb` activa un despliegue en producción. Las demás ramas y los pull requests no generan despliegues automáticos. Para comprobar qué rama y eventos activan un despliegue, consulta `aws amplifygen3 env get --env production --profile siwocut-deploy --region us-east-1`. El archivo `amplify.yml` corresponde al flujo alternativo de Amplify Hosting.

## Descargas

`src/lib/releases.ts` contiene los formatos de escritorio y el patrón del APK firmado. La lista estática de respaldo corresponde a la versión pública v0.20.4. Al llegar a la sección, el navegador solicita la última versión estable a la API pública de GitHub. Si la consulta falla, se mantienen enlaces directos a los archivos de respaldo. Conviene actualizar la lista al retirar una versión o cambiar los nombres de los instaladores.

«Cambiar versión» consulta las 30 publicaciones más recientes y muestra las versiones estables con instaladores reconocidos. «Todas las versiones» abre el historial completo. Las descargas apuntan al repositorio oficial. La detección del navegador solo destaca el sistema operativo, no determina el procesador.

## Demo y contenido visual

`src/components/Hero.astro` y `src/lib/editor.ts` combinan una secuencia de cuatro ilustraciones con una línea de tiempo de 24 segundos. La onda es ilustrativa. La demo no reproduce audio ni procesa archivos del visitante. `src/lib/ascii.ts` genera los caracteres en Canvas a partir de la luminancia. Se puede pausar y arrastrar el cabezal en cualquier pantalla. En escritorio también se puede seleccionar un clip y ajustar el color. Con movimiento reducido, la reproducción comienza en pausa.

El icono, `ClipColorPanel.tsx`, `RangeSlider.tsx` y las funciones de color de `src/lib/colorAdjustments.ts` proceden de SiwoCut (revisión local `3227d38`, GPL v3, véase `LICENSE`). El diseño de la demo adapta el espacio de trabajo al navegador. Las seis muestras de plantillas son composiciones ilustrativas de la web.

La portada, la línea de tiempo y la galería comparten cuatro imágenes aportadas por el usuario. Los archivos de distribución en `public/` son `power.webp`, `ruri.webp`, `estrella.webp` y `burbujas.webp` (720 × 1280). Las imágenes se ajustan completas al lienzo sin deformar su proporción. El cuarto archivo proviene de la ilustración identificada como @unkcska (X).

## Revisión visual

- En móvil, comprobar que la página se desplaza libremente y el editor permanece en ASCII al bajar y subir. Debajo de las pistas se muestran las funciones, sin panel de color.
- En escritorio, comprobar la transición con la portada fija y el acceso directo con «El editor».
- Pausar, mover el cabezal y cambiar de clip. Probar B/N, Brillo y Restablecer sobre el mismo fotograma.
- Recorrer la galería, las descargas y las preguntas con el teclado. Verificar la vista con movimiento reducido.
- Comparar los enlaces de dos versiones con GitHub Releases y confirmar que un fallo de la API deja los enlaces de respaldo disponibles.
