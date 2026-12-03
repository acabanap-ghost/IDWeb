import { verificarSesion } from "./auth.js";
import { inicializarFormularios, abrirModalProducto } from "./formularios.js";
import {
    cargarProductos,
    refrescarVistaProductos,
    registrarCallbackEditar
} from "./productos.js";
import { inicializarFiltros } from "./filtros.js";
import { inicializarCarrito } from "./carrito.js";
document.addEventListener("DOMContentLoaded", async () => {
    console.log("Tienda deportiva iniciada correctamente");
    // 1. Siempre verificar sesión (afecta a todas las páginas)
    await verificarSesion();
    // 2. Siempre inicializar formularios (login/registro están en todas)
    inicializarFormularios(async () => {
        if (document.getElementById("contenedorProductos")) {
            await cargarProductos();
        }
    });
    // 3. Solo si estamos en la página del catálogo (index.html)
    if (document.getElementById("contenedorProductos")) {
        registrarCallbackEditar((producto) => {
            abrirModalProducto(producto);
        });
        const contenedor = document.getElementById("contenedorProductos");
        contenedor.innerHTML = "<p>Cargando catálogo...</p>";
        await cargarProductos();
        inicializarFiltros(() => {
            refrescarVistaProductos();
        });
    }
    // 4. Siempre inicializar carrito (el drawer puede estar en todas)
    inicializarCarrito(() => {
        const modalLogin = document.getElementById("modalLogin");
        if (modalLogin) {
            modalLogin.classList.remove("hidden");
        } else {
            alert("Debes iniciar sesión para finalizar la compra.");
        }
    });
});