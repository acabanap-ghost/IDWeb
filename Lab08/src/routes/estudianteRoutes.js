const express = require('express');
const router = express.Router();
const estudianteController = require('../controllers/estudianteController');
const { validarDatosEstudiante } = require('../middlewares/validarEstudiante');

router.get('/', estudianteController.getEstudiantes);
router.get('/:id', estudianteController.getEstudianteById);
router.post('/', validarDatosEstudiante, estudianteController.createEstudiante);
router.put('/:id', validarDatosEstudiante, estudianteController.updateEstudiante);
router.delete('/:id', estudianteController.deleteEstudiante);

module.exports = router;