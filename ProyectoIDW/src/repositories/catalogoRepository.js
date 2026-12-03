import { getDb } from '../config/database.js';

// CONSULTAS SQL PREDEFINIDAS
const SQL_SELECT_BASE = `
    SELECT c.id_catalogo AS id,
           c.nombre,
           c.descripcion,
           cat.nombre AS categoria,
           c.precio,
           c.estado,
           c.imagen,
           c.id_profesor,
           TRIM(p.nombre || ' ' || p.apellido) AS profesor
    FROM catalogo c
    INNER JOIN categoria cat ON cat.id_categoria = c.id_categoria
    LEFT JOIN profesor p ON p.id_profesor = c.id_profesor`;

const SQL_BUSCAR_CATEGORIA = `SELECT id_categoria FROM categoria WHERE nombre = ?`;
const SQL_CREAR_CATEGORIA = `INSERT INTO categoria (nombre) VALUES (?)`;

const SQL_INSERTAR = `
    INSERT INTO catalogo (nombre, descripcion, precio, estado, imagen, id_categoria, id_profesor)
    VALUES (?, ?, ?, ?, ?, ?, ?)`;

const SQL_ACTUALIZAR = `
    UPDATE catalogo
    SET nombre = ?, descripcion = ?, precio = ?, estado = ?,
        imagen = ?, id_categoria = ?, id_profesor = ?
    WHERE id_catalogo = ?`;

const SQL_ELIMINAR = `DELETE FROM catalogo WHERE id_catalogo = ?`;

const SQL_LISTAR_CATEGORIAS = `
    SELECT id_categoria AS id, nombre, descripcion
    FROM categoria
    ORDER BY nombre`;

/** Estadísticas agrupadas por categoría: total de ítems, activos y precio promedio */
const SQL_RESUMEN_POR_CATEGORIA = `
    SELECT cat.nombre AS categoria,
           COUNT(c.id_catalogo) AS total,
           COALESCE(SUM(CASE WHEN c.estado = 'activo' THEN 1 ELSE 0 END), 0) AS activos,
           COALESCE(ROUND(AVG(c.precio), 2), 0) AS precioPromedio
    FROM categoria cat
    LEFT JOIN catalogo c ON c.id_categoria = cat.id_categoria
    GROUP BY cat.id_categoria, cat.nombre
    ORDER BY cat.nombre`;

// CONFIGURACIÓN Y CONSTANTES
const ORDENES = {
    'precio-asc': 'c.precio ASC',
    'precio-desc': 'c.precio DESC',
    'nombre-asc': 'c.nombre COLLATE NOCASE ASC'
};

const ESTADOS_VALIDOS = ['activo', 'inactivo'];

// FUNCIONES AUXILIARES Y VALIDACIÓN

//Crea un objeto Error personalizado con un código de estado HTTP adjunto 
function crearError(mensaje, statusCode) {
    const error = new Error(mensaje);
    error.statusCode = statusCode;
    return error;
}

// Ejecuta una función dentro de una transacción SQLite 
function enTransaccion(db, operacion) {
    db.exec('BEGIN');
    try {
        const resultado = operacion();
        db.exec('COMMIT');
        return resultado;
    } catch (error) {
        db.exec('ROLLBACK');
        throw error;
    }
}

// Valida y estandariza el estado a minúsculas ('activo' por defecto)
function normalizarEstado(estado) {
    const valor = String(estado ?? 'activo').trim().toLowerCase();
    if (!ESTADOS_VALIDOS.includes(valor)) {
        throw crearError("El estado debe ser 'activo' o 'inactivo'", 400);
    }
    return valor;
}

// Limpia cadenas opcionales; devuelve null si están vacías o indefinidas 
function textoOpcional(valor) {
    if (valor === undefined || valor === null) return null;
    const texto = String(valor).trim();
    return texto === '' ? null : texto;
}

//Busca una categoría por nombre y devuelve su ID; si no existe, la crea automáticamente 
function obtenerOCrearCategoria(db, nombre) {
    const limpio = String(nombre ?? '').trim();
    if (!limpio) throw crearError('La categoría es obligatoria', 400);

    const existente = db.prepare(SQL_BUSCAR_CATEGORIA).get(limpio);
    if (existente) return existente.id_categoria;

    return Number(db.prepare(SQL_CREAR_CATEGORIA).run(limpio).lastInsertRowid);
}

// Convierte errores técnicos de restricciones SQLite en mensajes amigables con códigos HTTP 
function traducirErrorSQL(error, contexto) {
    const mensaje = String(error?.message || '');
    if (mensaje.includes('FOREIGN KEY constraint failed')) {
        return contexto === 'eliminar'
            ? crearError('No se puede eliminar: el elemento tiene inscripciones asociadas', 409)
            : crearError('El profesor o la categoría indicados no existen', 400);
    }
    if (mensaje.includes('CHECK constraint failed')) {
        return crearError('Datos inválidos: el precio no puede ser negativo', 400);
    }
    return error;
}

