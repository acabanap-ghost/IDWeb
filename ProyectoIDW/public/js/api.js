// CONFIGURACIÓN DE LA API
const API_URL = "/api";

// Función general para realizar solicitudes
async function solicitarAPI(ruta, opciones = {}) {
    try {
        const respuesta = await fetch(`${API_URL}${ruta}`, {
            ...opciones,
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                ...opciones.headers
            }
        });
<<<<<<< HEAD
        // Intentar leer la respuesta como JSON, si falla usar texto
        let resultado;
        const contentType = respuesta.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
            resultado = await respuesta.json();
        } else {
            // Si el servidor devuelve HTML (ej. error 500 de Express)
            const texto = await respuesta.text();
            resultado = { message: texto || `Error ${respuesta.status}` };
        }
        // Comprobar si ocurrió un error HTTP
        if (!respuesta.ok) {
            throw new Error(
                resultado.message ||
                resultado.error ||
                `Error ${respuesta.status}: ${respuesta.statusText}`
            );
=======

        let resultado = null;
        try {
            resultado = await respuesta.json();
        } catch {
            // La respuesta no era JSON (por ejemplo, un error del servidor)
>>>>>>> a9fc22defb68e4d66e9e428c42c402a72cf66f91
        }

        if (!respuesta.ok) {
            throw new Error(resultado?.message || `Error ${respuesta.status} en la solicitud`);
        }
        return resultado ?? {};
    } catch (error) {
<<<<<<< HEAD
        console.error(`Error en la API (${ruta}):`, error);
=======
        console.error("Error en la API:", error);
        if (error instanceof TypeError) {
            throw new Error("No se pudo conectar con el servidor");
        }
>>>>>>> a9fc22defb68e4d66e9e428c42c402a72cf66f91
        throw error;
    }
}

// FUNCIONES DEL CATÁLOGO
export async function obtenerProductos(filtros = {}) {
    const params = new URLSearchParams();
    if (filtros.categoria) params.append("categoria", filtros.categoria);
    if (filtros.estado) params.append("estado", filtros.estado);
    
    const query = params.toString() ? `?${params.toString()}` : "";
    return await solicitarAPI(`/catalogo${query}`);
}
export async function obtenerProducto(id) {
    return await solicitarAPI(`/catalogo/${id}`);
}

export async function crearProducto(datos) {
    return await solicitarAPI("/catalogo", {
        method: "POST",
        body: JSON.stringify(datos)
    });
}

export async function actualizarProducto(id, datos) {
    return await solicitarAPI(`/catalogo/${id}`, {
        method: "PUT",
        body: JSON.stringify(datos)
    });
}

export async function eliminarProducto(id) {
    return await solicitarAPI(`/catalogo/${id}`, {
        method: "DELETE"
    });
}

// FUNCIONES DE AUTENTICACIÓN
export async function iniciarSesion(datos) {
    return await solicitarAPI("/auth/login", {
<<<<<<< HEAD
=======
        method: "POST",
        body: JSON.stringify(datos)
    });
}

export async function registrarUsuario(datos) {
    return await solicitarAPI("/auth/register", {
>>>>>>> a9fc22defb68e4d66e9e428c42c402a72cf66f91
        method: "POST",
        body: JSON.stringify(datos)
    });
}
export async function obtenerSesionActual() {
    return await solicitarAPI("/auth/me");
}
<<<<<<< HEAD
export async function registrarUsuario(datos) {
    return await solicitarAPI("/auth/registro", {
        method: "POST",
        body: JSON.stringify(datos)
    });
}
=======

>>>>>>> a9fc22defb68e4d66e9e428c42c402a72cf66f91
export async function cerrarSesion() {
    return await solicitarAPI("/auth/logout", {
        method: "POST"
    });
}
