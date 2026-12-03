const estudianteService = require('../services/estudianteService');

const getEstudiantes = async (req, res) => {
  try {
    const estudiantes = await estudianteService.listarEstudiantes();
    res.status(200).json(estudiantes);
  } catch (err) {
    const status = err.statusCode || 500;
    if (status === 500) {
      console.error('Error interno:', err);
      return res.status(500).json({ error: 'Error interno al procesar la solicitud' });
    }
    res.status(status).json({ error: err.message });
  }
};

const getEstudianteById = async (req, res) => {
  try {
    const estudiante = await estudianteService.buscarEstudiantePorId(req.params.id);
    res.status(200).json(estudiante);
  } catch (err) {
    const status = err.statusCode || 500;
    if (status === 500) {
      console.error('Error interno:', err);
      return res.status(500).json({ error: 'Error interno al procesar la solicitud' });
    }
    res.status(status).json({ error: err.message });
  }
};

const createEstudiante = async (req, res) => {
  try {
    const nuevo = await estudianteService.registrarEstudiante(req.body);
    res.status(201).json(nuevo);
  } catch (err) {
    const status = err.statusCode || 500;
    if (status === 500) {
      console.error('Error interno:', err);
      return res.status(500).json({ error: 'Error interno al procesar la solicitud' });
    }
    res.status(status).json({ error: err.message });
  }
};

const updateEstudiante = async (req, res) => {
  try {
    const actualizado = await estudianteService.modificarEstudiante(req.params.id, req.body);
    res.status(200).json(actualizado);
  } catch (err) {
    const status = err.statusCode || 500;
    if (status === 500) {
      console.error('Error interno:', err);
      return res.status(500).json({ error: 'Error interno al procesar la solicitud' });
    }
    res.status(status).json({ error: err.message });
  }
};

const deleteEstudiante = async (req, res) => {
  try {
    await estudianteService.borrarEstudiante(req.params.id);
    res.status(200).json({ message: 'Estudiante eliminado correctamente' });
  } catch (err) {
    const status = err.statusCode || 500;
    if (status === 500) {
      console.error('Error interno:', err);
      return res.status(500).json({ error: 'Error interno al procesar la solicitud' });
    }
    res.status(status).json({ error: err.message });
  }
};

module.exports = {
  getEstudiantes,
  getEstudianteById,
  createEstudiante,
  updateEstudiante,
  deleteEstudiante
};