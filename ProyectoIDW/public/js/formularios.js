import {
    iniciarSesion,
    registrarUsuario,
    crearProducto,
    actualizarProducto
} from "./api.js";
import { verificarSesion } from "./auth.js";
// UTILIDADES DE MODALES
export function abrirModal(idModal) {
    const modal = document.getElementById(idModal);
    modal?.classList.remove("hidden");
    // Lleva el foco al primer control para que el teclado funcione de inmediato
    modal?.querySelector("input:not([type=hidden]), select, textarea, button:not(.btn-close)")?.focus();
}

export function cerrarModal(idModal) {
    document.getElementById(idModal)?.classList.add("hidden");
}
<<<<<<< HEAD
// UTILIDADES DE MENSAJES
=======

// Cierre iniciado por la persona (Escape o clic en el fondo): usa el botón de cancelar si existe
function cerrarPorUsuario(modal) {
    const btn = modal.querySelector("[data-close]");
    if (btn) btn.click();
    else modal.classList.add("hidden");
}

>>>>>>> a9fc22defb68e4d66e9e428c42c402a72cf66f91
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

function mostrarCargando(idBoton, cargando, textoOriginal = "Guardar") {
    const btn = document.getElementById(idBoton);
    if (!btn) return;
    if (cargando) {
        btn.disabled = true;
        btn.dataset.textoOriginal = textoOriginal;
        btn.textContent = "Procesando...";
    } else {
        btn.disabled = false;
        btn.textContent = btn.dataset.textoOriginal || textoOriginal;
    }
}

// VALIDACIONES (Sílabo: validación del lado del navegador)
const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function validarEmail(correo) {
    return REGEX_EMAIL.test(correo);
}
function validarPassword(password) {
    // Mínimo 6 caracteres 
    return password.length >= 6;
}
function validarNombre(nombre) {
    return nombre.length >= 2 && nombre.length <= 50;
}
function validarPrecio(precio) {
    const num = Number(precio);
    return !isNaN(num) && num > 0;
}

