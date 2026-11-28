const API_URL = "/api";

async function solicitarAPI(ruta, opciones = {}) {
    const respuesta = await fetch(`${API_URL}${ruta}`, {
        ...opciones,
        credentials: "include",
        headers: {
            ...(opciones.body
                ? { "Content-Type": "application/json" }
                : {}),
            ...opciones.headers
        }
    });

    const texto = await respuesta.text();

    let resultado;

    try {
        resultado = texto ? JSON.parse(texto) : {};
    } catch {
        throw new Error("El servidor devolvió una respuesta inválida.");
    }

    if (!respuesta.ok || resultado.success === false) {
        throw new Error(
            resultado.message || `Error HTTP: ${respuesta.status}`
        );
    }

    return resultado;
}

// CATÁLOGO
export async function obtenerProductos() {
    return solicitarAPI("/catalogo");
}

export async function obtenerProducto(id) {
    return solicitarAPI(`/catalogo/${id}`);
}

// AUTENTICACIÓN
export async function registrarUsuario(datos) {
    return solicitarAPI("/auth/register", {
        method: "POST",
        body: JSON.stringify(datos)
    });
}

export async function iniciarSesion(datos) {
    return solicitarAPI("/auth/login", {
        method: "POST",
        body: JSON.stringify(datos)
    });
}

export async function cerrarSesion() {
    return solicitarAPI("/auth/logout", {
        method: "POST"
    });
}

export async function obtenerSesion() {
    return solicitarAPI("/auth/me");
}