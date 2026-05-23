const express = require('express');
const { pool, connectWithRetry } = require('./db');
const tokenRoutes = require('./tokenRoutes');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/tokens', tokenRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, async () => {
  await connectWithRetry();
  await pool.query(`
    CREATE TABLE IF NOT EXISTS tokens (
      id SERIAL PRIMARY KEY,
      usuario_id VARCHAR(100) NOT NULL,
      codigo_hash VARCHAR(128) NOT NULL,
      fecha_expiracion TIMESTAMP NOT NULL,
      usado BOOLEAN DEFAULT FALSE,
      creado_en TIMESTAMP DEFAULT NOW()
    )
  `);
  console.log(`Servidor corriendo en puerto ${PORT}`);
});
