import { cargarProductos } from "./productos.js";
import { inicializarFiltros } from "./filtros.js";
import { actualizarInterfazCarrito } from "./carrito.js";
document.addEventListener("DOMContentLoaded", () => {
    console.log("Tienda deportiva iniciada correctamente");
    // Cargar catálogo
    cargarProductos();
    // Iniciar buscador y filtros
    inicializarFiltros();
    // Actualizar el contador del carrito si el usuario ya tenía cosas guardadas
    actualizarInterfazCarrito();
});