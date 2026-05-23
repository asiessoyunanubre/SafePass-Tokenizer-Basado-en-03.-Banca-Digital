const express = require('express');
const router = express.Router();
const pool = require('./db');

// POST /api/tokens/generar
router.post('/generar', async (req, res) => {
  try {
    const { usuario_id } = req.body;
    if (!usuario_id) return res.status(400).json({ error: 'usuario_id requerido' });

    const codigo_token = String(Math.floor(100000 + Math.random() * 900000));
    const fecha_expiracion = new Date(Date.now() + 2 * 60 * 1000);

    await pool.query(
      'INSERT INTO tokens (usuario_id, codigo_token, fecha_expiracion) VALUES ($1, $2, $3)',
      [usuario_id, codigo_token, fecha_expiracion]
    );

    res.json({ mensaje: 'Token generado', codigo_token, expira_en: fecha_expiracion });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// POST /api/tokens/validar
router.post('/validar', async (req, res) => {
  try {
    const { usuario_id, codigo_token } = req.body;
    if (!usuario_id || !codigo_token)
      return res.status(400).json({ error: 'usuario_id y codigo_token requeridos' });

    const { rows } = await pool.query(
      `SELECT * FROM tokens
       WHERE usuario_id = $1 AND codigo_token = $2
       ORDER BY creado_en DESC LIMIT 1`,
      [usuario_id, codigo_token]
    );

    if (rows.length === 0)
      return res.status(404).json({ valido: false, motivo: 'Token no encontrado' });

    const token = rows[0];
    if (token.usado)
      return res.status(400).json({ valido: false, motivo: 'Token ya usado' });
    if (new Date() > new Date(token.fecha_expiracion))
      return res.status(400).json({ valido: false, motivo: 'Token expirado' });

    await pool.query('UPDATE tokens SET usado = TRUE WHERE id = $1', [token.id]);
    res.json({ valido: true, mensaje: 'Token válido y marcado como usado' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

module.exports = router;
