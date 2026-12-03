import { verificarSesion, ejecutarLogout } from "./auth.js";
import {
    cargarProductos,
    refrescarVistaProductos,
    registrarCallbackEditar,
    establecerSeccionActiva
} from "./productos.js";
import { inicializarCarrito } from "./carrito.js";
import {
    abrirModal,
    abrirModalProducto,
    inicializarFormularios
} from "./formularios.js";

function inicializarPestanasSeccion() {
    const botones = document.querySelectorAll(".tab-btn");
    const inputBusqueda = document.getElementById("inputBusqueda");
    const formBuscador = document.getElementById("formBuscador");
    const selectOrden = document.getElementById("ordenarPor");

    botones.forEach((btn) => {
        btn.addEventListener("click", () => {
            botones.forEach((b) => {
                b.classList.remove("active");
                b.setAttribute("aria-selected", "false");
            });
            btn.classList.add("active");
            btn.setAttribute("aria-selected", "true");

            if (inputBusqueda) inputBusqueda.value = "";
            establecerSeccionActiva(btn.dataset.cat);
        });
    });

    document.getElementById("sectionTabs")?.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        const lista = [...botones];
        const actual = lista.indexOf(document.activeElement);
        if (actual === -1) return;
        const paso = e.key === "ArrowRight" ? 1 : -1;
        const siguiente = lista[(actual + paso + lista.length) % lista.length];
        siguiente.focus();
        siguiente.click();
    });

    formBuscador?.addEventListener("submit", (e) => {
        e.preventDefault();
        refrescarVistaProductos();
    });

    inputBusqueda?.addEventListener("input", () => {
        refrescarVistaProductos();
    });

    selectOrden?.addEventListener("change", () => {
        refrescarVistaProductos();
    });
}

document.addEventListener("DOMContentLoaded", async () => {
    inicializarPestanasSeccion();

    registrarCallbackEditar((producto) => abrirModalProducto(producto));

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
