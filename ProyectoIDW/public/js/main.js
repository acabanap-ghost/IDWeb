// public/js/main.js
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
// PESTAÑAS DE SECCIÓN (Academias, Aeróbicos, Armas, etc.)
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
    // Accesibilidad: navegación con flechas del teclado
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
    // Búsqueda por submit
    formBuscador?.addEventListener("submit", (e) => {
        e.preventDefault();
        refrescarVistaProductos();
    });
    // Búsqueda en tiempo real
    inputBusqueda?.addEventListener("input", () => {
        refrescarVistaProductos();
    });
    // Ordenamiento
    selectOrden?.addEventListener("change", () => {
        refrescarVistaProductos();
    });
}

// INICIALIZACIÓN PRINCIPAL
document.addEventListener("DOMContentLoaded", async () => {
    console.log("Tienda deportiva iniciada correctamente");
    // 1. Verificar sesión (afecta a todas las páginas)
    await verificarSesion();
    // 2. Inicializar formularios (login/registro están en todas)
    inicializarFormularios(async () => {
        if (document.getElementById("contenedorProductos")) {
            await cargarProductos();
        }
    });
    // 3. Solo si estamos en la página del catálogo (index.html)
    if (document.getElementById("contenedorProductos")) {
        // Pestañas de sección + búsqueda + orden
        inicializarPestanasSeccion();
        // Callback para editar producto desde la tarjeta
        registrarCallbackEditar((producto) => {
            abrirModalProducto(producto);
        });
        // Estado de carga inicial
        const contenedor = document.getElementById("contenedorProductos");
        contenedor.innerHTML = "<p>Cargando catálogo...</p>";
        await cargarProductos();
        // Filtros (categoría, estado, precio)
        inicializarFiltros(() => {
            refrescarVistaProductos();
        });
    }
    // 4. Carrito 
    inicializarCarrito(() => {
        const modalLogin = document.getElementById("modalLogin");
        if (modalLogin) {
            modalLogin.classList.remove("hidden");
        } else {
            alert("Debes iniciar sesión para finalizar la compra.");
        }
    });
    // 5. Botón de cerrar sesión 
    document.getElementById("btnCerrarSesion")?.addEventListener("click", async () => {
        await ejecutarLogout(async () => {
            await cargarProductos();
        });
    });
});