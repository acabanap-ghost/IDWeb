
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS categoria (
    id_categoria  INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre        TEXT NOT NULL UNIQUE COLLATE NOCASE, 
    descripcion   TEXT
);

CREATE TABLE IF NOT EXISTS profesor (
    id_profesor   INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre        TEXT NOT NULL,
    apellido      TEXT NOT NULL,
    especialidad  TEXT NOT NULL,
    email         TEXT UNIQUE,
    telefono      TEXT
);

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

CREATE INDEX IF NOT EXISTS idx_catalogo_categoria   ON catalogo (id_categoria);
CREATE INDEX IF NOT EXISTS idx_catalogo_profesor    ON catalogo (id_profesor);
CREATE INDEX IF NOT EXISTS idx_catalogo_estado      ON catalogo (estado);
CREATE INDEX IF NOT EXISTS idx_inscripcion_usuario  ON inscripcion (id_usuario);
CREATE INDEX IF NOT EXISTS idx_inscripcion_catalogo ON inscripcion (id_catalogo);

-- Nota de portabilidad:
--   MySQL      -> INTEGER PRIMARY KEY AUTOINCREMENT  =>  INT PRIMARY KEY AUTO_INCREMENT
--   PostgreSQL -> INTEGER PRIMARY KEY AUTOINCREMENT  =>  SERIAL PRIMARY KEY
--   (y datetime('now') => CURRENT_TIMESTAMP, quitar PRAGMA y COLLATE NOCASE)
