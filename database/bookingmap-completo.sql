-- =====================================================
-- BOOKINGMAP CHILE - BASE DE DATOS COMPLETA
-- Sistema de Reservas de Servicios en Santiago
-- =====================================================

-- Crear base de datos si no existe
IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'BookingMapDB')
BEGIN
    CREATE DATABASE BookingMapDB;
END
GO

USE BookingMapDB;
GO

-- =====================================================
-- TABLA: Usuarios
-- Almacena información de clientes y administradores
-- =====================================================
IF OBJECT_ID('Usuarios', 'U') IS NOT NULL DROP TABLE Usuarios;
GO

CREATE TABLE Usuarios (
    id INT PRIMARY KEY IDENTITY(1,1),
    nombre NVARCHAR(100) NOT NULL,
    email NVARCHAR(100) UNIQUE NOT NULL,
    telefono NVARCHAR(20),
    contraseña NVARCHAR(255) NOT NULL,
    rol NVARCHAR(20) DEFAULT 'usuario' CHECK (rol IN ('usuario', 'admin')),
    fecha_creacion DATETIME DEFAULT GETDATE(),
    activo BIT DEFAULT 1
);
GO

-- =====================================================
-- TABLA: Negocios
-- Almacena PYMEs y Empresas con sus ubicaciones
-- =====================================================
IF OBJECT_ID('Negocios', 'U') IS NOT NULL DROP TABLE Negocios;
GO

CREATE TABLE Negocios (
    id INT PRIMARY KEY IDENTITY(1,1),
    nombre NVARCHAR(200) NOT NULL,
    categoria NVARCHAR(100) NOT NULL,
    tipo NVARCHAR(20) DEFAULT 'pyme' CHECK (tipo IN ('pyme', 'empresa')),
    latitud FLOAT NOT NULL,
    longitud FLOAT NOT NULL,
    direccion NVARCHAR(300),
    telefono NVARCHAR(20),
    servicios NVARCHAR(MAX),
    calificacion FLOAT DEFAULT 0,
    fecha_creacion DATETIME DEFAULT GETDATE(),
    activo BIT DEFAULT 1
);
GO

-- =====================================================
-- TABLA: HorariosNegocios
-- Horarios de atención por día para PYMEs
-- =====================================================
IF OBJECT_ID('HorariosNegocios', 'U') IS NOT NULL DROP TABLE HorariosNegocios;
GO

CREATE TABLE HorariosNegocios (
    id INT PRIMARY KEY IDENTITY(1,1),
    negocio_id INT NOT NULL,
    dia_semana NVARCHAR(20) NOT NULL CHECK (dia_semana IN ('Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo')),
    hora_apertura TIME NOT NULL,
    hora_cierre TIME NOT NULL,
    intervalo_citas INT DEFAULT 30, -- minutos entre citas
    activo BIT DEFAULT 1,
    FOREIGN KEY (negocio_id) REFERENCES Negocios(id) ON DELETE CASCADE
);
GO

-- =====================================================
-- TABLA: Reservas
-- Registro de citas agendadas por usuarios
-- =====================================================
IF OBJECT_ID('Reservas', 'U') IS NOT NULL DROP TABLE Reservas;
GO

CREATE TABLE Reservas (
    id INT PRIMARY KEY IDENTITY(1,1),
    usuario_id INT NOT NULL,
    negocio_id INT NOT NULL,
    nombre_negocio NVARCHAR(200) NOT NULL,
    direccion_negocio NVARCHAR(300),
    nombre_usuario NVARCHAR(100) NOT NULL,
    email_usuario NVARCHAR(100) NOT NULL,
    fecha DATE NOT NULL,
    hora TIME NOT NULL,
    servicio NVARCHAR(200),
    notas NVARCHAR(500),
    estado NVARCHAR(20) DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'confirmada', 'cancelada', 'completada')),
    fecha_creacion DATETIME DEFAULT GETDATE(),
    FOREIGN KEY (usuario_id) REFERENCES Usuarios(id),
    FOREIGN KEY (negocio_id) REFERENCES Negocios(id)
);
GO

-- =====================================================
-- TABLA: Calificaciones
-- Reseñas y puntuaciones de usuarios
-- =====================================================
IF OBJECT_ID('Calificaciones', 'U') IS NOT NULL DROP TABLE Calificaciones;
GO

CREATE TABLE Calificaciones (
    id INT PRIMARY KEY IDENTITY(1,1),
    usuario_id INT NOT NULL,
    negocio_id INT NOT NULL,
    reserva_id INT,
    puntuacion INT NOT NULL CHECK (puntuacion BETWEEN 1 AND 5),
    comentario NVARCHAR(1000),
    fecha_creacion DATETIME DEFAULT GETDATE(),
    FOREIGN KEY (usuario_id) REFERENCES Usuarios(id),
    FOREIGN KEY (negocio_id) REFERENCES Negocios(id),
    FOREIGN KEY (reserva_id) REFERENCES Reservas(id)
);
GO

