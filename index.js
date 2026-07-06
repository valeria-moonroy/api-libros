const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

const db = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

app.get('/', (req, res) => {
  res.json({
    message: 'API de libros funcionando',
  });
});

app.get('/api/libros', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM libros ORDER BY id');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({
      message: 'Error al consultar libros',
      error: error.message,
    });
  }
});

app.get('/api/libros/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      'SELECT * FROM libros WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: 'Libro no encontrado',
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({
      message: 'Error al consultar libro',
      error: error.message,
    });
  }
});

app.post('/api/libros', async (req, res) => {
  try {
    const { titulo, autor_id, isbn, cantidad } = req.body;

    if (!titulo || titulo.trim() === '') {
      return res.status(400).json({
        message: 'El título es obligatorio',
      });
    }

    if (!autor_id) {
      return res.status(400).json({
        message: 'El autor es obligatorio',
      });
    }

    if (!cantidad || cantidad <= 0) {
      return res.status(400).json({
        message: 'La cantidad debe ser mayor que cero',
      });
    }

    const result = await db.query(
      `INSERT INTO libros (titulo, autor_id, isbn, cantidad)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [titulo, autor_id, isbn, cantidad]
    );

    res.status(201).json({
      message: 'Libro registrado correctamente',
      libro: result.rows[0],
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error al registrar libro',
      error: error.message,
    });
  }
});

const port = process.env.PORT || 3003;

app.listen(port, () => {
  console.log(`API de libros ejecutándose en puerto ${port}`);
});
