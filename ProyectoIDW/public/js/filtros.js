// GESTIÓN DE FILTROS Y BÚSQUEDA
import { obtenerProductos } from "./api.js";
import { mostrarProductos } from "./productos.js";
let todosLosProductos = []; // Guardamos los productos aquí para no pedirlos al servidor cada vez
// Inicializar los filtros
export async function inicializarFiltros() {
    // Traer los productos una sola vez
    try {
        const respuesta = await obtenerProductos();
        todosLosProductos = respuesta.data ?? respuesta;
    } catch (error) {
        console.warn("Backend no disponible. Los filtros usarán datos locales.");
        todosLosProductos = [
            { id: 1, nombre: "Balón de básquet profesional", precio: 89.90, categoria: "Básquet", imagen: "assets/balon.jpg" },
            { id: 2, nombre: "Guantes de entrenamiento", precio: 59.90, categoria: "Entrenamiento", imagen: "assets/guantes.jpg" },
            { id: 3, nombre: "Mancuernas deportivas", precio: 120.00, categoria: "Fitness", imagen: "assets/mancuernas.jpg" },
            { id: 4, nombre: "Rodilleras deportivas", precio: 45.00, categoria: "Protección", imagen: "assets/rodilleras.jpg" }
        ];
    }
    // Escuchar el buscador 
    const inputBusqueda = document.getElementById("buscador");
    if (inputBusqueda) {
        inputBusqueda.addEventListener("input", (e) => {
            aplicarFiltros(e.target.value);
        });
    }
    // Escuchar el selector de categoría 
    const selectCategoria = document.getElementById("filtro-categoria");
    if (selectCategoria) {
        selectCategoria.addEventListener("change", (e) => {
            const textoBusqueda = inputBusqueda ? inputBusqueda.value : "";
            aplicarFiltros(textoBusqueda, e.target.value);
        });
    }
}
// Función que filtra en tiempo real
function aplicarFiltros(texto = "", categoria = "") {
    let filtrados = todosLosProductos;
    // Filtrar por texto (nombre)
    if (texto.trim() !== "") {
        const busqueda = texto.toLowerCase();
        filtrados = filtrados.filter(prod => 
            prod.nombre.toLowerCase().includes(busqueda)
        );
    }
    // Filtrar por categoría
    if (categoria !== "" && categoria !== "todas") {
        filtrados = filtrados.filter(prod => 
            prod.categoria.toLowerCase() === categoria.toLowerCase()
        );
    }
    // Mandar a dibujar los productos filtrados
    mostrarProductos(filtrados);
}