# Base de Datos BookingMap Chile

## Descripción
Base de datos completa para el sistema de reservas BookingMap Chile. Incluye toda la estructura de tablas, relaciones, datos de ejemplo, triggers, vistas e índices.

## Archivo Principal
- **bookingmap-completo.sql** - Script SQL único que contiene TODO lo necesario

## Estructura de Tablas

### 1. Usuarios
Almacena clientes y administradores del sistema.
- `id`: Identificador único
- `nombre`: Nombre completo
- `email`: Correo electrónico (único)
- `telefono`: Número de contacto
- `contraseña`: Hash de contraseña
- `rol`: 'usuario' o 'admin'
- `fecha_creacion`: Fecha de registro
- `activo`: Estado de la cuenta

### 2. Negocios
Registra PYMEs y Empresas con sus ubicaciones.
- `id`: Identificador único
- `nombre`: Nombre del negocio
- `categoria`: Categoría (Belleza, Automotriz, Salud, etc.)
- `tipo`: 'pyme' o 'empresa'
- `latitud/longitud`: Coordenadas GPS
- `direccion`: Dirección física
- `telefono`: Teléfono de contacto
- `servicios`: Lista de servicios ofrecidos
- `calificacion`: Promedio de calificaciones (calculado automáticamente)
- `activo`: Estado del negocio

### 3. HorariosNegocios
Horarios de atención por día para PYMEs.
- `id`: Identificador único
- `negocio_id`: Referencia al negocio
- `dia_semana`: Día de la semana
- `hora_apertura`: Hora de inicio
- `hora_cierre`: Hora de cierre
- `intervalo_citas`: Minutos entre citas disponibles
- `activo`: Estado del horario

### 4. Reservas
Citas agendadas por usuarios.
- `id`: Identificador único
- `usuario_id`: Cliente que reserva
- `negocio_id`: Negocio reservado
- `fecha`: Fecha de la cita
- `hora`: Hora de la cita
- `servicio`: Servicio solicitado
- `estado`: 'pendiente', 'confirmada', 'cancelada', 'completada'
- `notas`: Observaciones adicionales

### 5. Calificaciones
Reseñas y puntuaciones de usuarios.
- `id`: Identificador único
- `usuario_id`: Usuario que califica
- `negocio_id`: Negocio calificado
- `reserva_id`: Reserva relacionada (opcional)
- `puntuacion`: Estrellas (1-5)
- `comentario`: Texto de la reseña
- `fecha_creacion`: Fecha de la calificación

## Instalación

### Opción 1: SQL Server Management Studio (SSMS)
1. Abrir SSMS
2. Conectar a tu servidor SQL Server
3. Abrir el archivo `bookingmap-completo.sql`
4. Ejecutar el script completo (F5)

### Opción 2: Línea de comandos
\`\`\`bash
sqlcmd -S localhost -U sa -P TuContraseña -i database/bookingmap-completo.sql
\`\`\`

### Opción 3: Azure Data Studio
1. Abrir Azure Data Studio
2. Conectar a SQL Server
3. Abrir archivo `bookingmap-completo.sql`
4. Ejecutar el script

## Datos de Ejemplo Incluidos

### Usuarios
- Admin: admin@bookingmap.cl
- Juan Pérez: juan@gmail.com
- María González: maria@gmail.com

### Negocios (PYMEs con horarios)
- Barbería El Corte Perfecto
- Salón de Belleza Elegancia
- Taller Mecánico RapidAuto
- Consultorio Dental Sonrisa

### Negocios (Empresas sin reservas)
- Falabella Mall Plaza
- Líder Express
- Banco de Chile Sucursal Centro

## Características Especiales

### Trigger Automático
El trigger `trg_ActualizarCalificacion` actualiza automáticamente el promedio de calificaciones cuando se inserta, actualiza o elimina una calificación.

### Vista Optimizada
La vista `v_ResumenNegocios` proporciona un resumen completo de cada negocio con sus estadísticas.

### Índices
Índices creados para optimizar las consultas más frecuentes en categorías, fechas, usuarios y negocios.

## Configuración en Node.js

Actualiza tu archivo `.env` con:
\`\`\`env
DB_SERVER=localhost
DB_DATABASE=BookingMapDB
DB_USER=sa
DB_PASSWORD=TuContraseñaSegura123!
DB_PORT=1433
\`\`\`

## Verificación

Después de ejecutar el script, verifica con:
\`\`\`sql
-- Ver todas las tablas
SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_TYPE = 'BASE TABLE';

-- Contar registros
SELECT 'Usuarios' as Tabla, COUNT(*) as Total FROM Usuarios
UNION ALL
SELECT 'Negocios', COUNT(*) FROM Negocios
UNION ALL
SELECT 'HorariosNegocios', COUNT(*) FROM HorariosNegocios
UNION ALL
SELECT 'Reservas', COUNT(*) FROM Reservas
UNION ALL
SELECT 'Calificaciones', COUNT(*) FROM Calificaciones;
\`\`\`

## Mantenimiento

### Respaldo
\`\`\`sql
BACKUP DATABASE BookingMapDB TO DISK = 'C:\Backups\BookingMapDB.bak';
\`\`\`

### Restauración
\`\`\`sql
RESTORE DATABASE BookingMapDB FROM DISK = 'C:\Backups\BookingMapDB.bak';
\`\`\`

## Soporte
Para problemas con la base de datos, revisar:
1. SQL Server está corriendo
2. Puerto 1433 está abierto
3. Credenciales correctas en `.env`
4. Firewall permite conexiones a SQL Server
