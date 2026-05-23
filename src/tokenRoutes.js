const express = require('express');
const router = express.Router();
const pool = require('./db');
const crypto = require('crypto');
const rateLimit = require('express-rate-limit');
const Joi = require('joi');

const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 10, // max 10 requests por IP por minuto
  standardHeaders: true,
  legacyHeaders: false
});

const hashToken = (token) => {
  const secret = process.env.TOKEN_SECRET || 'dev_secret_change_me';
  return crypto.createHmac('sha256', secret).update(String(token)).digest('hex');
};

// POST /api/tokens/generar
router.post('/generar', limiter, async (req, res) => {
  const schema = Joi.object({ usuario_id: Joi.string().min(1).max(100).required() });
  const { error, value } = schema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });

  try {
    const { usuario_id } = value;
    const codigo_token = String(Math.floor(100000 + Math.random() * 900000)).padStart(6, '0');
    const codigo_hash = hashToken(codigo_token);
    const fecha_expiracion = new Date(Date.now() + 2 * 60 * 1000);

    await pool.query(
      'INSERT INTO tokens (usuario_id, codigo_hash, fecha_expiracion) VALUES ($1, $2, $3)',
      [usuario_id, codigo_hash, fecha_expiracion]
    );

    // Sólo mostrar el token en desarrollo o si la variable SHOW_TOKEN está activa
    const showToken = process.env.SHOW_TOKEN === 'true' || process.env.NODE_ENV !== 'production';
    const response = { mensaje: 'Token generado', expira_en: fecha_expiracion };
    if (showToken) response.codigo_token = codigo_token;

    res.json(response);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// POST /api/tokens/validar
router.post('/validar', limiter, async (req, res) => {
  const schema = Joi.object({
    usuario_id: Joi.string().min(1).max(100).required(),
    codigo_token: Joi.string().pattern(/^[0-9]{6}$/).required()
  });
  const { error, value } = schema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });

  try {
    const { usuario_id, codigo_token } = value;
    const { rows } = await pool.query(
      `SELECT * FROM tokens
       WHERE usuario_id = $1
       ORDER BY creado_en DESC LIMIT 1`,
      [usuario_id]
    );

    if (rows.length === 0)
      return res.status(404).json({ valido: false, motivo: 'Token no encontrado' });

    const token = rows[0];
    if (token.usado)
      return res.status(400).json({ valido: false, motivo: 'Token ya usado' });
    if (new Date() > new Date(token.fecha_expiracion))
      return res.status(400).json({ valido: false, motivo: 'Token expirado' });

    const providedHash = hashToken(codigo_token);
    if (providedHash !== token.codigo_hash)
      return res.status(400).json({ valido: false, motivo: 'Token inválido' });

    await pool.query('UPDATE tokens SET usado = TRUE WHERE id = $1', [token.id]);
    res.json({ valido: true, mensaje: 'Token válido y marcado como usado' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

module.exports = router;
