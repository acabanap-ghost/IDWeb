<<<<<<< HEAD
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
=======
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
>>>>>>> a9fc22defb68e4d66e9e428c42c402a72cf66f91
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
