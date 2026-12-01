const express = require('express');
const path = require('path');
const cors = require('cors');
require('dotenv').config();

const estudianteRoutes = require('./routes/estudianteRoutes.js');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares globales
app.use(cors());
app.use(express.json());

// Sirve el frontend estático desde la carpeta public
app.use(express.static(path.join(__dirname, '..', 'public')));

// Endpoints de la API REST
app.use('/api/estudiantes', estudianteRoutes);

app.listen(PORT, () => {
  console.log(`Servidor ejecutandose en http://localhost:${PORT}`);
});