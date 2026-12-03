// Configuración y conexión a la base de datos relacional (SQLite).
// Usa el módulo nativo `node:sqlite` (Node.js >= 22.13), por lo que no
// requiere instalar dependencias adicionales ni un servidor de base de datos.
import { DatabaseSync } from 'node:sqlite';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAIZ_PROYECTO = path.resolve(__dirname, '..', '..');
const RUTA_SCHEMA = path.join(RAIZ_PROYECTO, 'database', 'schema.sql');
const RUTA_SEED = path.join(RAIZ_PROYECTO, 'database', 'seed.sql');
const RUTA_DB_POR_DEFECTO = path.join(RAIZ_PROYECTO, 'database', 'academia.db');

// Conexión única reutilizada por toda la aplicación (patrón singleton)
let db = null;

// Obtiene la ruta del archivo de la BD (variable DB_PATH o valor por defecto).
// DB_PATH=:memory: crea una BD temporal, útil para las pruebas.
export function obtenerRutaDB() {
    const ruta = process.env.DB_PATH || RUTA_DB_POR_DEFECTO;
    if (ruta === ':memory:') return ruta;
    return path.isAbsolute(ruta) ? ruta : path.resolve(RAIZ_PROYECTO, ruta);
}

// Abre la conexión, crea las tablas si no existen y carga los datos
// iniciales únicamente cuando la base de datos está vacía
export function initDatabase() {
    if (db) return db;

    try {
        const ruta = obtenerRutaDB();
        if (ruta !== ':memory:') {
            mkdirSync(path.dirname(ruta), { recursive: true });
        }

        db = new DatabaseSync(ruta);
        db.exec('PRAGMA foreign_keys = ON;');

        // Creación del esquema (CREATE TABLE IF NOT EXISTS: es repetible)
        if (!existsSync(RUTA_SCHEMA)) {
            throw new Error(`No se encontró el archivo ${RUTA_SCHEMA}`);
        }
        db.exec(readFileSync(RUTA_SCHEMA, 'utf8'));

        // Datos iniciales solo si aún no hay categorías registradas
        const { total } = db.prepare('SELECT COUNT(*) AS total FROM categoria').get();
        if (total === 0 && existsSync(RUTA_SEED)) {
            db.exec(readFileSync(RUTA_SEED, 'utf8'));
        }

        return db;
    } catch (error) {
        console.error('Error al inicializar la base de datos:', error);
        db = null;
        throw error;
    }
}

// Devuelve la conexión activa (la crea en el primer uso)
export function getDb() {
    return db ?? initDatabase();
}

// Cierra la conexión (se usa al finalizar las pruebas)
export function closeDatabase() {
    if (db) {
        db.close();
        db = null;
    }
}

export default {
    initDatabase,
    getDb,
    closeDatabase,
    obtenerRutaDB
};
