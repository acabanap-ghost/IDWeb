// Valida que los campos obligatorios estén presentes y limpia espacios
const validarDatosEstudiante = (req, res, next) => {
  const { nombre, email, carrera } = req.body;

  if (!nombre || !email || !carrera || !nombre.trim() || !email.trim() || !carrera.trim()) {
    return res.status(400).json({
      error: 'Los campos nombre, email y carrera son obligatorios'
    });
  }

  req.body.nombre = nombre.trim();
  req.body.email = email.trim();
  req.body.carrera = carrera.trim();
  next();
};

module.exports = { validarDatosEstudiante };