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

// PESTAÑAS DE SECCIÓN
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

// INICIALIZACIÓN PRINCIPAL
document.addEventListener("DOMContentLoaded", async () => {
    console.log("Tienda deportiva iniciada correctamente");

    // 1. Inicializar formularios (login, registro, modal producto)
    // Importante hacerlo primero para que los botones funcionen
    inicializarFormularios(async () => {
        await cargarProductos();
    });

    // 2. Inicializar carrito (conecta btnAbrirCarrito con el panel)
    inicializarCarrito(() => abrirModal("modalLogin"));

    // 3. Verificar sesión (muestra u oculta botones de admin)
    await verificarSesion();

    // 4. Comprobar si estamos en la página del catálogo (usando el ID real del HTML)
    if (document.getElementById("gridSeccionActiva")) {
        // Pestañas y buscador
        inicializarPestanasSeccion();

        // Callback para botón Editar
        registrarCallbackEditar((producto) => {
            abrirModalProducto(producto);
        });

        // Mensaje de carga
        const grid = document.getElementById("gridSeccionActiva");
        grid.innerHTML = "<p>Cargando catálogo...</p>";

        // Cargar productos
        await cargarProductos();
    }
    // 5. Botón de cerrar sesión
    document.getElementById("btnCerrarSesion")?.addEventListener("click", async () => {
        await ejecutarLogout(async () => {
            await cargarProductos();
        });
    });
});