-- =====================================================
-- DATOS INICIALES: Usuarios
-- =====================================================
INSERT INTO Usuarios (nombre, email, telefono, contraseña, rol) VALUES
('Administrador', 'admin@bookingmap.cl', '+56912345678', '$2b$10$abcdefghijklmnopqrstuvwxyz123456789', 'admin'),
('Juan Pérez', 'juan@gmail.com', '+56987654321', '$2b$10$abcdefghijklmnopqrstuvwxyz123456789', 'usuario'),
('María González', 'maria@gmail.com', '+56965432187', '$2b$10$abcdefghijklmnopqrstuvwxyz123456789', 'usuario');
GO

-- =====================================================
-- DATOS INICIALES: Negocios (PYMEs)
-- =====================================================
INSERT INTO Negocios (nombre, categoria, tipo, latitud, longitud, direccion, telefono, servicios) VALUES
('Barbería El Corte Perfecto', 'Belleza', 'pyme', -33.4372, -70.6506, 'Av. Providencia 1234, Santiago', '+56223456789', 'Corte de cabello,Afeitado,Barba,Tinte'),
('Salón de Belleza Elegancia', 'Belleza', 'pyme', -33.4489, -70.6693, 'Av. Apoquindo 5678, Las Condes', '+56229876543', 'Corte,Peinado,Manicure,Pedicure,Maquillaje'),
('Taller Mecánico RapidAuto', 'Automotriz', 'pyme', -33.4569, -70.6483, 'Av. Vicuña Mackenna 9012, Ñuñoa', '+56227654321', 'Mantención,Reparación,Cambio de aceite,Revisión técnica'),
('Consultorio Dental Sonrisa', 'Salud', 'pyme', -33.4250, -70.6100, 'Av. Irarrázaval 3456, Ñuñoa', '+56225551234', 'Limpieza dental,Ortodoncia,Extracción,Blanqueamiento');
GO

-- =====================================================
-- DATOS INICIALES: Negocios (Empresas)
-- =====================================================
INSERT INTO Negocios (nombre, categoria, tipo, latitud, longitud, direccion, telefono, servicios) VALUES
('Falabella Mall Plaza', 'Comercio', 'empresa', -33.4152, -70.6069, 'Av. Vicuña Mackenna 7110, La Florida', '+56226001000', 'Retail'),
('Líder Express', 'Supermercado', 'empresa', -33.4419, -70.6542, 'Av. Providencia 2330, Providencia', '+56226002000', 'Supermercado'),
('Banco de Chile Sucursal Centro', 'Finanzas', 'empresa', -33.4378, -70.6504, 'Av. Libertador Bernardo O''Higgins 949, Santiago', '+56226003000', 'Servicios bancarios');
GO

-- =====================================================
-- DATOS INICIALES: Horarios para PYMEs
-- =====================================================

-- Barbería El Corte Perfecto (ID: 1)
INSERT INTO HorariosNegocios (negocio_id, dia_semana, hora_apertura, hora_cierre, intervalo_citas) VALUES
(1, 'Lunes', '09:00', '19:00', 30),
(1, 'Martes', '09:00', '19:00', 30),
(1, 'Miércoles', '09:00', '19:00', 30),
(1, 'Jueves', '09:00', '19:00', 30),
(1, 'Viernes', '09:00', '19:00', 30),
(1, 'Sábado', '10:00', '14:00', 30);
GO

-- Salón de Belleza Elegancia (ID: 2)
INSERT INTO HorariosNegocios (negocio_id, dia_semana, hora_apertura, hora_cierre, intervalo_citas) VALUES
(2, 'Lunes', '10:00', '20:00', 45),
(2, 'Martes', '10:00', '20:00', 45),
(2, 'Miércoles', '10:00', '20:00', 45),
(2, 'Jueves', '10:00', '20:00', 45),
(2, 'Viernes', '10:00', '20:00', 45),
(2, 'Sábado', '09:00', '18:00', 45),
(2, 'Domingo', '10:00', '15:00', 45);
GO

-- Taller Mecánico RapidAuto (ID: 3)
INSERT INTO HorariosNegocios (negocio_id, dia_semana, hora_apertura, hora_cierre, intervalo_citas) VALUES
(3, 'Lunes', '08:00', '18:00', 60),
(3, 'Martes', '08:00', '18:00', 60),
(3, 'Miércoles', '08:00', '18:00', 60),
(3, 'Jueves', '08:00', '18:00', 60),
(3, 'Viernes', '08:00', '18:00', 60),
(3, 'Sábado', '09:00', '13:00', 60);
GO

