-- Crear la base de datos
CREATE DATABASE GymManager;
GO

drop database GymManager

USE GymManager;
GO

-- Tabla de usuarios
CREATE TABLE Users (
    idUser INT IDENTITY(1,1) PRIMARY KEY,
    username NVARCHAR(100) NOT NULL UNIQUE,
    Pass NVARCHAR(256) NOT NULL,
    role NVARCHAR(20) CHECK (role IN ('admin', 'trainer')) NOT NULL
);

-- Tabla Persona (clase base)
CREATE TABLE Persona (
    idPersona INT PRIMARY KEY IDENTITY(1,1),
	idUser int null,
    nombre NVARCHAR(100) NOT NULL,
    apellidos NVARCHAR(100) NOT NULL,
    fechaNac DATE,
    email NVARCHAR(150) UNIQUE NOT NULL,
    telefono NVARCHAR(20),
    estado BIT DEFAULT 1, -- 1 = Activo, 0 = Inactivo
    fechaRegistro DATETIME DEFAULT GETDATE(),
	FOREIGN KEY (idUser) REFERENCES Users(idUser)
);



-- Tabla Entrenador (hereda de Persona)
CREATE TABLE Entrenador (
    idEntrenador INT PRIMARY KEY IDENTITY(1,1),
    idPersona INT NOT NULL,
    experiencia NVARCHAR(200),
    especialidad NVARCHAR(100),
    FOREIGN KEY (idPersona) REFERENCES Persona(idPersona)
);

CREATE TABLE tipoMembresia(
	idTipoMen INT PRIMARY KEY IDENTITY(1,1),
	nombre varchar(50),
	descripcion varchar(100)
);

-- Tabla Socio (hereda de Persona)
CREATE TABLE Socio (
    idSocio INT PRIMARY KEY IDENTITY(1,1),
    idPersona INT NOT NULL,
    idTipoMem int not null,
    fechaVen DATE NOT NULL,
    FOREIGN KEY (idPersona) REFERENCES Persona(idPersona),
	FOREIGN KEY (idTipoMem) REFERENCES tipoMembresia(idTipoMen)
);

