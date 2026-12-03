-- =====================================================================
-- seed.sql  ·  Datos iniciales de prueba
-- Se ejecuta automáticamente la primera vez (solo si la BD está vacía),
-- o manualmente:  sqlite3 database/academia.db < database/seed.sql
-- Usuarios de prueba (contraseña de ambos: 123456):
--   juan@unsa.edu.pe  -> admin      maria@unsa.edu.pe -> user
-- =====================================================================

BEGIN TRANSACTION;

-- Categorías (los nombres coinciden con los valores del frontend)
INSERT INTO categoria (id_categoria, nombre, descripcion) VALUES
    (1, 'Academias',            'Academias deportivas y de defensa personal'),
    (2, 'Aerobicos',            'Clases grupales de aeróbicos y acondicionamiento físico'),
    (3, 'Armas de Fuego',       'Cursos y artículos de uso autorizado (licencia SUCAMEC vigente)'),
    (4, 'Articulos deportivos', 'Indumentaria y equipamiento deportivo'),
    (5, 'Basquet',              'Formación y artículos de básquet');

-- Profesores
INSERT INTO profesor (id_profesor, nombre, apellido, especialidad, email, telefono) VALUES
    (1, 'Carlos',  'Mamani',   'Básquet',                    'carlos.mamani@academia.pe',  '954000001'),
    (2, 'Lucía',   'Quispe',   'Aeróbicos y acondicionamiento', 'lucia.quispe@academia.pe',  '954000002'),
    (3, 'Ricardo', 'Valdivia', 'Defensa personal',           'ricardo.valdivia@academia.pe', '954000003'),
    (4, 'Andrea',  'Cáceres',  'Seguridad y tiro deportivo', 'andrea.caceres@academia.pe', '954000004');

-- Catálogo (ítems del frontend + algunos adicionales; 1 inactivo para probar filtros)
INSERT INTO catalogo (id_catalogo, nombre, descripcion, precio, estado, imagen, id_categoria, id_profesor) VALUES
    (1,  'Academia de Básquet Juvenil y Adultos',
         'Entrenamiento técnico y táctico en cancha reglamentaria. Horarios flexibles.',
         120.00, 'activo',   'assets/academia-basquet.jpg', 1, 1),
    (2,  'Clases de Aeróbicos y Acondicionamiento',
         'Sesiones grupales de cardio, resistencia y movilidad con instructores certificados.',
         65.00,  'activo',   'assets/aerobicos.jpg',        2, 2),
    (3,  'Pistola Semiautomática 9mm (Uso Autorizado)',
         'Venta exclusiva con licencia SUCAMEC vigente. Incluye maletín y 2 cacerinas.',
         2450.00,'activo',   'assets/defensa.jpg',          3, NULL),
    (4,  'Kit de Guantes y Vendas de Entrenamiento',
         'Material sintético reforzado de alta absorción para sparring y saco.',
         89.90,  'activo',   'assets/guantes.jpg',          4, NULL),
    (5,  'Balón de Básquet Oficial N° 7',
         'Cubierta de cuero compuesto de alto agarre para interiores y exteriores.',
         95.00,  'activo',   'assets/balon.jpg',            5, NULL),
    (6,  'Academia de Defensa Personal',
         'Técnicas de defensa personal y condición física para principiantes e intermedios.',
         90.00,  'activo',   'assets/defensa-personal.jpg', 1, 3),
    (7,  'Curso de Seguridad y Manejo Responsable de Armas de Fuego',
         'Curso teórico-práctico sobre normativa, seguridad y manejo responsable en polígono autorizado. Solo mayores de edad.',
         180.00, 'activo',   NULL,                          3, 4),
    (8,  'Zapatillas de Básquet Profesionales',
         'Amortiguación reforzada y suela de alto agarre. Stock temporalmente agotado.',
         249.90, 'inactivo', NULL,                          5, NULL),
    (9,  'Aeróbicos Funcionales Nocturnos',
         'Rutinas de alta intensidad en horario nocturno, grupos reducidos.',
         55.00,  'activo',   NULL,                          2, 2),
    (10, 'Escuela de Minibásquet (6 a 12 años)',
         'Iniciación deportiva para niños con enfoque lúdico y trabajo en equipo.',
         70.00,  'activo',   NULL,                          5, 1);

-- Usuarios (hash bcrypt de la contraseña 123456)
INSERT INTO usuario (id_usuario, nombre, apellido, email, password_hash, rol) VALUES
    (1, 'Juan',  'Pérez', 'juan@unsa.edu.pe',  '$2b$10$h/aa9DeWta4QkG43yNmDz.RBvTzVfVHY0Fg3WhRSZA6d4SMRvWtte', 'admin'),
    (2, 'María', 'López', 'maria@unsa.edu.pe', '$2b$10$r0waBM9IedRfzd7DqRzldem9Ieq8x.929IK/szc3rO2W6ikdxWryu', 'user');

-- Inscripciones de ejemplo (relación N:M usuario <-> catálogo)
INSERT INTO inscripcion (id_usuario, id_catalogo, estado) VALUES
    (2, 1, 'confirmada'),
    (2, 2, 'pendiente'),
    (1, 6, 'confirmada');

COMMIT;