-- Consultorio Dental Sonrisa (ID: 4)
INSERT INTO HorariosNegocios (negocio_id, dia_semana, hora_apertura, hora_cierre, intervalo_citas) VALUES
(4, 'Lunes', '09:00', '18:00', 30),
(4, 'Martes', '09:00', '18:00', 30),
(4, 'Miércoles', '09:00', '18:00', 30),
(4, 'Jueves', '09:00', '18:00', 30),
(4, 'Viernes', '09:00', '18:00', 30);
GO

-- =====================================================
-- DATOS INICIALES: Reservas de ejemplo
-- =====================================================
INSERT INTO Reservas (usuario_id, negocio_id, nombre_negocio, direccion_negocio, nombre_usuario, email_usuario, fecha, hora, servicio, estado) VALUES
(2, 1, 'Barbería El Corte Perfecto', 'Av. Providencia 1234, Santiago', 'Juan Pérez', 'juan@gmail.com', '2025-01-20', '10:00', 'Corte de cabello', 'confirmada'),
(3, 2, 'Salón de Belleza Elegancia', 'Av. Apoquindo 5678, Las Condes', 'María González', 'maria@gmail.com', '2025-01-21', '15:00', 'Manicure y Pedicure', 'pendiente'),
(2, 4, 'Consultorio Dental Sonrisa', 'Av. Irarrázaval 3456, Ñuñoa', 'Juan Pérez', 'juan@gmail.com', '2025-01-22', '11:30', 'Limpieza dental', 'pendiente');
GO

-- =====================================================
-- DATOS INICIALES: Calificaciones
-- =====================================================
INSERT INTO Calificaciones (usuario_id, negocio_id, puntuacion, comentario) VALUES
(2, 1, 5, 'Excelente servicio, muy profesionales y atentos.'),
(3, 2, 4, 'Muy buena atención, solo tardaron un poco más de lo esperado.'),
(2, 3, 5, 'Rapidísimo y muy bien hecho, lo recomiendo totalmente.');
GO

-- =====================================================
-- TRIGGER: Actualizar calificación promedio
-- =====================================================
IF OBJECT_ID('trg_ActualizarCalificacion', 'TR') IS NOT NULL
    DROP TRIGGER trg_ActualizarCalificacion;
GO

CREATE TRIGGER trg_ActualizarCalificacion
ON Calificaciones
AFTER INSERT, UPDATE, DELETE
AS
BEGIN
    SET NOCOUNT ON;
    
    -- Actualizar calificación promedio para negocios afectados
    UPDATE n
    SET n.calificacion = ISNULL(
        (SELECT AVG(CAST(c.puntuacion AS FLOAT))
         FROM Calificaciones c
         WHERE c.negocio_id = n.id), 0)
    FROM Negocios n
    WHERE n.id IN (
        SELECT DISTINCT negocio_id FROM inserted
        UNION
        SELECT DISTINCT negocio_id FROM deleted
    );
END;
GO

-- =====================================================
-- VISTA: Resumen de Negocios
-- =====================================================
IF OBJECT_ID('v_ResumenNegocios', 'V') IS NOT NULL
    DROP VIEW v_ResumenNegocios;
GO

CREATE VIEW v_ResumenNegocios AS
SELECT 
    n.id,
    n.nombre,
    n.categoria,
    n.tipo,
    n.latitud,
    n.longitud,
    n.direccion,
    n.telefono,
    n.servicios,
    n.calificacion,
    COUNT(DISTINCT r.id) AS total_reservas,
    COUNT(DISTINCT c.id) AS total_calificaciones
FROM Negocios n
LEFT JOIN Reservas r ON n.id = r.negocio_id
LEFT JOIN Calificaciones c ON n.id = c.negocio_id
WHERE n.activo = 1
GROUP BY n.id, n.nombre, n.categoria, n.tipo, n.latitud, n.longitud, 
         n.direccion, n.telefono, n.servicios, n.calificacion;
GO

-- =====================================================
-- ÍNDICES para mejorar rendimiento
-- =====================================================
CREATE INDEX idx_negocios_categoria ON Negocios(categoria);
CREATE INDEX idx_negocios_tipo ON Negocios(tipo);
CREATE INDEX idx_negocios_activo ON Negocios(activo);
CREATE INDEX idx_reservas_fecha ON Reservas(fecha);
CREATE INDEX idx_reservas_usuario ON Reservas(usuario_id);
CREATE INDEX idx_reservas_negocio ON Reservas(negocio_id);
CREATE INDEX idx_horarios_negocio ON HorariosNegocios(negocio_id);
CREATE INDEX idx_calificaciones_negocio ON Calificaciones(negocio_id);
GO

-- =====================================================
-- FIN DEL SCRIPT
-- =====================================================
PRINT 'Base de datos BookingMap Chile creada exitosamente';
PRINT 'Tablas: Usuarios, Negocios, HorariosNegocios, Reservas, Calificaciones';
PRINT 'Datos de ejemplo insertados correctamente';
GO
