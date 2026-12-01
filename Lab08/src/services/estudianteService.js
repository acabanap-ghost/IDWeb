const estudianteRepository = require('../repositories/estudianteRepository');

const listarEstudiantes = async () => {
  return await estudianteRepository.obtenerTodos();
};

const buscarEstudiantePorId = async (id) => {
  const estudiante = await estudianteRepository.obtenerPorId(id);
  if (!estudiante) {
    const error = new Error('Estudiante no encontrado');
    error.statusCode = 404;
    throw error;
  }
  return estudiante;
};

const registrarEstudiante = async (datos) => {
  try {
    return await estudianteRepository.crear(datos);
  } catch (err) {
    // Código 23505 en PostgreSQL indica violación de restricción UNIQUE
    if (err.code === '23505') {
      const error = new Error('Ya existe un estudiante registrado con ese correo');
      error.statusCode = 409;
      throw error;
    }
    throw err;
  }
};

const modificarEstudiante = async (id, datos) => {
  try {
    const actualizado = await estudianteRepository.actualizar(id, datos);
    if (!actualizado) {
      const error = new Error('Estudiante no encontrado');
      error.statusCode = 404;
      throw error;
    }
    return actualizado;
  } catch (err) {
    if (err.code === '23505') {
      const error = new Error('Otro estudiante ya usa ese correo electrónico');
      error.statusCode = 409;
      throw error;
    }
    throw err;
  }
};

const borrarEstudiante = async (id) => {
  const eliminado = await estudianteRepository.eliminar(id);
  if (!eliminado) {
    const error = new Error('Estudiante no encontrado');
    error.statusCode = 404;
    throw error;
  }
  return eliminado;
};

module.exports = {
  listarEstudiantes,
  buscarEstudiantePorId,
  registrarEstudiante,
  modificarEstudiante,
  borrarEstudiante
};