-- Tabla de rutinas
CREATE TABLE rutina (
    idRutina INT IDENTITY(1,1) PRIMARY KEY,
    nombre NVARCHAR(100) NOT NULL,
    descripcion NVARCHAR(300),
    nivel NVARCHAR(20) CHECK (nivel IN ('principiante', 'intermedio', 'avanzado')),
    duracion INT,
    fechaCreacion DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de ejercicios
CREATE TABLE ejercicio (
    idEjercicio INT IDENTITY(1,1) PRIMARY KEY,
	idRutina INT NOT NULL,
    nombre NVARCHAR(100) NOT NULL,
    descripcion NVARCHAR(300),
    series INT,
    repeticiones INT,
    peso DECIMAL(5,2)

	FOREIGN KEY (idRutina) REFERENCES rutina(idRutina),
);

CREATE TABLE detalleRutina(
	idDetalle INT IDENTITY(1,1) PRIMARY KEY,
	idSocio int not null,
	idEntrenador int not null,
	idRutina int not null,

	FOREIGN KEY (idSocio) REFERENCES socio (idSocio),
	FOREIGN KEY (idEntrenador)REFERENCES entrenador (idEntrenador),
	FOREIGN KEY (idRutina) REFERENCES rutina (idRutina)
);
create table tipoPago (
	idTipo INT PRIMARY KEY IDENTITY(1,1),
	nombre varchar (30),
	descripcion varchar(100)
);



ALTER TABLE Pagos
add estado BIT DEFAULT 1


-- Pagos
CREATE TABLE Pagos (
    idPago INT IDENTITY(1,1) PRIMARY KEY,
    idSocio INT NOT NULL,
    fechaPago DATE,
    monto DECIMAL(10,2),
    idTipoPago int not null,
    fechaVen DATE,
    estado BIT DEFAULT 1,
    FOREIGN KEY (idSocio) REFERENCES socio(idSocio),
	FOREIGN KEY (idTipoPAgo) REFERENCES tipoPago(idTipo)
);


/*ALTER TABLE asistencia
DROP COLUMN duracion;

ALTER TABLE asistencia
ADD duracion AS (
    CASE
        WHEN horaEntrada IS NOT NULL AND horaSalida IS NOT NULL THEN
            DATEDIFF(
                MINUTE,
                CAST(fecha AS DATETIME) + CAST(horaEntrada AS DATETIME),
                CAST(fecha AS DATETIME) + CAST(horaSalida AS DATETIME)
            )
        ELSE NULL
    END
);*/




-- Asistencias
CREATE TABLE asistencia (
    idAsistencia INT IDENTITY(1,1) PRIMARY KEY,
    idSocio INT NOT NULL,
    fecha DATE,
    horaEntrada TIME,
    horaSalida TIME,
    duracion AS (
    CASE
            WHEN horaEntrada IS NOT NULL AND horaSalida IS NOT NULL THEN
                DATEDIFF(
                    MINUTE,
                    CAST(fecha AS DATETIME) + CAST(horaEntrada AS DATETIME),
                    CAST(fecha AS DATETIME) + CAST(horaSalida AS DATETIME)
                )
            ELSE NULL
        END
    );
 -- duración calculada automáticamente
	estado BIT DEFAULT 1,
    FOREIGN KEY (idSocio) REFERENCES socio(idSocio)
);

select * from Rutina 
select * from Pagos
select * from Users 
select * from tipoMembresia 

INSERT INTO tipoPago (nombre, descripcion)
VALUES 
('Efectivo', 'Pago en efectivo'),
('Tarjeta', 'Pago con tarjeta de débito o crédito'),
('Transferencia', 'Pago por transferencia bancaria');


INSERT INTO rutina (nombre, descripcion, nivel, duracion)
VALUES
('Rutina Full Body', 'Rutina completa para trabajar todo el cuerpo, ideal para principiantes.', 'principiante', 45),
('Rutina Quema Grasa', 'Entrenamiento cardiovascular y tonificación para perder grasa rápidamente.', 'intermedio', 60),
('Rutina Fuerza Avanzada', 'Programa de pesas diseñado para aumentar masa muscular y fuerza.', 'avanzado', 75),
('Rutina HIIT Express', 'Ejercicios de alta intensidad en intervalos cortos para mejorar resistencia.', 'intermedio', 30),
('Rutina Core y Estabilización', 'Rutina enfocada en abdomen y zona lumbar, mejora el equilibrio y postura.', 'principiante', 40);


INSERT INTO Users (username, Pass, role)
VALUES ('jvasquez', '12345678', 'admin');


INSERT INTO tipoMembresia (nombre, descripcion)
VALUES
('Basica', 'Acceso general al gimnasio y uso de máquinas principales'),
('Premium', 'Incluye clases grupales, zona de pesas y entrenamiento funcional'),
('VIP', 'Acceso total + entrenador personal y sala exclusiva');

select * from Socio
select * from Persona
select * from tipoMembresia

select*from Pagos

----*** Procedimientos almacenadossss ***-----
-- insertar users
CREATE PROCEDURE insertar_User
    @username NVARCHAR(100),
    @Pass NVARCHAR(256),
    @role NVARCHAR(20)
AS
BEGIN
    INSERT INTO Users (username, Pass, role)
    VALUES (@username, @Pass, @role);

    SELECT SCOPE_IDENTITY() AS idUser; -- Devuelve el ID generado
END

---- mostrar Useres ___
CREATE PROCEDURE obtener_Users
AS
BEGIN
    SELECT * FROM Users;
END

--- actualizar users

CREATE PROCEDURE actualizar_User
    @idUser INT,
    @username NVARCHAR(100),
    @Pass NVARCHAR(256),
    @role NVARCHAR(20)
AS
BEGIN
    UPDATE Users
    SET username = @username,
        Pass = @Pass,
        role = @role
    WHERE idUser = @idUser;
END

---- eliminar usuario--

CREATE PROCEDURE eliminar_User
    @idUser INT
AS
BEGIN
    DELETE FROM Users WHERE idUser = @idUser;
END

----- ** personaaaaa **

CREATE PROCEDURE obtener_Persona
AS
BEGIN
    SELECT * FROM Persona;
END


delete  from Persona where idPersona = 1



---- *** Rutinaaaaaass completassssssasdaadsad **------

----+++ insertar rutina sola +++++ ---
CREATE PROCEDURE insertar_Rutina
    @nombre NVARCHAR(100),
    @descripcion NVARCHAR(300),
    @nivel NVARCHAR(20),
    @duracion INT,
    @fecha DATETIME
AS
BEGIN
    INSERT INTO rutina (nombre, descripcion, nivel, duracion, fechaCreacion)
    VALUES (@nombre, @descripcion, @nivel, @duracion, @fecha);
    SELECT SCOPE_IDENTITY() AS idRutina;
END

--- mostrar rutina

CREATE PROCEDURE mostrar_Rutina
AS
BEGIN
    SELECT *
    FROM rutina;
END


---- ******************* insertar a detalleRutina con socios, entrenador, rutina
--El tipo de tabla DetalleEjercicioses una estructura especial de SQL Server que se usa para enviar una 
--tabla (colección de registros) como parámetro a un procedimiento almacenado.

CREATE TYPE DetalleEjercicios AS TABLE (
    nombre NVARCHAR(100),
    descripcion NVARCHAR(300),
    series INT,
    repeticiones INT,
    peso DECIMAL(5,2)
);

--- insertar rutina completa
drop procedure crearRutinaCompleta

CREATE PROCEDURE crearRutinaCompleta
    @nombre NVARCHAR(100),
    @descripcion NVARCHAR(300),
    @nivel NVARCHAR(20),
    @duracion INT,
    @idSocio INT,
    @idEntrenador INT,
    -- Parámetros para los ejercicios: se recomienda enviarlos como un tipo tabla (TVP)
    @ejercicios DetalleEjercicios READONLY   -- Tabla de ejercicios personalizada
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;
        
        -- 1. Crear la rutina
        INSERT INTO rutina (nombre, descripcion, nivel, duracion)
        VALUES (@nombre, @descripcion, @nivel, @duracion);
        
        DECLARE @idRutina INT = SCOPE_IDENTITY();

        -- 2. Insertar ejercicios asociados (debe existir el tipo tabla DetalleEjercicios)
        INSERT INTO ejercicio (idRutina, nombre, descripcion, series, repeticiones, peso)
        SELECT 
            @idRutina,
            nombre,
            descripcion,
            series,
            repeticiones,
            peso
        FROM @ejercicios;

        -- 3. Asignar la rutina al socio y entrenador
        INSERT INTO detalleRutina (idSocio, idEntrenador, idRutina)
        VALUES (@idSocio, @idEntrenador, @idRutina);

        COMMIT TRANSACTION;
        -- Retorna el idRutina creado y éxito
        SELECT @idRutina AS idRutina, 1 AS creado;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        SELECT NULL AS idRutina, 0 AS creado, ERROR_MESSAGE() AS error;
    END CATCH
END


---- *** mostrar rutina completa

--- * mostrar rutinaCompleta
drop PROCEDURE mostrarRutinasCompletas

CREATE PROCEDURE mostrarRutinasCompletas
AS
BEGIN
    SELECT
        dr.idDetalle,
        
        r.idRutina,
        r.nombre AS nombreRutina,
        r.descripcion AS descripcionRutina,
        r.nivel,
        r.duracion,
        r.fechaCreacion,

        -- Ejercicio
        e.idEjercicio,
        e.nombre AS nombreEjercicio,
        e.descripcion AS descripcionEjercicio,
        e.series,
        e.repeticiones,
        e.peso,

        -- Socio + Persona 
        dr.idSocio,
        ps.nombre AS nombreSocio,
        ps.apellidos AS apellidosSocio,
        ps.email AS emailSocio,
        ps.telefono AS telefonoSocio,

        -- Entrenador + Persona
        dr.idEntrenador,
        pe.nombre AS nombreEntrenador,
        pe.apellidos AS apellidosEntrenador,
        pe.email AS emailEntrenador,
        pe.telefono AS telefonoEntrenador,
        en.experiencia,
        en.especialidad

    FROM rutina r
    INNER JOIN ejercicio e ON r.idRutina = e.idRutina
    INNER JOIN detalleRutina dr ON r.idRutina = dr.idRutina
    INNER JOIN Socio s ON dr.idSocio = s.idSocio
    INNER JOIN Persona ps ON s.idPersona = ps.idPersona
    INNER JOIN Entrenador en ON dr.idEntrenador = en.idEntrenador
    INNER JOIN Persona pe ON en.idPersona = pe.idPersona
    ORDER BY r.idRutina, e.idEjercicio;
END

EXEC mostrarRutinasCompletas;

select * from detalleRutina
select * from Entrenador

select * from ejercicio

----- *** eliminar Rutina completa ++++----

drop procedure eliminarPorDetalleRutina

CREATE PROCEDURE eliminarPorDetalleRutina
    @idDetalle INT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;

        -- 1. Obtener idRutina asociado al detalle
        DECLARE @idRutina INT;
        SELECT @idRutina = idRutina FROM detalleRutina WHERE idDetalle = @idDetalle;

        -- 2. Eliminar el detalle específico
        DELETE FROM detalleRutina WHERE idDetalle = @idDetalle;

        -- 3. Eliminar todos los ejercicios de la rutina
        DELETE FROM ejercicio WHERE idRutina = @idRutina;

        -- 4. Eliminar la rutina
        DELETE FROM rutina WHERE idRutina = @idRutina;

        COMMIT TRANSACTION;
        SELECT 1 AS eliminado;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        SELECT 0 AS eliminado, ERROR_MESSAGE() AS error;
    END CATCH
END



EXEC eliminarPorDetalleRutina @idDetalle = 2

select * from Entrenador

-- ******* actualizar detalleRutinaCompleta

CREATE PROCEDURE actualizarDetalleRutinaCompleta
    @idDetalle INT,
    @nombre NVARCHAR(100),
    @descripcion NVARCHAR(300),
    @nivel NVARCHAR(20),
    @duracion INT,
    @idSocio INT,
    @idEntrenador INT,
    @ejercicios DetalleEjercicios READONLY
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;
        
        -- 1. Obtener idRutina actual desde el detalle
        DECLARE @idRutina INT;
        SELECT @idRutina = idRutina FROM detalleRutina WHERE idDetalle = @idDetalle;
        
        -- 2. Actualizar rutina
        UPDATE rutina
        SET nombre = @nombre,
            descripcion = @descripcion,
            nivel = @nivel,
            duracion = @duracion
        WHERE idRutina = @idRutina;
        
        -- 3. Actualizar socio y entrenador en el detalle
        UPDATE detalleRutina
        SET idSocio = @idSocio,
            idEntrenador = @idEntrenador
        WHERE idDetalle = @idDetalle;
        
        -- 4. Borrar los ejercicios viejos de la rutina
        DELETE FROM ejercicio WHERE idRutina = @idRutina;
        
        -- 5. Insertar los ejercicios nuevos
        INSERT INTO ejercicio (idRutina, nombre, descripcion, series, repeticiones, peso)
        SELECT @idRutina, nombre, descripcion, series, repeticiones, peso
        FROM @ejercicios;
        
        COMMIT TRANSACTION;
        SELECT 1 AS actualizado;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        SELECT 0 AS actualizado, ERROR_MESSAGE() AS error;
    END CATCH
END





----------** SOCIOSSSS **--------------
---* registro de socio ** __________
drop PROCEDURE registrar_PersonaSocio

CREATE PROCEDURE registrar_PersonaSocio
    @idUser INT = NULL,           -- Puede ser null
    @nombre NVARCHAR(100),
    @apellidos NVARCHAR(100),
    @fechaNac DATE,
    @email NVARCHAR(150),
    @telefono NVARCHAR(20),
    @estado BIT = 1,              -- 1 activo, 0 inactivo
    @fechaRegis DATETIME,
    @idTipoMem INT,
    @fechaVen DATE
AS
BEGIN
    SET NOCOUNT ON;

    -- 1. Insertar Persona
    INSERT INTO Persona (idUser, nombre, apellidos, fechaNac, email, telefono, estado, fechaRegistro)
    VALUES (@idUser, @nombre, @apellidos, @fechaNac, @email, @telefono, @estado, @fechaRegis);

    -- 2. Obtener el idPersona generado
    DECLARE @idPersona INT;
    SET @idPersona = SCOPE_IDENTITY();

    -- 3. Insertar Socio con la clave foránea
    INSERT INTO Socio (idPersona, idTipoMem, fechaVen)
    VALUES (@idPersona, @idTipoMem, @fechaVen);

END



--- ** mostrar Socio completo ** ----
drop PROCEDURE mostrar_Socios

CREATE PROCEDURE mostrar_Socios
AS
BEGIN
    SELECT 
        s.idSocio,
        s.idTipoMem,        
        p.idPersona, 
        p.nombre,
        p.apellidos,
        p.fechaNac,
        p.email,
        p.telefono,
        tm.nombre AS nombreMembresia,
        p.estado,
        p.fechaRegistro,
        s.fechaVen
    FROM Socio s
    INNER JOIN Persona p ON s.idPersona = p.idPersona
    INNER JOIN tipoMembresia tm ON s.idTipoMem = tm.idTipoMen
END


EXEC mostrar_Socios

EXEC registrar_PersonaSocio 
    @idUser = null, 
    @nombre = 'Jhonain', 
    @apellidos = 'vasuqez', 
    @fechaNac = '200-06-26', 
    @email = 'jhonain@gmail.com', 
    @telefono = '929319264', 
    @estado = 1, 
    @idTipoMem = 2, 
    @fechaVen = '2025-12-31';


Exec insertar_User

    @username = 'VCARREROREYNAL',
    @Pass= '12345678',
    @role= 'admin';


---- ** eliminar Socio *** con personaa*-----

CREATE PROCEDURE eliminar_SocioCompleto
    @idSocio INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        DECLARE @idPersona INT;

        SELECT @idPersona = idPersona 
        FROM Socio 
        WHERE idSocio = @idSocio;

        -- Si no encontró socio, no hay nada que borrar
        IF @idPersona IS NULL
        BEGIN
            ROLLBACK TRANSACTION;
            SELECT 0 AS eliminado, 'Socio no existe' AS mensaje;
            RETURN;
        END

        DELETE FROM Socio WHERE idSocio = @idSocio;
        DELETE FROM Persona WHERE idPersona = @idPersona;

        COMMIT TRANSACTION;
        SELECT 1 AS eliminado, 'Socio eliminado correctamente' AS mensaje;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        SELECT 0 AS eliminado, ERROR_MESSAGE() AS mensaje;
    END CATCH
END

EXEC eliminar_SocioCompleto 3

--- ** actualializar socio ***-----------
drop PROCEDURE actualizar_SocioCompleto

CREATE PROCEDURE actualizar_SocioCompleto
    @idSocio INT,
    @nombre NVARCHAR(100),
    @apellidos NVARCHAR(100),
    @fechaNac DATE,
    @email NVARCHAR(150),
    @telefono NVARCHAR(20),
    @estado BIT,
    @idTipoMem INT,
    @fechaVen DATE
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;
        
        -- 1. Obtener el idPersona del socio
        DECLARE @idPersona INT;
        SELECT @idPersona = idPersona FROM Socio WHERE idSocio = @idSocio;
        -- 2. Actualizar la tabla Persona
        UPDATE Persona 
        SET 
            nombre = @nombre,
            apellidos = @apellidos,
            fechaNac = @fechaNac,
            email = @email,
            telefono = @telefono,
            estado = @estado
        WHERE idPersona = @idPersona;
        
        -- 3. Actualizar la tabla Socio
        UPDATE Socio 
        SET 
            idTipoMem = @idTipoMem,
            fechaVen = @fechaVen
        WHERE idSocio = @idSocio;
        
        COMMIT TRANSACTION;
        
        -- Retornar éxito
        SELECT 1 AS actualizado;
        
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        -- Retornar error
        SELECT 0 AS actualizado;
        THROW;
    END CATCH
END

--------***** Entrenadorrrrrr  ******------------

-----registro de entrenador **** --------
drop PROCEDURE registrar_PersonaEntrenador

CREATE PROCEDURE registrar_PersonaEntrenador
    @idUser INT = NULL,           -- Puede ser null
    @nombre NVARCHAR(100),
    @apellidos NVARCHAR(100),
    @email NVARCHAR(150),
    @telefono NVARCHAR(20),
    @estado BIT = 1,              -- 1 activo, 0 inactivo
    @fechaRegis DATETIME,
    @experiencia NVARCHAR(200),
    @especialidad NVARCHAR(200)
AS
BEGIN
    SET NOCOUNT ON;

    -- 1. Insertar Persona
    INSERT INTO Persona (idUser, nombre, apellidos, email, telefono, estado, fechaRegistro)
    VALUES (@idUser, @nombre, @apellidos, @email, @telefono, @estado, @fechaRegis);

    -- 2. Obtener el idPersona generado
    DECLARE @idPersona INT;
    SET @idPersona = SCOPE_IDENTITY();

    -- 3. Insertar Entrenador con la clave foránea
    INSERT INTO Entrenador (idPersona, experiencia, especialidad)
    VALUES (@idPersona, @experiencia, @especialidad);

END

--- **** mostrar Entrenador *** ----
drop PROCEDURE mostrar_Entrenador

CREATE PROCEDURE mostrar_Entrenador
AS
BEGIN
    SELECT 
        E.idEntrenador,        
        p.idPersona, 
        p.nombre,
        p.apellidos,
        p.email,
        p.telefono,
        p.estado,
        p.fechaRegistro,
        E.experiencia,
        E.especialidad
    FROM Entrenador E
    INNER JOIN Persona p ON E.idPersona = p.idPersona   
END

EXEC mostrar_Entrenador

select * from Persona

--++ actualizar entrenador
drop PROCEDURE actualizar_EntrenadorCompleto

CREATE PROCEDURE actualizar_EntrenadorCompleto
    @idEntrenador INT,
    @nombre NVARCHAR(100),
    @apellidos NVARCHAR(100),
    @email NVARCHAR(150),
    @telefono NVARCHAR(20),
    @estado BIT,
    @experiencia NVARCHAR(200),
    @especialidad NVARCHAR(200) 
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;
        
        -- 1. Obtener el idPersona del entrenador
        DECLARE @idPersona INT;
        SELECT @idPersona = idPersona FROM Entrenador WHERE idEntrenador = @idEntrenador;
        -- 2. Actualizar la tabla Persona
        UPDATE Persona 
        SET 
            nombre = @nombre,
            apellidos = @apellidos,
            email = @email,
            telefono = @telefono,
            estado = @estado
        WHERE idPersona = @idPersona;
        
        -- 3. Actualizar la tabla Socio
        UPDATE Entrenador 
        SET 
            especialidad = @especialidad,
            experiencia = @experiencia
        WHERE idEntrenador = @idEntrenador;
        
        COMMIT TRANSACTION;
        
        -- Retornar éxito
        SELECT 1 AS actualizado;
        
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        -- Retornar error
        SELECT 0 AS actualizado;
        THROW;
    END CATCH
END

EXEC actualizar_EntrenadorCompleto
    @idEntrenador = 3,
    @nombre = 'Pedro',
    @apellidos = 'Sandoval',
    @fechaNac = '1988-05-23',
    @email = 'pedro.sandoval@gym.com',
    @telefono = '986123456',
    @estado = 1, -- BIT: 1 para true, 0 para false
    @experiencia = '7 años en musculación y levantamiento',
    @especialidad = 'Musculación'
;

select * from Persona

--- *** eliminar entrenadorrrr **---------------------------

CREATE PROCEDURE eliminar_EntrenadorCompleto
    @idEntrenador INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        DECLARE @idPersona INT;

        SELECT @idPersona = idPersona 
        FROM Entrenador 
        WHERE idEntrenador= @idEntrenador;

        -- Si no encontró Entrenador, no hay nada que borrar
        IF @idPersona IS NULL
        BEGIN
            ROLLBACK TRANSACTION;
            SELECT 0 AS eliminado, 'Entrenador no existe' AS mensaje;
            RETURN;
        END

        DELETE FROM Entrenador WHERE idEntrenador = @idEntrenador;
        DELETE FROM Persona WHERE idPersona = @idPersona;

        COMMIT TRANSACTION;
        SELECT 1 AS eliminado, 'entrenador eliminado correctamente' AS mensaje;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        SELECT 0 AS eliminado, ERROR_MESSAGE() AS mensaje;
    END CATCH
END

select * from Socio
select * from ejercicio
select * from  rutina
select * from  Entrenador
select * from detalleRutina

--- ** registro de asistencia ++++++

CREATE PROCEDURE registrarAsistencia
    @idSocio INT,
    @fecha DATE,
    @horaEntrada TIME,
    @estado bit
AS
BEGIN
    INSERT INTO asistencia (idSocio, fecha, horaEntrada, estado)
    VALUES (@idSocio, @fecha, @horaEntrada, @estado);
END

EXEC registrarAsistencia
    @idSocio = 17,
    @fecha = '2025-11-24',
    @horaEntrada = '07:30:00',
    @estado = 0


-- ** mostrar asistencia +++ 

CREATE PROCEDURE mostrarAsistencia
AS
BEGIN
    SELECT 
        a.idAsistencia,
        a.fecha,
        a.horaEntrada,
        a.horaSalida,
        a.duracion,
        a.estado,
        s.idSocio,
        p.nombre,
        p.apellidos
    FROM asistencia a
    INNER JOIN Socio s ON a.idSocio = s.idSocio
    INNER JOIN Persona p ON s.idPersona = p.idPersona
    ORDER BY a.fecha DESC, a.horaEntrada DESC;
END

exec mostrarAsistencia


--- *** actualizar asistencia +++

CREATE PROCEDURE actualizarAsistencia
    @idAsistencia INT,
    @horaSalida TIME,
    @estado bit
AS
BEGIN
    UPDATE asistencia
    SET horaSalida = @horaSalida,
        estado =  @estado -- Cambia el estado. Usa 0 para inactivo, 1 para activo, según tu lógica
    WHERE idAsistencia = @idAsistencia;
END

exec actualizarAsistencia
    @idAsistencia = 2,
    @horaSalida = '08:15:00',
    @estado = 0


    SELECT * FROM asistencia WHERE idAsistencia = 2;

--- ++++ eliminar asistencia ++++ -----

CREATE PROCEDURE eliminarAsistencia
    @idAsistencia INT
AS
BEGIN
    DELETE FROM asistencia
    WHERE idAsistencia = @idAsistencia;
END


--------++++++ Pagossss ++++ ---------
--drop PROCEDURE registroPagos
CREATE PROCEDURE registroPagos
    @idSocio       INT,
    @fechaPago     DATE,
    @monto         DECIMAL(10,2),
    @idtipoPa      int,
    @fechaVen      DATE,
    @estado  bit
AS
BEGIN

    -- Insertar pago
    INSERT INTO Pagos (idSocio, fechaPago, monto, idTipoPago, fechaVen, estado)
    VALUES (@idSocio, @fechaPago, @monto, @idtipoPa, @fechaVen, @estado);

    SELECT SCOPE_IDENTITY() AS idPagoCreado;
END;

----- +++ mostrar pagoss ++---
drop PROCEDURE mostrarPagos
CREATE PROCEDURE mostrarPagos
AS
BEGIN
    SELECT 
    pa.idPago,
    pa.idSocio,
    p.nombre,
    p.apellidos,
    pa.monto,
    pa.fechaPago,
    pa.fechaVen,
    TP.idTipo as idTipoPago,
    tp.nombre as tipoPago,
    pa.estado
        
    FROM Pagos pa
    INNER JOIN Socio s ON pa.idSocio = s.idSocio
    INNER JOIN Persona p ON s.idPersona = p.idPersona
    INNER JOIN tipoPago TP on pa.idTipoPago = tp.idTipo
END


EXEC mostrar_Socios
EXEC mostrarPagos
select * from tipoMembresia

--- *** eliminar 

CREATE PROCEDURE eliminarPago
    @idPago INT
AS
BEGIN
    DELETE FROM Pagos
    WHERE idPago = @idPago;
END;
GO

eliminarPago

----** actualizar Pago ***----

CREATE PROCEDURE actualizarEstadoPago
    @idPago    INT,
    @estado    BIT
AS
BEGIN
    UPDATE Pagos
    SET estado = @estado
    WHERE idPago = @idPago;
END;
GO

EXEC actualizarEstadoPago

    @idPago = 1,
    @estado = 0
