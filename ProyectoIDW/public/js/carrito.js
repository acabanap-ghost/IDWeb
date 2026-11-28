// GESTIÓN DEL CARRITO DE COMPRAS
export function obtenerCarrito() {
    const carritoGuardado = localStorage.getItem("carrito");
    return carritoGuardado ? JSON.parse(carritoGuardado) : [];
}
// Guardar el carrito en el almacenamiento local
function guardarCarrito(carrito) {
    localStorage.setItem("carrito", JSON.stringify(carrito));
    actualizarInterfazCarrito();
}
// Agregar un producto
export function agregarAlCarrito(producto) {
    const carrito = obtenerCarrito();
    
    // Verificar si el producto ya está en el carrito
    const indice = carrito.findIndex(item => item.id === producto.id);
    
    if (indice !== -1) {
        // Si ya existe, aumentamos la cantidad
        carrito[indice].cantidad += 1;
    } else {
        // Si no existe, lo agregamos con cantidad 1
        carrito.push({ ...producto, cantidad: 1 });
    }
    guardarCarrito(carrito);
    alert(`${producto.nombre} agregado al carrito.`); // Puedes cambiarlo por un mensaje más elegante luego
}
// Eliminar un producto
export function eliminarDelCarrito(idProducto) {
    let carrito = obtenerCarrito();
    carrito = carrito.filter(item => item.id !== idProducto);
    guardarCarrito(carrito);
}
// Vaciar el carrito 
export function vaciarCarrito() {
    localStorage.removeItem("carrito");
    actualizarInterfazCarrito();
}
// Actualizar el numerito 
export function actualizarInterfazCarrito() {
    const carrito = obtenerCarrito();
    // Sumamos las cantidades de todos los productos
    const totalItems = carrito.reduce((total, item) => total + item.cantidad, 0);
    const badge = document.getElementById("contador-carrito");
    if (badge) {
        badge.textContent = totalItems;
    }
}