import { obtenerUsuarioActual } from "./auth.js";

const STORAGE_CART = "sporttactico_carrito";

function leerCarrito() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_CART)) || [];
    } catch {
        return [];
    }
}

function guardarCarrito(items) {
    localStorage.setItem(STORAGE_CART, JSON.stringify(items));
}

export function agregarAlCarrito(producto) {
    const carrito = leerCarrito();
    const existente = carrito.find((item) => item.id === producto.id && item.nombre === producto.nombre);

    if (existente) {
        existente.cantidad += 1;
    } else {
        carrito.push({
            id: producto.id,
            nombre: producto.nombre,
            precio: Number(producto.precio),
            cantidad: 1
        });
    }

    guardarCarrito(carrito);
    renderizarCarrito();
}

function cambiarCantidad(index, delta) {
    const carrito = leerCarrito();
    if (!carrito[index]) return;

    carrito[index].cantidad += delta;
    if (carrito[index].cantidad <= 0) {
        carrito.splice(index, 1);
    }

    guardarCarrito(carrito);
    renderizarCarrito();
}

export function renderizarCarrito() {
    const carrito = leerCarrito();
    const contador = document.getElementById("contadorCarrito");
    const lista = document.getElementById("listaCarrito");
    const totalEl = document.getElementById("totalCarrito");

    const totalItems = carrito.reduce((acc, item) => acc + item.cantidad, 0);
    const totalMonto = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

    if (contador) contador.textContent = totalItems;
    if (totalEl) totalEl.textContent = `S/ ${totalMonto.toFixed(2)}`;
    if (!lista) return;

    lista.replaceChildren();

    if (carrito.length === 0) {
        const vacio = document.createElement("p");
        vacio.style.cssText = "color: #666; text-align: center; margin-top: 32px;";
        vacio.textContent = "Tu carrito está vacío.";
        lista.appendChild(vacio);
        return;
    }

    carrito.forEach((item, index) => {
        const fila = document.createElement("div");
        fila.className = "cart-item";

        const info = document.createElement("div");
        info.className = "cart-item-info";

        const titulo = document.createElement("h4");
        titulo.textContent = item.nombre;

        const subtotal = document.createElement("span");
        subtotal.textContent = `S/ ${item.precio.toFixed(2)} c/u`;

        info.append(titulo, subtotal);

        const controles = document.createElement("div");
        controles.className = "cart-qty-controls";

        const btnMenos = document.createElement("button");
        btnMenos.type = "button";
        btnMenos.textContent = "-";
        btnMenos.addEventListener("click", () => cambiarCantidad(index, -1));

        const cantidad = document.createElement("span");
        cantidad.textContent = item.cantidad;

        const btnMas = document.createElement("button");
        btnMas.type = "button";
        btnMas.textContent = "+";
        btnMas.addEventListener("click", () => cambiarCantidad(index, 1));

        controles.append(btnMenos, cantidad, btnMas);
        fila.append(info, controles);
        lista.appendChild(fila);
    });
}

export function inicializarCarrito(abrirModalLoginFn) {
    const drawer = document.getElementById("drawerCarrito");
    const btnAbrir = document.getElementById("btnAbrirCarrito");
    const btnCerrar = document.getElementById("btnCerrarCarrito");
    const btnVaciar = document.getElementById("btnVaciarCarrito");
    const btnFinalizar = document.getElementById("btnFinalizarCompra");

    const abrir = () => drawer?.classList.remove("hidden");
    const cerrar = () => drawer?.classList.add("hidden");

    btnAbrir?.addEventListener("click", abrir);
    btnCerrar?.addEventListener("click", cerrar);
    drawer?.addEventListener("click", (e) => {
        if (e.target === drawer) cerrar();
    });

    btnVaciar?.addEventListener("click", () => {
        guardarCarrito([]);
        renderizarCarrito();
    });

    btnFinalizar?.addEventListener("click", () => {
        const carrito = leerCarrito();
        if (carrito.length === 0) {
            alert("Agrega al menos un ítem al carrito antes de confirmar.");
            return;
        }

        const usuario = obtenerUsuarioActual();
        if (!usuario) {
            cerrar();
            if (abrirModalLoginFn) abrirModalLoginFn();
            return;
        }

        const total = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);
        alert(`¡Reserva/compra confirmada para ${usuario.nombre}!\nTotal: S/ ${total.toFixed(2)}`);
        guardarCarrito([]);
        renderizarCarrito();
        cerrar();
    });

    renderizarCarrito();
}
