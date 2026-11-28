import { obtenerProductos, eliminarProducto } from "./api.js";
import { esAdmin } from "./auth.js";
import { filtrarYOrdenarProductos } from "./filtros.js";
import { agregarAlCarrito } from "./carrito.js";

const productosPrueba = [
    {
        id: 1,
        nombre: "Academia de Básquet Juvenil y Adultos",
        descripcion: "Entrenamiento técnico y táctico en cancha reglamentaria. Horarios flexibles.",
        categoria: "Academias",
        precio: 120.00,
        estado: "activo",
        imagen: "assets/academia-basquet.jpg"
    },
    {
        id: 2,
        nombre: "Clases de Aeróbicos y Acondicionamiento",
        descripcion: "Sesiones grupales de cardio, resistencia y movilidad con instructores certificados.",
        categoria: "Aerobicos",
        precio: 65.00,
        estado: "activo",
        imagen: "assets/aerobicos.jpg"
    },
    {
        id: 3,
        nombre: "Pistola Semiautomática 9mm (Uso Autorizado)",
        descripcion: "Venta exclusiva con licencia SUCAMEC vigente. Incluye maletín y 2 cacerinas.",
        categoria: "Armas de Fuego",
        precio: 2450.00,
        estado: "activo",
        imagen: "assets/defensa.jpg"
    },
    {
        id: 4,
        nombre: "Kit de Guantes y Vendas de Entrenamiento",
        descripcion: "Material sintético reforzado de alta absorción para sparring y saco.",
        categoria: "Articulos deportivos",
        precio: 89.90,
        estado: "activo",
        imagen: "assets/guantes.jpg"
    },
    {
        id: 5,
        nombre: "Balón de Básquet Oficial N° 7",
        descripcion: "Cubierta de cuero compuesto de alto agarre para interiores y exteriores.",
        categoria: "Basquet",
        precio: 95.00,
        estado: "activo",
        imagen: "assets/balon.jpg"
    }
];

let catalogoBase = [];
let modoDemo = false;
let callbackEditarProducto = null;

export function registrarCallbackEditar(fn) {
    callbackEditarProducto = fn;
}

export function refrescarVistaProductos() {
    const listaFiltrada = filtrarYOrdenarProductos(catalogoBase);
    mostrarProductos(listaFiltrada);
}

export function mostrarProductos(lista) {
    const contenedor = document.getElementById("contenedorProductos");
    const contador = document.getElementById("resultadosContador");
    if (!contenedor) return;

    if (contador) {
        const sufijo = modoDemo ? " (vista previa sin sesión)" : "";
        contador.textContent = `${lista.length} ${lista.length === 1 ? "publicación encontrada" : "publicaciones encontradas"}${sufijo}`;
    }

    contenedor.replaceChildren();

    if (lista.length === 0) {
        const vacio = document.createElement("div");
        vacio.style.cssText = "grid-column: 1 / -1; background: #fff; padding: 32px; border-radius: 6px; text-align: center; color: #666;";
        vacio.textContent = "No se encontraron publicaciones con los filtros seleccionados.";
        contenedor.appendChild(vacio);
        return;
    }

    const admin = esAdmin() && !modoDemo;

    lista.forEach((producto) => {
        const estado = (producto.estado || "activo").toLowerCase();
        const disponible = estado === "activo";

        const tarjeta = document.createElement("article");
        tarjeta.className = "producto-card";

        // Contenedor de imagen con fallback limpio
        const imgWrapper = document.createElement("div");
        imgWrapper.className = "card-img-wrapper";

        const crearFallback = () => {
            const fb = document.createElement("div");
            fb.className = "card-img-fallback";
            fb.innerHTML = `<strong>${producto.categoria || "Catálogo"}</strong><span>Sin imagen adjunta</span>`;
            return fb;
        };

        if (producto.imagen) {
            const img = document.createElement("img");
            img.src = producto.imagen;
            img.alt = producto.nombre;
            img.addEventListener("error", () => {
                img.remove();
                imgWrapper.prepend(crearFallback());
            });
            imgWrapper.appendChild(img);
        } else {
            imgWrapper.appendChild(crearFallback());
        }

        const badgeEstado = document.createElement("span");
        badgeEstado.className = `card-badge-estado ${disponible ? "estado-activo" : "estado-inactivo"}`;
        badgeEstado.textContent = estado;
        imgWrapper.appendChild(badgeEstado);

        // Cuerpo de la tarjeta
        const body = document.createElement("div");
        body.className = "card-body";

        const categoria = document.createElement("span");
        categoria.className = "card-category";
        categoria.textContent = producto.categoria;

        const nombre = document.createElement("h3");
        nombre.className = "card-title";
        nombre.textContent = producto.nombre;

        const descripcion = document.createElement("p");
        descripcion.className = "card-desc";
        descripcion.textContent = producto.descripcion || "Sin descripción detallada.";

        const precio = document.createElement("div");
        precio.className = "card-price";
        precio.textContent = `S/ ${Number(producto.precio).toFixed(2)}`;

        const shipping = document.createElement("div");
        shipping.className = "card-shipping";
        shipping.textContent = disponible ? "Disponible para reserva / envío" : "Temporalmente agotado";
        if (!disponible) shipping.style.color = "#666";

        // Botones de acción
        const actions = document.createElement("div");
        actions.className = "card-actions";

        const btnAgregar = document.createElement("button");
        btnAgregar.type = "button";
        btnAgregar.className = "btn-primary full-width btn-agregar";
        btnAgregar.textContent = disponible ? "Agregar al carrito" : "No disponible";
        btnAgregar.disabled = !disponible;
        if (!disponible) btnAgregar.style.opacity = "0.55";
        btnAgregar.addEventListener("click", () => agregarAlCarrito(producto));
        actions.appendChild(btnAgregar);

        if (admin) {
            const adminActions = document.createElement("div");
            adminActions.className = "admin-card-actions";

            const btnEditar = document.createElement("button");
            btnEditar.type = "button";
            btnEditar.className = "btn-edit";
            btnEditar.textContent = "Editar";
            btnEditar.addEventListener("click", () => {
                if (callbackEditarProducto) callbackEditarProducto(producto);
            });

            const btnEliminar = document.createElement("button");
            btnEliminar.type = "button";
            btnEliminar.className = "btn-delete";
            btnEliminar.textContent = "Eliminar";
            btnEliminar.addEventListener("click", async () => {
                if (!confirm(`¿Eliminar "${producto.nombre}" del catálogo?`)) return;
                try {
                    await eliminarProducto(producto.id);
                    await cargarProductos();
                } catch (error) {
                    alert(`No se pudo eliminar: ${error.message}`);
                }
            });

            adminActions.append(btnEditar, btnEliminar);
            actions.appendChild(adminActions);
        }

        body.append(categoria, nombre, descripcion, precio, shipping, actions);
        tarjeta.append(imgWrapper, body);
        contenedor.appendChild(tarjeta);
    });
}

export async function cargarProductos() {
    try {
        const respuesta = await obtenerProductos();
        catalogoBase = respuesta.data ?? respuesta;
        modoDemo = false;
    } catch {
        catalogoBase = [...productosPrueba];
        modoDemo = true;
    }
    refrescarVistaProductos();
}
