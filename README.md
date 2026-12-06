# AstroAula Intercursos

Base limpia y liviana de **AstroAula** enfocada en **Competencias Intercursos**, **base de participantes con avatares** y **operación offline-first** pensada para instituciones educativas públicas de Latinoamérica.

## Estructura del paquete

- `index.html`: interfaz principal con navegación entre Tablero, Organizador, Participantes y Ajustes.
- `manifest.json` y `sw.js`: configuración PWA y caché local para funcionar en entornos con conectividad intermitente.
- `css/styles.css` y `css/intercursos.css`: estilos responsivos, tarjetas de avatares, tabla de posiciones y vista imprimible.
- `js/storage.js`: persistencia local, cola de sincronización pendiente y datos de demostración.
- `js/intercursos.js`: gestión de torneos, grupos/cursos, participantes, avatares, importación masiva y cálculo de puntajes.
- `js/export.js`: exportación de tabla de posiciones a CSV y respaldo en JSON.
- `js/app.js`: orquestación de vistas, filtros, formularios y estado de conexión.

## Características incluidas

1. **Base de participantes y avatares:** registro por grupo/curso con nombre visible, avatar predefinido o iniciales automáticas, URL opcional, rol y estado (`activo`, `suspendido`, `eliminado`).
2. **Carga masiva rápida y exportación:** importación por líneas/CSV y descarga de tabla de posiciones en CSV o impresión directa de acta.
3. **Adaptación a escuelas públicas en Latinoamérica:** nomenclatura configurable (*Grado y Sección*, *Curso*, *Año*, *Nivel*, *Aula*), modo de privacidad para nombres públicos, demo precargada y funcionamiento local sin conexión.
