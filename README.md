# FerIA · Cuestionarios de cada mesa

Plataforma para la feria de clases. Cada mesa (alumnos creadores) tiene su perfil, crea un cuestionario tipo test y genera automáticamente su **código QR**. Los visitantes escanean el QR, responden el test, ven su nota con la corrección y valoran la mesa. Los creadores consultan en su panel los resultados de **todas las mesas**, filtrables por mesa.

## Funciones

- **Perfiles de creador:** cada grupo crea su perfil con nombre y contraseña. Desde su panel gestiona sus cuestionarios.
- **Editor de cuestionarios:** título, descripción, nº de mesa, pregunta a pregunta con mínimo 3 respuestas (botón «Añadir más respuestas», hasta 6) y marcado opcional de la respuesta correcta.
- **Escala de valoración elegible:** sin valoración, de 1 a 10 o de 1 a 20.
- **QR por cuestionario:** se genera al guardar; se descarga en PNG o se imprime con el título y la mesa.
- **Test del visitante:** pregunta a pregunta, con feedback inmediato si hay respuesta correcta marcada, y pantalla final con nota, corrección y celebración (confeti y emojis según la nota).
- **Valoración:** tras el test, el visitante puntúa la mesa con la escala del creador y deja un comentario opcional. Solo se puede valorar una vez por resultado.
- **Panel del creador:**
  - *Mis cuestionarios:* nº de completados, nº de preguntas, media de valoraciones, QR, editar, probar y borrar.
  - *Resultados por mesa:* tabla con todos los resultados, filtro por mesa, media sobre 10 y exportación a CSV.

## Probarlo en local

Requisitos: Node.js 20+ y pnpm (`npm i -g pnpm`).

```bash
pnpm install
pnpm dev
```

- Inicio: <http://localhost:3000>
- Creadores: <http://localhost:3000/acceso>

Para probar con móviles, abre la app con la IP de tu ordenador en la red wifi (p. ej. `http://192.168.1.20:3000`). Los QR se generan con la dirección desde la que abres el panel, así que en `localhost` los móviles no podrán escanearlos.

## Publicar con URL real (para que los móviles abran los QR)

Los QR apuntan a la dirección que aparece en el panel, en el bloque «URL pública que llevan los QR». Por defecto es la del navegador, así que **tienes que abrir el panel desde la dirección pública** o escribirla a mano. Si la dirección es `localhost`, el panel te avisará: los móviles no pueden acceder a eso.

Opciones, de la más rápida a la más estable:

1. **Prueba rápida con túnel (sin configurar nada):** con la app en marcha en el ordenador, ejecuta `npx cloudflared tunnel --url http://localhost:3000` (o `ngrok http 3000`). Te dará una URL `https://...` pública. Ábrela, entra en el panel y deja esa dirección en el campo.
2. **Servidor del centro o VPS con HTTPS:** despliega con Docker (`docker compose up -d --build`) y pon un proxy HTTPS delante (Caddy o Nginx). Usa tu dominio o subdominio.
3. **GitHub Pages, Netlify o Vercel:** **no sirven para esta versión**, porque la app guarda los datos en el servidor y esas plataformas no lo permiten. Para usarlas habría que rehacer la app como página estática (los datos irían en la URL o en un servicio externo).

Cuando la dirección pública esté lista, prueba un QR con tu móvil antes de imprimir nada.

## Desplegarlo con Docker

```bash
docker compose up -d --build
```

- La app queda en <http://localhost:5000>.
- Los datos se guardan en el volumen `qracer_data` y sobreviven a reinicios y actualizaciones.
- Opcional: crea un `.env` con `SESSION_SECRET=...` y/o `BASE_PATH=/qracer`.

### Sin Docker

```bash
pnpm install
pnpm build
DATA_DIR=./data PORT=3000 pnpm start
```

Para HTTPS usa un proxy inverso (Caddy, Nginx) o un túnel (Cloudflare Tunnel, ngrok).

> Vercel/Netlify no sirven tal cual: los datos se guardan en ficheros JSON y esos entornos no los conservan. Para ellos habría que cambiar `lib/storage.ts` por una base de datos.

## Datos

En `DATA_DIR` (por defecto `./data`, en Docker `/data`):

| Fichero | Contenido |
|---|---|
| `perfiles.json` | Perfiles de creador (la contraseña se guarda cifrada con scrypt) |
| `cuestionarios.json` | Cuestionarios con sus preguntas |
| `resultados.json` | Respuestas, nota y valoración de cada visitante (sin datos personales) |
| `.secreto` | Clave de firma de sesiones, si no defines `SESSION_SECRET` |

Haz copia de seguridad de esta carpeta antes de borrar la feria.

## Estructura

```
app/
  page.tsx                      Inicio
  acceso/                       Entrar o crear perfil de creador
  creador/                      Panel: cuestionarios y resultados
  creador/nuevo, creador/editar/[id]   Editor
  q/[id]/                       Test del visitante (destino del QR)
  api/acceso/*                  Registro, entrada, salida, sesión
  api/cuestionarios/*           CRUD de cuestionarios y envío de respuestas
  api/resultados/*              Listado para creadores y valoración del visitante
components/creador/             Panel, editor, lista, QR y tabla de resultados
components/visitante/           Test, resultado, valoración y gracias
lib/                            Almacenamiento JSON, sesiones, validación, sonido, confeti, QR
```
