// Dirección de la API
const API_URL = "http://localhost:3000/api";
// Función principal para realizar solicitudes
async function apiRequest(endpoint, options = {}) {

    try {
        const respuesta = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers: {
                "Content-Type": "application/json",
                ...options.headers
            }
        });

        // Comprobar si la respuesta fue correcta
        if (!respuesta.ok) {
            const error = await respuesta.text();
            throw new Error(error || "Error al comunicarse con el servidor");
        }
        // Comprobar si la respuesta no tiene contenido
        if (respuesta.status === 204) {
            return null;
        }
        return await respuesta.json();
    } catch (error) {
        console.error("Error en la solicitud:", error);
        throw error;

    }
}

// Obtener información
async function apiGet(endpoint) {
    return await apiRequest(endpoint, {
        method: "GET"
    });

}

// Enviar información
async function apiPost(endpoint, datos) {
    return await apiRequest(endpoint, {
        method: "POST",
        body: JSON.stringify(datos)
    });

}

// Actualizar información
async function apiPut(endpoint, datos) {
    return await apiRequest(endpoint, {
        method: "PUT",
        body: JSON.stringify(datos)
    });

}

// Eliminar información
async function apiDelete(endpoint) {
    return await apiRequest(endpoint, {
        method: "DELETE"
    });
}