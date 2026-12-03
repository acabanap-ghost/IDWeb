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

        let resultado = null;
        try {
            resultado = await respuesta.json();
        } catch {
            // La respuesta no era JSON (por ejemplo, un error del servidor)
        }

        if (!respuesta.ok) {
            throw new Error(resultado?.message || `Error ${respuesta.status} en la solicitud`);
        }
        return resultado ?? {};
    } catch (error) {
        console.error("Error en la API:", error);
        if (error instanceof TypeError) {
            throw new Error("No se pudo conectar con el servidor");
        }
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
        method: "POST",
        body: JSON.stringify(datos)
    });
}

export async function registrarUsuario(datos) {
    return await solicitarAPI("/auth/register", {
        method: "POST",
        body: JSON.stringify(datos)
    });
}

export async function obtenerSesionActual() {
    return await solicitarAPI("/auth/me");
}

export async function cerrarSesion() {
    return await solicitarAPI("/auth/logout", {
        method: "POST"
    });
}
