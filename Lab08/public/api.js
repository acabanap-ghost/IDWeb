const API_URL = '/api/estudiantes';

// GET /api/estudiantes - Obtiene todos los registros
async function apiObtenerEstudiantes() {
  const respuesta = await fetch(API_URL);
  if (!respuesta.ok) throw new Error('Error al obtener el listado de estudiantes');
  return await respuesta.json();
}

// GET /api/estudiantes/:id - Obtiene un estudiante específico
async function apiObtenerEstudiantePorId(id) {
  const respuesta = await fetch(`${API_URL}/${id}`);
  if (respuesta.status === 404) return null;
  if (!respuesta.ok) throw new Error('Error al buscar el estudiante');
  return await respuesta.json();
}

// POST /api/estudiantes - Registra un nuevo estudiante
async function apiCrearEstudiante(datos) {
  const respuesta = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos)
  });
  const resultado = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(resultado.error || resultado.message || 'No se pudo registrar el estudiante');
  }
  return resultado;
}

// PUT /api/estudiantes/:id - Actualiza un estudiante existente
async function apiActualizarEstudiante(id, datos) {
  const respuesta = await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos)
  });
  const resultado = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(resultado.error || resultado.message || 'No se pudo actualizar el estudiante');
  }
  return resultado;
}

// DELETE /api/estudiantes/:id - Elimina un estudiante por ID
async function apiEliminarEstudiante(id) {
  const respuesta = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE'
  });
  const resultado = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(resultado.error || resultado.message || 'No se pudo eliminar el estudiante');
  }
  return resultado;
}