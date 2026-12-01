const db = require('../config/db');

// Obtener todos los estudiantes ordenados por ID
const obtenerTodos = async () => {
  const query = 'SELECT id, nombre, email, carrera, creado_en FROM estudiantes ORDER BY id ASC';
  const result = await db.query(query);
  return result.rows;
};

// Buscar un estudiante por su clave primaria
const obtenerPorId = async (id) => {
  const query = 'SELECT id, nombre, email, carrera, creado_en FROM estudiantes WHERE id = $1';
  const result = await db.query(query, [id]);
  return result.rows[0] || null;
};

// Insertar un nuevo registro y devolver la fila creada
const crear = async ({ nombre, email, carrera }) => {
  const query = `
    INSERT INTO estudiantes (nombre, email, carrera)
    VALUES ($1, $2, $3)
    RETURNING id, nombre, email, carrera, creado_en
  `;
  const result = await db.query(query, [nombre, email, carrera]);
  return result.rows[0];
};

// Actualizar un estudiante existente por ID
const actualizar = async (id, { nombre, email, carrera }) => {
  const query = `
    UPDATE estudiantes
    SET nombre = $1, email = $2, carrera = $3
    WHERE id = $4
    RETURNING id, nombre, email, carrera, creado_en
  `;
  const result = await db.query(query, [nombre, email, carrera, id]);
  return result.rows[0] || null;
};

// Eliminar un estudiante por ID
const eliminar = async (id) => {
  const query = 'DELETE FROM estudiantes WHERE id = $1 RETURNING id';
  const result = await db.query(query, [id]);
  return result.rows[0] || null;
};

module.exports = {
  obtenerTodos,
  obtenerPorId,
  crear,
  actualizar,
  eliminar
};