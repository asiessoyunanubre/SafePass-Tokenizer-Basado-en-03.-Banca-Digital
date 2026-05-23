# SafePass Tokenizer

Microservicio generador y validador de códigos OTP de 6 dígitos, similar a los tokens dinámicos usados en apps bancarias.

Nota de seguridad: los códigos se almacenan como hashes HMAC-SHA256 usando la variable de entorno `TOKEN_SECRET`. El servidor sólo devuelve el código en entornos no productivos o si `SHOW_TOKEN=true`.

## Tecnologías
- Node.js + Express
- PostgreSQL
- Deploy en Render

## Endpoints

### `POST /api/tokens/generar`
Genera un código de 6 dígitos con expiración de 2 minutos.

**Body:**
```json
{ "usuario_id": "user123" }
```
**Respuesta (en desarrollo):**
```json
{ "mensaje": "Token generado", "codigo_token": "482910", "expira_en": "..." }
```
En producción el campo `codigo_token` no se devuelve por seguridad.

### `POST /api/tokens/validar`
Valida el código ingresado por el usuario.

**Body:**
```json
{ "usuario_id": "user123", "codigo_token": "482910" }
```
**Respuesta exitosa:**
```json
{ "valido": true, "mensaje": "Token válido y marcado como usado" }
```

### `GET /health`
Verifica que el servidor esté corriendo.

## Setup local

1. Clona el repo e instala dependencias:
```bash
npm install
```

2. Copia el archivo de ejemplo y completa tus credenciales:
```bash
cp .env.example .env
```

3. Corre el servidor:
```bash
npm run dev
```

Variables de entorno mínimas (usa `.env` o las variables del servicio en Render):

- `DATABASE_URL` - URL de tu base de datos PostgreSQL
- `TOKEN_SECRET` - secreto para hashear los tokens (cámbialo en producción)
- `SHOW_TOKEN` - opcional, `true` para mostrar códigos en respuestas (no usar en producción)
- `PORT` - puerto opcional

## Deploy en Render

1. Crea una base de datos PostgreSQL en Render y copia el **Internal Database URL**
2. Crea un **Web Service** conectado a este repo
3. Build Command: `npm install`
4. Start Command: `npm start`
5. Variables de entorno mínimas en Render: `DATABASE_URL` = el URL copiado, `NODE_ENV=production`, `TOKEN_SECRET` = (valor seguro)

La tabla `tokens` se crea automáticamente al arrancar el servidor. Asegúrate de definir `TOKEN_SECRET` en el entorno de Render.

**Notas prácticas antes del deploy**

- Si tu repo contiene el servicio en un subfolder, en Render selecciona `Root Directory` apuntando a la carpeta que contiene el `package.json` correcto. En este repo hay dos `package.json`; si quieres desplegar la copia principal selecciona the repository root (`safepass-tokenizer`) o la subcarpeta `safepass-tokenizer` según dónde apuntes.
- Endpoint de salud: `GET /health` (útil para readiness/liveness probes).

**Qué agregar después (recomendado)**

- Migraciones o scripts de DB (actualmente la tabla se crea en arranque automáticamente).
- CI/CD (tests + lint) antes del deploy.
- Monitoreo / alertas y un secreto fuerte para `TOKEN_SECRET` en Render.
- Opcional: un `Procfile` o `.render.yaml` si quieres configuración reproducible desde repo.

