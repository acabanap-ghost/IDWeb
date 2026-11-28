import { verificarSesion, ejecutarLogout } from "./auth.js";
import {
    cargarProductos,
    refrescarVistaProductos,
    registrarCallbackEditar
} from "./productos.js";
import { inicializarFiltros } from "./filtros.js";
import { inicializarCarrito } from "./carrito.js";
import {
    abrirModal,
    abrirModalProducto,
    inicializarFormularios
} from "./formularios.js";

document.addEventListener("DOMContentLoaded", async () => {
    registrarCallbackEditar((producto) => abrirModalProducto(producto));

    inicializarFiltros(() => refrescarVistaProductos());

    inicializarCarrito(() => abrirModal("modalLogin"));

    inicializarFormularios(async () => {
        await cargarProductos();
    });

    document.getElementById("btnCerrarSesion")?.addEventListener("click", async () => {
        await ejecutarLogout(async () => {
            await cargarProductos();
        });
    });

    await verificarSesion();
    await cargarProductos();
});
