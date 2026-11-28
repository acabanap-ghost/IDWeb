import { Router } from 'express';
import catalogoControllers from '../controllers/catalogoControllers.js';
import { validateBody, validateIdParam } from '../middleware/validationData.js';
import { validateSession, roleValidation } from '../middleware/authValidation.js';

const router = Router();

// Rutas de consulta públicas (sin exigir sesión)
router.get('/', catalogoControllers.obtenerCatalogo);
router.get('/:id', validateIdParam, catalogoControllers.obtenerElementoPorId);

// Rutas de administración con sesión activa y rol admin
router.post('/', validateSession, roleValidation, validateBody, catalogoControllers.crearElemento);
router.put('/:id', validateSession, roleValidation, validateIdParam, validateBody, catalogoControllers.actualizarElemento);
router.delete('/:id', validateSession, roleValidation, validateIdParam, catalogoControllers.eliminarElemento);

export default router;