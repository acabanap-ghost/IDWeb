// Elementos de la página
const formularioCurso = document.getElementById("formCurso");
const listaCursos = document.getElementById("listaCursos");

// Obtener y mostrar los cursos
async function cargarCursos() {

    if (!listaCursos) return;

    try {

        const respuesta = await apiGet("/cursos");

        const cursos = Array.isArray(respuesta)
            ? respuesta
            : respuesta.cursos || [];

        listaCursos.innerHTML = "";

        if (cursos.length === 0) {
            listaCursos.textContent = "No hay cursos registrados.";
            return;
        }

        cursos.forEach(function(curso) {

            const elemento = document.createElement("div");
            elemento.className = "card mb-3";

            const contenido = document.createElement("div");
            contenido.className = "card-body";

            const titulo = document.createElement("h5");
            titulo.textContent = curso.nombre;

            const descripcion = document.createElement("p");
            descripcion.textContent = curso.descripcion || "Sin descripción";

            const creditos = document.createElement("p");
            creditos.textContent = "Créditos: " + curso.creditos;

            const botonEditar = document.createElement("button");
            botonEditar.textContent = "Editar";
            botonEditar.className = "btn btn-primary me-2";

            botonEditar.addEventListener("click", function() {
                editarCurso(curso);
            });

            const botonEliminar = document.createElement("button");
            botonEliminar.textContent = "Eliminar";
            botonEliminar.className = "btn btn-secondary";

            botonEliminar.addEventListener("click", function() {
                eliminarCurso(curso.id);
            });

            contenido.appendChild(titulo);
            contenido.appendChild(descripcion);
            contenido.appendChild(creditos);
            contenido.appendChild(botonEditar);
            contenido.appendChild(botonEliminar);

            elemento.appendChild(contenido);
            listaCursos.appendChild(elemento);

        });

    } catch (error) {

        console.error("Error al cargar los cursos:", error);
        listaCursos.textContent = "No se pudieron cargar los cursos.";

    }
}


// Registrar un curso
if (formularioCurso) {

    formularioCurso.addEventListener("submit", async function(event) {

        event.preventDefault();

        const nombre = document.getElementById("nombreCurso").value.trim();
        const descripcion = document.getElementById("descripcionCurso").value.trim();
        const creditos = Number(document.getElementById("creditosCurso").value);

        if (!nombre || !descripcion || !creditos) {
            alert("Completa todos los campos.");
            return;
        }

        const datosCurso = {
            nombre: nombre,
            descripcion: descripcion,
            creditos: creditos
        };

        try {

            await apiPost("/cursos", datosCurso);

            alert("Curso registrado correctamente.");

            formularioCurso.reset();

            cargarCursos();

        } catch (error) {

            alert("No se pudo registrar el curso.");
            console.error(error);

        }

    });

}


// Modificar un curso
async function editarCurso(curso) {

    const nuevoNombre = prompt("Nuevo nombre del curso:", curso.nombre);

    if (nuevoNombre === null) return;

    const nuevaDescripcion = prompt(
        "Nueva descripción:",
        curso.descripcion || ""
    );

    if (nuevaDescripcion === null) return;

    const nuevosCreditos = prompt(
        "Cantidad de créditos:",
        curso.creditos
    );

    if (nuevosCreditos === null) return;

    if (!nuevoNombre.trim() || !nuevaDescripcion.trim() ||
        !Number.isInteger(Number(nuevosCreditos)) ||
        Number(nuevosCreditos) <= 0) {

        alert("Ingresa datos válidos.");
        return;
    }

    const datosActualizados = {
        nombre: nuevoNombre.trim(),
        descripcion: nuevaDescripcion.trim(),
        creditos: Number(nuevosCreditos)
    };

    try {

        await apiPut("/cursos/" + curso.id, datosActualizados);

        alert("Curso actualizado correctamente.");

        cargarCursos();

    } catch (error) {

        alert("No se pudo modificar el curso.");
        console.error(error);

    }

}


// Eliminar un curso
async function eliminarCurso(id) {

    const confirmar = confirm("¿Estás seguro de eliminar este curso?");

    if (!confirmar) return;

    try {

        await apiDelete("/cursos/" + id);

        alert("Curso eliminado correctamente.");

        cargarCursos();

    } catch (error) {

        alert("No se pudo eliminar el curso.");
        console.error(error);

    }

}


// Cargar los cursos al abrir la página
if (listaCursos) {
    cargarCursos();
}