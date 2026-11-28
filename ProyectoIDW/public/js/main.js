import { cargarProductos, refrescarVistaProductos } from "./productos.js";
import { inicializarFiltros } from "./filtros.js";
import { inicializarCarrito } from "./carrito.js";
import { verificarSesion } from "./auth.js";

document.addEventListener("DOMContentLoaded", async () => {
    console.log("Tienda deportiva iniciada correctamente");

    // 1. Verificar la sesión del usuario (para mostrar su nombre o el botón de admin)
    await verificarSesion();

    // 2. Cargar los productos desde el backend (o los de prueba si falla)
    await cargarProductos();

    // 3. Inicializar los filtros.
    // Le pasamos "refrescarVistaProductos" para que, cada vez que el usuario
    // busque o cambie una categoría, la pantalla se actualice.
    inicializarFiltros(() => {
        refrescarVistaProductos();
    });

    // 4. Inicializar el carrito (el panel lateral).
    // Le pasamos una función por si el usuario intenta comprar sin iniciar sesión.
    inicializarCarrito(() => {
        // Aquí deberías abrir el modal de login de André.
        // Por ahora, solo mostramos una alerta:
        alert("Debes iniciar sesión para finalizar la compra.");
        
        // Si André tiene un modal con id="modalLogin", puedes usar:
        // document.getElementById("modalLogin").classList.remove("hidden");
    });
});