// OPERACIONES CRUD Y CONSULTAS DEL CATÁLOGO

// Lista los elementos del catálogo aplicando filtros dinámicos (categoría, estado, búsqueda, precio y orden)
async function listar(filtros = {}) {
    const db = getDb();
    const condiciones = [];
    const parametros = [];

    if (filtros.categoria) {
        condiciones.push('cat.nombre = ?');
        parametros.push(String(filtros.categoria).trim());
    }
    if (filtros.estado) {
        condiciones.push('c.estado = ?');
        parametros.push(String(filtros.estado).trim().toLowerCase());
    }
    if (filtros.busqueda) {
        condiciones.push('(c.nombre LIKE ? OR c.descripcion LIKE ?)');
        const patron = `%${String(filtros.busqueda).trim()}%`;
        parametros.push(patron, patron);
    }
    if (filtros.precioMin !== undefined && filtros.precioMin !== '' && !Number.isNaN(Number(filtros.precioMin))) {
        condiciones.push('c.precio >= ?');
        parametros.push(Number(filtros.precioMin));
    }
    if (filtros.precioMax !== undefined && filtros.precioMax !== '' && !Number.isNaN(Number(filtros.precioMax))) {
        condiciones.push('c.precio <= ?');
        parametros.push(Number(filtros.precioMax));
    }

    const where = condiciones.length ? ` WHERE ${condiciones.join(' AND ')}` : '';
    const orden = ORDENES[filtros.orden] || 'c.id_catalogo ASC';

    return db.prepare(`${SQL_SELECT_BASE}${where} ORDER BY ${orden}`).all(...parametros);
}

// Busca un elemento específico del catálogo por su ID; devuelve null si no existe
async function obtenerPorId(id) {
    const db = getDb();
    const fila = db.prepare(`${SQL_SELECT_BASE} WHERE c.id_catalogo = ?`).get(Number(id));
    return fila || null;
}

// Crea un nuevo registro en el catálogo (creando la categoría si es nueva) y lo devuelve 
async function crear(datos) {
    const db = getDb();
    try {
        const nuevoId = enTransaccion(db, () => {
            const idCategoria = obtenerOCrearCategoria(db, datos.categoria);
            const resultado = db.prepare(SQL_INSERTAR).run(
                String(datos.nombre ?? '').trim(),
                String(datos.descripcion ?? '').trim(),
                Number(datos.precio),
                normalizarEstado(datos.estado),
                textoOpcional(datos.imagen),
                idCategoria,
                datos.id_profesor ? Number(datos.id_profesor) : null
            );
            return Number(resultado.lastInsertRowid);
        });
        return await obtenerPorId(nuevoId);
    } catch (error) {
        throw traducirErrorSQL(error, 'crear');
    }
}

// Actualiza parcialmente un registro existente conservando los valores actuales si no se envían nuevos 
async function actualizar(id, datos) {
    const db = getDb();
    const actual = await obtenerPorId(id);
    if (!actual) return null;

    try {
        enTransaccion(db, () => {
            const idCategoria = obtenerOCrearCategoria(db, datos.categoria ?? actual.categoria);
            const idProfesor = datos.id_profesor !== undefined ? datos.id_profesor : actual.id_profesor;

            db.prepare(SQL_ACTUALIZAR).run(
                String(datos.nombre ?? actual.nombre).trim(),
                String(datos.descripcion ?? actual.descripcion).trim(),
                Number(datos.precio ?? actual.precio),
                normalizarEstado(datos.estado ?? actual.estado),
                datos.imagen !== undefined ? textoOpcional(datos.imagen) : actual.imagen,
                idCategoria,
                idProfesor ? Number(idProfesor) : null,
                Number(id)
            );
        });
        return await obtenerPorId(id);
    } catch (error) {
        throw traducirErrorSQL(error, 'actualizar');
    }
}

//Elimina un registro por su ID; devuelve true si se eliminó o false si no existía 
async function eliminar(id) {
    const db = getDb();
    try {
        const resultado = db.prepare(SQL_ELIMINAR).run(Number(id));
        return resultado.changes > 0;
    } catch (error) {
        throw traducirErrorSQL(error, 'eliminar');
    }
}

// Obtiene todas las categorías ordenadas alfabéticamente
async function listarCategorias() {
    return getDb().prepare(SQL_LISTAR_CATEGORIAS).all();
}

// Devuelve métricas agregadas (total, activos y precio promedio) por cada categoría
async function resumenPorCategoria() {
    return getDb().prepare(SQL_RESUMEN_POR_CATEGORIA).all();
}

export default {
    listar,
    obtenerPorId,
    crear,
    actualizar,
    eliminar,
    listarCategorias,
    resumenPorCategoria
};
