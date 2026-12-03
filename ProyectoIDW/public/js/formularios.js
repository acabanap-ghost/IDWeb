import {
    iniciarSesion,
    registrarUsuario,
    crearProducto,
    actualizarProducto
} from "./api.js";
import { verificarSesion } from "./auth.js";

export function abrirModal(idModal) {
    const modal = document.getElementById(idModal);
    modal?.classList.remove("hidden");
    // Lleva el foco al primer control para que el teclado funcione de inmediato
    modal?.querySelector("input:not([type=hidden]), select, textarea, button:not(.btn-close)")?.focus();
}

export function cerrarModal(idModal) {
    document.getElementById(idModal)?.classList.add("hidden");
}

// Cierre iniciado por la persona (Escape o clic en el fondo): usa el botón de cancelar si existe
function cerrarPorUsuario(modal) {
    const btn = modal.querySelector("[data-close]");
    if (btn) btn.click();
    else modal.classList.add("hidden");
}

function mostrarError(idElemento, mensaje) {
    const el = document.getElementById(idElemento);
    if (!el) return;
    if (mensaje) {
        el.textContent = mensaje;
        el.classList.remove("hidden");
    } else {
        el.textContent = "";
        el.classList.add("hidden");
    }
}

export function abrirModalProducto(producto = null) {
    const titulo = document.getElementById("tituloModalProducto");
    const form = document.getElementById("formProducto");
    mostrarError("errorProducto", "");
    form?.reset();

    const prodId = document.getElementById("prodId");
    const prodNombre = document.getElementById("prodNombre");
    const prodCategoria = document.getElementById("prodCategoria");
    const prodPrecio = document.getElementById("prodPrecio");
    const prodEstado = document.getElementById("prodEstado");
    const prodImagen = document.getElementById("prodImagen");
    const prodDescripcion = document.getElementById("prodDescripcion");

    if (producto) {
        if (titulo) titulo.textContent = "Editar publicación";
        if (prodId) prodId.value = producto.id;
        if (prodNombre) prodNombre.value = producto.nombre;
        if (prodCategoria) prodCategoria.value = producto.categoria;
        if (prodPrecio) prodPrecio.value = producto.precio;
        if (prodEstado) prodEstado.value = producto.estado || "activo";
        if (prodImagen) prodImagen.value = producto.imagen || "";
        if (prodDescripcion) prodDescripcion.value = producto.descripcion || "";
    } else {
        if (titulo) titulo.textContent = "Publicar en el catálogo";
        if (prodId) prodId.value = "";
    }

    abrirModal("modalProducto");
}

export function inicializarFormularios(onActualizarCatalogo) {
    // Cierre de modales por botón [data-close] o clic en el fondo oscuro
    document.querySelectorAll("[data-close]").forEach((btn) => {
        btn.addEventListener("click", () => cerrarModal(btn.dataset.close));
    });

    document.querySelectorAll(".modal").forEach((modal) => {
        modal.addEventListener("click", (e) => {
            if (e.target === modal) cerrarPorUsuario(modal);
        });
    });

    document.addEventListener("keydown", (e) => {
        if (e.key !== "Escape") return;
        document.querySelectorAll(".modal:not(.hidden)").forEach(cerrarPorUsuario);
        document.getElementById("drawerCarrito")?.classList.add("hidden");
    });

    // Botones de apertura
    document.getElementById("btnAbrirLogin")?.addEventListener("click", () => {
        mostrarError("errorLogin", "");
        abrirModal("modalLogin");
    });

    document.getElementById("btnLoginBanner")?.addEventListener("click", () => {
        mostrarError("errorLogin", "");
        abrirModal("modalLogin");
    });

    document.getElementById("btnAbrirRegistro")?.addEventListener("click", () => {
        mostrarError("errorRegistro", "");
        abrirModal("modalRegistro");
    });

    document.getElementById("btnNuevoProducto")?.addEventListener("click", () => {
        abrirModalProducto(null);
    });

    // 1. Login (POST /api/auth/login)
    const formLogin = document.getElementById("formLogin");
    formLogin?.addEventListener("submit", async (e) => {
        e.preventDefault();
        mostrarError("errorLogin", "");
        const btn = e.submitter;
        if (btn) btn.disabled = true;

        const correo = document.getElementById("loginCorreo")?.value.trim() || "";
        const password = document.getElementById("loginPassword")?.value || "";

        try {
            await iniciarSesion({ correo, password });
            await verificarSesion();
            formLogin.reset();
            cerrarModal("modalLogin");
            if (onActualizarCatalogo) await onActualizarCatalogo();
        } catch (error) {
            mostrarError("errorLogin", error.message || "Credenciales inválidas");
        } finally {
            if (btn) btn.disabled = false;
        }
    });

    // 2. Registro (POST /api/auth/register + auto-login)
    const formRegistro = document.getElementById("formRegistro");
    formRegistro?.addEventListener("submit", async (e) => {
        e.preventDefault();
        mostrarError("errorRegistro", "");
        const btn = e.submitter;
        if (btn) btn.disabled = true;

        const username = document.getElementById("regUsername")?.value.trim() || "";
        const lastname = document.getElementById("regLastname")?.value.trim() || "";
        const correo = document.getElementById("regCorreo")?.value.trim() || "";
        const password = document.getElementById("regPassword")?.value || "";

        try {
            await registrarUsuario({ username, lastname, correo, password });
            await iniciarSesion({ correo, password });
            await verificarSesion();
            formRegistro.reset();
            cerrarModal("modalRegistro");
            if (onActualizarCatalogo) await onActualizarCatalogo();
        } catch (error) {
            mostrarError("errorRegistro", error.message || "No se pudo completar el registro");
        } finally {
            if (btn) btn.disabled = false;
        }
    });

    // 3. Crear / Editar Producto Admin (POST /api/catalogo o PUT /api/catalogo/:id)
    const formProducto = document.getElementById("formProducto");
    formProducto?.addEventListener("submit", async (e) => {
        e.preventDefault();
        mostrarError("errorProducto", "");
        const btn = e.submitter;
        if (btn) btn.disabled = true;

        const id = document.getElementById("prodId")?.value;
        const datos = {
            nombre: document.getElementById("prodNombre")?.value.trim() || "",
            categoria: document.getElementById("prodCategoria")?.value || "",
            precio: Number(document.getElementById("prodPrecio")?.value),
            estado: document.getElementById("prodEstado")?.value || "activo",
            imagen: document.getElementById("prodImagen")?.value.trim() || "",
            descripcion: document.getElementById("prodDescripcion")?.value.trim() || ""
        };

        try {
            if (id) {
                await actualizarProducto(id, datos);
            } else {
                await crearProducto(datos);
            }
            formProducto.reset();
            cerrarModal("modalProducto");
            if (onActualizarCatalogo) await onActualizarCatalogo();
        } catch (error) {
            mostrarError("errorProducto", error.message || "Error al guardar la publicación");
        } finally {
            if (btn) btn.disabled = false;
        }
    });
}
