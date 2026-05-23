const express = require('express');
const { pool, connectWithRetry } = require('./db');
const tokenRoutes = require('./tokenRoutes');
require('dotenv').config();

const app = express();
app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/tokens', tokenRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, async () => {
  await connectWithRetry();
  await pool.query(`
    CREATE TABLE IF NOT EXISTS tokens (
      id SERIAL PRIMARY KEY,
      usuario_id VARCHAR(100) NOT NULL,
      codigo_token VARCHAR(6) NOT NULL,
      fecha_expiracion TIMESTAMP NOT NULL,
      usado BOOLEAN DEFAULT FALSE,
      creado_en TIMESTAMP DEFAULT NOW()
    )
  `);
  console.log(`Servidor corriendo en puerto ${PORT}`);
});
