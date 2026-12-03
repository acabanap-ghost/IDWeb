-- =====================================================================
-- schema.sql  ·  Academia de Deportes y Defensa Personal
-- Base de datos relacional (SQLite). Todas las sentencias usan SQL
-- estándar, por lo que migrar a MySQL/PostgreSQL solo exige cambiar los
-- tipos de las claves autoincrementales (ver nota al final).
--
-- Modelo (ver modelo-er.png):
--   categoria   1 ──< catalogo      (una categoría agrupa muchos ítems)
--   profesor    1 ──< catalogo      (un profesor dicta muchos ítems; opcional)
--   usuario     1 ──< inscripcion >── 1 catalogo   (N:M resuelta con tabla puente)
-- =====================================================================

PRAGMA foreign_keys = ON;

-- ---------------------------------------------------------------------
-- 1) CATEGORIA: Academias, Aeróbicos, Armas de Fuego, Artículos
--    deportivos, Básquet (y las que el admin cree después).
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS categoria (
    id_categoria  INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre        TEXT NOT NULL UNIQUE COLLATE NOCASE,   -- 'Basquet' = 'basquet'
    descripcion   TEXT
);

-- ---------------------------------------------------------------------
-- 2) PROFESOR: instructores que dictan las clases de la academia.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS profesor (
    id_profesor   INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre        TEXT NOT NULL,
    apellido      TEXT NOT NULL,
    especialidad  TEXT NOT NULL,
    email         TEXT UNIQUE,
    telefono      TEXT
);

-- ---------------------------------------------------------------------
-- 3) CATALOGO: publicaciones (clases, academias y artículos).
--    Es la tabla que consume /api/catalogo.
--    · FK id_categoria  -> categoria  (obligatoria, no se puede borrar
--      una categoría que aún tiene ítems)
--    · FK id_profesor   -> profesor   (opcional; si se borra el profesor
--      el ítem queda sin profesor)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS catalogo (
    id_catalogo     INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre          TEXT NOT NULL,
    descripcion     TEXT NOT NULL,
    precio          NUMERIC(10,2) NOT NULL CHECK (precio >= 0),
    estado          TEXT NOT NULL DEFAULT 'activo'
                    CHECK (estado IN ('activo', 'inactivo')),
    imagen          TEXT,
    id_categoria    INTEGER NOT NULL,
    id_profesor     INTEGER,
    fecha_creacion  TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (id_categoria) REFERENCES categoria (id_categoria)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    FOREIGN KEY (id_profesor)  REFERENCES profesor (id_profesor)
        ON UPDATE CASCADE ON DELETE SET NULL
);

-- ---------------------------------------------------------------------
-- 4) USUARIO: cuentas del sistema (rol admin / user).
--    La contraseña se guarda siempre como hash bcrypt, nunca en claro.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS usuario (
    id_usuario      INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre          TEXT NOT NULL,
    apellido        TEXT,
    email           TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash   TEXT NOT NULL,
    rol             TEXT NOT NULL DEFAULT 'user'
                    CHECK (rol IN ('admin', 'user')),
    fecha_registro  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ---------------------------------------------------------------------
-- 5) INSCRIPCION: tabla puente N:M entre usuario y catalogo
--    (un alumno toma varias clases; una clase tiene varios alumnos).
--    · Al borrar un usuario se borran sus inscripciones (CASCADE).
--    · No se puede borrar un ítem con inscripciones (RESTRICT).
--    · UNIQUE evita inscribirse dos veces a lo mismo.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS inscripcion (
    id_inscripcion     INTEGER PRIMARY KEY AUTOINCREMENT,
    id_usuario         INTEGER NOT NULL,
    id_catalogo        INTEGER NOT NULL,
    fecha_inscripcion  TEXT NOT NULL DEFAULT (datetime('now')),
    estado             TEXT NOT NULL DEFAULT 'pendiente'
                       CHECK (estado IN ('pendiente', 'confirmada', 'cancelada')),
    UNIQUE (id_usuario, id_catalogo),
    FOREIGN KEY (id_usuario)  REFERENCES usuario (id_usuario)
        ON UPDATE CASCADE ON DELETE CASCADE,
    FOREIGN KEY (id_catalogo) REFERENCES catalogo (id_catalogo)
        ON UPDATE CASCADE ON DELETE RESTRICT
);

-- ---------------------------------------------------------------------
-- Índices para las consultas más frecuentes (filtros del catálogo y
-- búsqueda de inscripciones por usuario o por ítem).
-- ---------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_catalogo_categoria   ON catalogo (id_categoria);
CREATE INDEX IF NOT EXISTS idx_catalogo_profesor    ON catalogo (id_profesor);
CREATE INDEX IF NOT EXISTS idx_catalogo_estado      ON catalogo (estado);
CREATE INDEX IF NOT EXISTS idx_inscripcion_usuario  ON inscripcion (id_usuario);
CREATE INDEX IF NOT EXISTS idx_inscripcion_catalogo ON inscripcion (id_catalogo);

-- Nota de portabilidad:
--   MySQL      -> INTEGER PRIMARY KEY AUTOINCREMENT  =>  INT PRIMARY KEY AUTO_INCREMENT
--   PostgreSQL -> INTEGER PRIMARY KEY AUTOINCREMENT  =>  SERIAL PRIMARY KEY
--   (y datetime('now') => CURRENT_TIMESTAMP, quitar PRAGMA y COLLATE NOCASE)
