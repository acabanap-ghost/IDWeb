// Referencias a elementos de la interfaz
const botonesTab = document.querySelectorAll('.tab-btn');
const vistas = document.querySelectorAll('.vista');
const mensajeEstado = document.getElementById('mensaje-estado');
const formRegistro = document.getElementById('form-registro');
const formFiltros = document.getElementById('form-filtros');
const btnLimpiar = document.getElementById('btn-limpiar');
const cuerpoTabla = document.getElementById('cuerpo-tabla');

const modalEditar = document.getElementById('modal-editar');
const formEditar = document.getElementById('form-editar');
const btnCancelar = document.getElementById('btn-cancelar');

// Muestra notificaciones visuales temporales
function mostrarAlerta(texto, tipo = 'exito') {
  mensajeEstado.textContent = texto;
  mensajeEstado.className = `alerta ${tipo}`;
  setTimeout(() => {
    mensajeEstado.classList.add('oculto');
  }, 3500);
}

// Cambia entre pestañas sin recargar el navegador
function cambiarVista(nombreVista) {
  botonesTab.forEach((btn) => {
    btn.classList.toggle('activo', btn.dataset.vista === nombreVista);
  });
  vistas.forEach((vista) => {
    vista.classList.toggle('oculto', vista.id !== `vista-${nombreVista}`);
  });
}

botonesTab.forEach((btn) => {
  btn.addEventListener('click', () => cambiarVista(btn.dataset.vista));
});

// Construye dinámicamente las filas de la tabla en el DOM
function renderizarTabla(estudiantes) {
  cuerpoTabla.innerHTML = '';

  if (!estudiantes || estudiantes.length === 0) {
    cuerpoTabla.innerHTML = '<tr><td colspan="6">No se encontraron estudiantes.</td></tr>';
    return;
  }

  estudiantes.forEach((est) => {
    const fecha = est.creado_en ? new Date(est.creado_en).toLocaleString('es-PE') : '-';
    const fila = document.createElement('tr');
    fila.innerHTML = `
      <td>${est.id}</td>
      <td>${est.nombre}</td>
      <td>${est.carrera}</td>
      <td>${est.email}</td>
      <td>${fecha}</td>
      <td>
        <button type="button" class="btn btn-secundario btn-tabla" data-accion="editar" data-id="${est.id}">Editar</button>
        <button type="button" class="btn btn-peligro btn-tabla" data-accion="eliminar" data-id="${est.id}">Eliminar</button>
      </td>
    `;
    cuerpoTabla.appendChild(fila);
  });
}

// Refresca la tabla desde el servidor
async function refrescarTabla() {
  try {
    const lista = await apiObtenerEstudiantes();
    renderizarTabla(lista);
  } catch (error) {
    mostrarAlerta(error.message, 'error');
  }
}

// Evento de inserción (POST)
formRegistro.addEventListener('submit', async (e) => {
  e.preventDefault();
  const nuevoEstudiante = {
    nombre: document.getElementById('reg-nombre').value.trim(),
    email: document.getElementById('reg-email').value.trim(),
    carrera: document.getElementById('reg-carrera').value.trim()
  };

  try {
    await apiCrearEstudiante(nuevoEstudiante);
    formRegistro.reset();
    await refrescarTabla();
    cambiarVista('estudiantes');
    mostrarAlerta('Estudiante registrado correctamente.');
  } catch (error) {
    mostrarAlerta(error.message, 'error');
  }
});

// Evento de búsqueda por ID o filtrado
formFiltros.addEventListener('submit', async (e) => {
  e.preventDefault();
  const idTexto = document.getElementById('filtro-id').value.trim();
  const nombre = document.getElementById('filtro-nombre').value.trim().toLowerCase();
  const carrera = document.getElementById('filtro-carrera').value.trim().toLowerCase();

  try {
    if (idTexto !== '') {
      const estudiante = await apiObtenerEstudiantePorId(idTexto);
      renderizarTabla(estudiante ? [estudiante] : []);
      return;
    }

    const lista = await apiObtenerEstudiantes();
    const filtrados = lista.filter((est) => {
      const coincideNombre = nombre === '' || est.nombre.toLowerCase().includes(nombre);
      const coincideCarrera = carrera === '' || est.carrera.toLowerCase().includes(carrera);
      return coincideNombre && coincideCarrera;
    });
    renderizarTabla(filtrados);
  } catch (error) {
    mostrarAlerta(error.message, 'error');
  }
});

btnLimpiar.addEventListener('click', async () => {
  formFiltros.reset();
  await refrescarTabla();
});

// Delegación de eventos para botones Editar y Eliminar
cuerpoTabla.addEventListener('click', async (e) => {
  const boton = e.target.closest('button[data-accion]');
  if (!boton) return;

  const id = boton.dataset.id;
  const accion = boton.dataset.accion;

  if (accion === 'editar') {
    try {
      const estudiante = await apiObtenerEstudiantePorId(id);
      if (!estudiante) throw new Error('Estudiante no encontrado');

      document.getElementById('edit-id').value = estudiante.id;
      document.getElementById('edit-nombre').value = estudiante.nombre;
      document.getElementById('edit-email').value = estudiante.email;
      document.getElementById('edit-carrera').value = estudiante.carrera;
      modalEditar.classList.remove('oculto');
    } catch (error) {
      mostrarAlerta(error.message, 'error');
    }
  }

  if (accion === 'eliminar') {
    try {
      await apiEliminarEstudiante(id);
      await refrescarTabla();
      mostrarAlerta('Estudiante eliminado correctamente.');
    } catch (error) {
      mostrarAlerta(error.message, 'error');
    }
  }
});

btnCancelar.addEventListener('click', () => {
  modalEditar.classList.add('oculto');
});

// Evento de actualización (PUT)
formEditar.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('edit-id').value;
  const datosActualizados = {
    nombre: document.getElementById('edit-nombre').value.trim(),
    email: document.getElementById('edit-email').value.trim(),
    carrera: document.getElementById('edit-carrera').value.trim()
  };

  try {
    await apiActualizarEstudiante(id, datosActualizados);
    modalEditar.classList.add('oculto');
    await refrescarTabla();
    mostrarAlerta('Estudiante actualizado correctamente.');
  } catch (error) {
    mostrarAlerta(error.message, 'error');
  }
});

document.addEventListener('DOMContentLoaded', refrescarTabla);