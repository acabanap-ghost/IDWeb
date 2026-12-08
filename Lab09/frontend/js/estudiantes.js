// Elementos de la página
const formularioEstudiante = document.getElementById("formEstudiante");
const listaEstudiantes = document.getElementById("listaEstudiantes");

// Obtener y mostrar los estudiantes
async function cargarEstudiantes() {

    if (!listaEstudiantes) return;

    try {

        const respuesta = await apiGet("/estudiantes");

        const estudiantes = Array.isArray(respuesta)
            ? respuesta
            : respuesta.estudiantes || [];

        listaEstudiantes.innerHTML = "";

        if (estudiantes.length === 0) {
            listaEstudiantes.textContent = "No hay estudiantes registrados.";
            return;
        }

        estudiantes.forEach(function(estudiante) {

            const elemento = document.createElement("div");
            elemento.className = "card mb-3";

            const contenido = document.createElement("div");
            contenido.className = "card-body";

            const nombre = document.createElement("h5");
            nombre.textContent = estudiante.nombre;

            const correo = document.createElement("p");
            correo.textContent = "Correo: " + estudiante.correo;

            const botonEditar = document.createElement("button");
            botonEditar.textContent = "Editar";
            botonEditar.className = "btn btn-primary me-2";

            botonEditar.addEventListener("click", function() {
                editarEstudiante(estudiante);
            });

            const botonEliminar = document.createElement("button");
            botonEliminar.textContent = "Eliminar";
            botonEliminar.className = "btn btn-secondary";

            botonEliminar.addEventListener("click", function() {
                eliminarEstudiante(estudiante.id);
            });

            contenido.appendChild(nombre);
            contenido.appendChild(correo);
            contenido.appendChild(botonEditar);
            contenido.appendChild(botonEliminar);

            elemento.appendChild(contenido);
            listaEstudiantes.appendChild(elemento);

        });

    } catch (error) {

        console.error("Error al cargar los estudiantes:", error);
        listaEstudiantes.textContent = "No se pudieron cargar los estudiantes.";

    }

}


// Registrar un estudiante
if (formularioEstudiante) {

    formularioEstudiante.addEventListener("submit", async function(event) {

        event.preventDefault();

        const nombre = document.getElementById("nombreEstudiante").value.trim();
        const correo = document.getElementById("correoEstudiante").value.trim();

        if (!nombre || !correo) {
            alert("Completa todos los campos.");
            return;
        }

        const datosEstudiante = {
            nombre: nombre,
            correo: correo
        };

        try {

            await apiPost("/estudiantes", datosEstudiante);

            alert("Estudiante registrado correctamente.");

            formularioEstudiante.reset();

            cargarEstudiantes();

        } catch (error) {

            alert("No se pudo registrar el estudiante.");
            console.error(error);

        }

    });

}


// Modificar un estudiante
async function editarEstudiante(estudiante) {

    const nuevoNombre = prompt(
        "Nuevo nombre del estudiante:",
        estudiante.nombre
    );

    if (nuevoNombre === null) return;

    const nuevoCorreo = prompt(
        "Nuevo correo electrónico:",
        estudiante.correo
    );

    if (nuevoCorreo === null) return;

    if (!nuevoNombre.trim() || !nuevoCorreo.trim()) {
        alert("Ingresa datos válidos.");
        return;
    }

    const datosActualizados = {
        nombre: nuevoNombre.trim(),
        correo: nuevoCorreo.trim()
    };

    try {

        await apiPut("/estudiantes/" + estudiante.id, datosActualizados);

        alert("Estudiante actualizado correctamente.");

        cargarEstudiantes();

    } catch (error) {

        alert("No se pudo modificar el estudiante.");
        console.error(error);

    }

}


// Eliminar un estudiante
async function eliminarEstudiante(id) {

    const confirmar = confirm("¿Estás seguro de eliminar este estudiante?");

    if (!confirmar) return;

    try {

        await apiDelete("/estudiantes/" + id);

        alert("Estudiante eliminado correctamente.");

        cargarEstudiantes();

    } catch (error) {

        alert("No se pudo eliminar el estudiante.");
        console.error(error);

    }

}


// Cargar los estudiantes al abrir la página
if (listaEstudiantes) {
    cargarEstudiantes();
}