// MODAL PRODUCTO (Crear / Editar)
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
// INICIALIZACIÓN DE FORMULARIOS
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

    // 1. LOGIN (POST /api/auth/login)
    const formLogin = document.getElementById("formLogin");
    formLogin?.addEventListener("submit", async (e) => {
        e.preventDefault();
        mostrarError("errorLogin", "");
<<<<<<< HEAD
=======
        const btn = e.submitter;
        if (btn) btn.disabled = true;

>>>>>>> a9fc22defb68e4d66e9e428c42c402a72cf66f91
        const correo = document.getElementById("loginCorreo")?.value.trim() || "";
        const password = document.getElementById("loginPassword")?.value || "";
        // Validaciones del lado del navegador
        if (!correo || !password) {
            mostrarError("errorLogin", "Todos los campos son obligatorios.");
            return;
        }
        if (!validarEmail(correo)) {
            mostrarError("errorLogin", "Ingresa un correo electrónico válido.");
            return;
        }
        if (!validarPassword(password)) {
            mostrarError("errorLogin", "La contraseña debe tener al menos 6 caracteres.");
            return;
        }
        mostrarCargando("btnLoginSubmit", true, "Iniciar sesión");
        try {
            await iniciarSesion({ correo, password });
            await verificarSesion();
            formLogin.reset();
            cerrarModal("modalLogin");
            if (onActualizarCatalogo) await onActualizarCatalogo();
        } catch (error) {
<<<<<<< HEAD
            mostrarError("errorLogin", error.message || "Credenciales inválidas.");
        } finally {
            mostrarCargando("btnLoginSubmit", false, "Iniciar sesión");
=======
            mostrarError("errorLogin", error.message || "Credenciales inválidas");
        } finally {
            if (btn) btn.disabled = false;
>>>>>>> a9fc22defb68e4d66e9e428c42c402a72cf66f91
        }
    });

    // 2. REGISTRO (POST /api/auth/registro + auto-login)
    const formRegistro = document.getElementById("formRegistro");
    formRegistro?.addEventListener("submit", async (e) => {
        e.preventDefault();
        mostrarError("errorRegistro", "");
<<<<<<< HEAD
=======
        const btn = e.submitter;
        if (btn) btn.disabled = true;

>>>>>>> a9fc22defb68e4d66e9e428c42c402a72cf66f91
        const username = document.getElementById("regUsername")?.value.trim() || "";
        const lastname = document.getElementById("regLastname")?.value.trim() || "";
        const correo = document.getElementById("regCorreo")?.value.trim() || "";
        const password = document.getElementById("regPassword")?.value || "";
        // Validaciones del lado del navegador
        if (!username || !lastname || !correo || !password) {
            mostrarError("errorRegistro", "Todos los campos son obligatorios.");
            return;
        }
        if (!validarNombre(username)) {
            mostrarError("errorRegistro", "El nombre debe tener entre 2 y 50 caracteres.");
            return;
        }
        if (!validarNombre(lastname)) {
            mostrarError("errorRegistro", "El apellido debe tener entre 2 y 50 caracteres.");
            return;
        }
        if (!validarEmail(correo)) {
            mostrarError("errorRegistro", "Ingresa un correo electrónico válido.");
            return;
        }
        if (!validarPassword(password)) {
            mostrarError("errorRegistro", "La contraseña debe tener al menos 6 caracteres.");
            return;
        }
        mostrarCargando("btnRegistroSubmit", true, "Registrarse");
        try {
            await registrarUsuario({ username, lastname, correo, password });
            // Auto-login después del registro
            await iniciarSesion({ correo, password });
            await verificarSesion();
            formRegistro.reset();
            cerrarModal("modalRegistro");
            if (onActualizarCatalogo) await onActualizarCatalogo();
        } catch (error) {
<<<<<<< HEAD
            mostrarError("errorRegistro", error.message || "No se pudo completar el registro.");
        } finally {
            mostrarCargando("btnRegistroSubmit", false, "Registrarse");
=======
            mostrarError("errorRegistro", error.message || "No se pudo completar el registro");
        } finally {
            if (btn) btn.disabled = false;
>>>>>>> a9fc22defb68e4d66e9e428c42c402a72cf66f91
        }
    });
    // 3. CREAR / EDITAR PRODUCTO (Admin)
    const formProducto = document.getElementById("formProducto");
    formProducto?.addEventListener("submit", async (e) => {
        e.preventDefault();
        mostrarError("errorProducto", "");
<<<<<<< HEAD
=======
        const btn = e.submitter;
        if (btn) btn.disabled = true;

>>>>>>> a9fc22defb68e4d66e9e428c42c402a72cf66f91
        const id = document.getElementById("prodId")?.value;
        const nombre = document.getElementById("prodNombre")?.value.trim() || "";
        const categoria = document.getElementById("prodCategoria")?.value || "";
        const precioRaw = document.getElementById("prodPrecio")?.value;
        const estado = document.getElementById("prodEstado")?.value || "activo";
        const imagen = document.getElementById("prodImagen")?.value.trim() || "";
        const descripcion = document.getElementById("prodDescripcion")?.value.trim() || "";
        // Validaciones del lado del navegador
        if (!nombre || !categoria || !precioRaw) {
            mostrarError("errorProducto", "Nombre, categoría y precio son obligatorios.");
            return;
        }
        if (!validarNombre(nombre)) {
            mostrarError("errorProducto", "El nombre debe tener entre 2 y 50 caracteres.");
            return;
        }
        if (!validarPrecio(precioRaw)) {
            mostrarError("errorProducto", "El precio debe ser un número mayor a 0.");
            return;
        }
        const datos = {
            nombre,
            categoria,
            precio: Number(precioRaw),
            estado,
            imagen,
            descripcion
        };
        mostrarCargando("btnProductoSubmit", true, id ? "Actualizar" : "Publicar");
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
<<<<<<< HEAD
            mostrarError("errorProducto", error.message || "Error al guardar la publicación.");
        } finally {
            mostrarCargando("btnProductoSubmit", false, id ? "Actualizar" : "Publicar");
=======
            mostrarError("errorProducto", error.message || "Error al guardar la publicación");
        } finally {
            if (btn) btn.disabled = false;
>>>>>>> a9fc22defb68e4d66e9e428c42c402a72cf66f91
        }
    });
}