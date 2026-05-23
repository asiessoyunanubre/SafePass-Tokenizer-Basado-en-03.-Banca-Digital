# SafePass Tokenizer

Microservicio generador y validador de códigos OTP de 6 dígitos, similar a los tokens dinámicos usados en apps bancarias.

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
**Respuesta:**
```json
{ "mensaje": "Token generado", "codigo_token": "482910", "expira_en": "..." }
```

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

## Deploy en Render

1. Crea una base de datos PostgreSQL en Render y copia el **Internal Database URL**
2. Crea un **Web Service** conectado a este repo
3. Build Command: `npm install`
4. Start Command: `npm start`
5. Variable de entorno: `DATABASE_URL` = el URL copiado, `NODE_ENV=production`

La tabla `tokens` se crea automáticamente al arrancar el servidor.

**Notas para Render**

- Asegúrate de seleccionar el `Root Directory` correcto en Render si tu repo tiene múltiples `package.json`.
- Añadir `TOKEN_SECRET` en las Environment Variables del servicio.
- Considera añadir migraciones y un pipeline CI antes de desplegar en producción.

