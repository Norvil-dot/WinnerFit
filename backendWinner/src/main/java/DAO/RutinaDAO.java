/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package DAO;

import Clases.DetalleRutina;
import Clases.Ejercicio;
import Clases.Entrenador;
import Clases.Rutina;
import Clases.Socio;
import Conexion.Conexion;
import com.microsoft.sqlserver.jdbc.SQLServerCallableStatement;
import com.microsoft.sqlserver.jdbc.SQLServerDataTable;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 *
 * @author Jhonain
 */
public class RutinaDAO {
    Conexion cn = null;
    // registrar denuncia
    public boolean registrarRutina(Rutina rut) throws SQLException {
        String sql = "{call insertar_Rutina(?,?,?,?,?)}";
        PreparedStatement ps = cn.getInstance().prepareCall(sql);
        // Asignar la fecha/hora de Perú antes de persistir
        ZoneId lima = ZoneId.of("America/Lima");
        ZonedDateTime ahoraLima = ZonedDateTime.now(lima);
        java.sql.Timestamp fechaPeru = java.sql.Timestamp.from(ahoraLima.toInstant());
        try {

            ps.setString(1, rut.getNombre());
            ps.setString(2, rut.getDescripcion());
            ps.setString(3, rut.getNivel());
            ps.setInt(4, rut.getDuracion());
            ps.setTimestamp(5, fechaPeru);
            
            ps.executeUpdate();
            return true;
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    public List<DetalleRutina> mostrarDetalleRutinas() throws SQLException {
        Map<Integer, DetalleRutina> detalleMap = new HashMap<>();

        String sql = "{call mostrarRutinasCompletas()}";
        PreparedStatement ps = cn.getInstance().prepareCall(sql);
        ResultSet rs = ps.executeQuery();

        while (rs.next()) {
            int idDetalle = rs.getInt("idDetalle");
            DetalleRutina drt = detalleMap.get(idDetalle);

            // Si no existe, crear la instancia y llenar todo menos ejercicios
            if (drt == null) {
                drt = new DetalleRutina();
                drt.setIdDetalle(idDetalle);

                // Rutina
                Rutina rut = new Rutina();
                rut.setIdRutina(rs.getInt("idRutina"));
                rut.setNombre(rs.getString("nombreRutina"));
                rut.setDescripcion(rs.getString("descripcionRutina"));
                rut.setNivel(rs.getString("nivel"));
                rut.setDuracion(rs.getInt("duracion"));
                rut.setFechaCreacion(rs.getDate("fechaCreacion"));
                drt.setRutina(rut);

                // Socio
                Socio socio = new Socio();
                socio.setIdSocio(rs.getInt("idSocio"));
                socio.setNombre(rs.getString("nombreSocio"));
                socio.setApellidos(rs.getString("apellidosSocio"));
                socio.setEmail(rs.getString("emailSocio"));
                socio.setTelefono(rs.getString("telefonoSocio"));
                drt.setSocio(socio);

                // Entrenador
                Entrenador entrenador = new Entrenador();
                entrenador.setIdEntrenador(rs.getInt("idEntrenador"));
                entrenador.setNombre(rs.getString("nombreEntrenador"));
                entrenador.setApellidos(rs.getString("apellidosEntrenador"));
                entrenador.setEmail(rs.getString("emailEntrenador"));
                entrenador.setTelefono(rs.getString("telefonoEntrenador"));
                entrenador.setExperiencia(rs.getString("experiencia"));
                entrenador.setEspecialidad(rs.getString("especialidad"));
                drt.setEntrenador(entrenador);

                drt.setEjercicios(new ArrayList<>());

                detalleMap.put(idDetalle, drt);
            }

            // Ejercicio (siempre agregar)
            Ejercicio ejer = new Ejercicio();
            ejer.setIdEjercicio(rs.getInt("idEjercicio"));
            ejer.setNombre(rs.getString("nombreEjercicio"));
            ejer.setDescripcion(rs.getString("descripcionEjercicio"));
            ejer.setSeries(rs.getInt("series"));
            ejer.setRepeticiones(rs.getInt("repeticiones"));
            ejer.setPeso(rs.getInt("peso"));
            
            drt.getEjercicios().add(ejer);
        }
        
        return new ArrayList<>(detalleMap.values());
    }

    

    
    // Suponiendo que tienes una clase Ejercicio con los campos necesarios
    public boolean registrarRutinaCompleta(Rutina rut, int idSocio, int idEntrenador, List<Ejercicio> ejercicios) throws SQLException {
        
        Connection conn = null;
        SQLServerCallableStatement cs= null;
        ResultSet rs = null;
        
        
        try{
            conn = cn.getInstance();
            // 1. Armamos el tipo tabla de ejercicios
            SQLServerDataTable ejerciciosTVP = new SQLServerDataTable();
            ejerciciosTVP.addColumnMetadata("nombre", java.sql.Types.NVARCHAR);
            ejerciciosTVP.addColumnMetadata("descripcion", java.sql.Types.NVARCHAR);
            ejerciciosTVP.addColumnMetadata("series", java.sql.Types.INTEGER);
            ejerciciosTVP.addColumnMetadata("repeticiones", java.sql.Types.INTEGER);
            ejerciciosTVP.addColumnMetadata("peso", java.sql.Types.DECIMAL);

            for (Ejercicio ej : ejercicios) {
                ejerciciosTVP.addRow(
                    ej.getNombre(),
                    ej.getDescripcion(),
                    ej.getSeries(),
                    ej.getRepeticiones(),
                    ej.getPeso()
                );
            }

            // 2. Armamos el CallableStatement para el SP
            cs = (SQLServerCallableStatement)
            conn.prepareCall("{call crearRutinaCompleta(?,?,?,?,?,?,?)}");

            cs.setNString(1, rut.getNombre());
            cs.setNString(2, rut.getDescripcion());
            cs.setNString(3, rut.getNivel());
            cs.setInt(4, rut.getDuracion());
            cs.setInt(5, idSocio);
            cs.setInt(6, idEntrenador);
            cs.setStructured(7, "DetalleEjercicios", ejerciciosTVP);

            // 3. Ejecuta y toma el resultado
            rs = cs.executeQuery();
            if (rs.next() && rs.getInt("creado") == 1) {
                System.out.println("rutina registrada correctamente");
                return true;
            } else {
                System.out.println("no se pudo registrar la rutina");
                return false;
            }
            
        }catch(SQLException e){
            System.err.println("[DB ERROR] " + e.getMessage());
            return false;
        }
        
    }
    
    
    public boolean eliminarRutinaCompleta(int idDetalle) throws SQLException {
        String sql = "{call eliminarPorDetalleRutina(?)}";
        PreparedStatement cs = cn.getInstance().prepareCall(sql);

        try {
            cs.setInt(1, idDetalle);

            // Ejecutar el procedimiento
            ResultSet rs = cs.executeQuery();

            if (rs.next()) {
                boolean eliminado = rs.getBoolean("eliminado");
                System.out.println("Eliminación " + (eliminado ? "exitosa" : "fallida"));
                return eliminado;
            }
            return false;

        } catch (SQLException e) {
            System.out.println("ERROR al eliminar el detalle de rutina : " + e.getMessage());
            e.printStackTrace();
            return false;
        }
    }
    
    public boolean actualizarRutinaCompleta(int idDetalle, Rutina rut, int idSocio, int idEntrenador, List<Ejercicio> ejercicios) throws SQLException {
        Connection conn = null;
        SQLServerCallableStatement cs = null;
        ResultSet rs = null;

        try {
            conn = cn.getInstance();

            // Armar el tipo tabla TVP de ejercicios
            SQLServerDataTable ejerciciosTVP = new SQLServerDataTable();
            ejerciciosTVP.addColumnMetadata("nombre", java.sql.Types.NVARCHAR);
            ejerciciosTVP.addColumnMetadata("descripcion", java.sql.Types.NVARCHAR);
            ejerciciosTVP.addColumnMetadata("series", java.sql.Types.INTEGER);
            ejerciciosTVP.addColumnMetadata("repeticiones", java.sql.Types.INTEGER);
            ejerciciosTVP.addColumnMetadata("peso", java.sql.Types.DECIMAL);

            for (Ejercicio ej : ejercicios) {
                ejerciciosTVP.addRow(
                    ej.getNombre(),
                    ej.getDescripcion(),
                    ej.getSeries(),
                    ej.getRepeticiones(),
                    ej.getPeso()
                );
            }

            // Statement para el SP de actualización
            cs = (SQLServerCallableStatement)
                    
            conn.prepareCall("{call actualizarDetalleRutinaCompleta(?,?,?,?,?,?,?,?)}");
            cs.setInt(1, idDetalle); // idDetalle a actualizar
            cs.setNString(2, rut.getNombre());
            cs.setNString(3, rut.getDescripcion());
            cs.setNString(4, rut.getNivel());
            cs.setInt(5, rut.getDuracion());
            cs.setInt(6, idSocio);
            cs.setInt(7, idEntrenador);
            cs.setStructured(8, "DetalleEjercicios", ejerciciosTVP);

            rs = cs.executeQuery();
            if (rs.next() && rs.getInt("actualizado") == 1) {
                System.out.println("Rutina actualizada correctamente");
                return true;
            } else {
                String error = rs.getString("error");
                System.out.println("No se pudo actualizar la rutina. Error: " + (error != null ? error : ""));
                return false;
            }
        } catch (SQLException e) {
            System.err.println("[DB ERROR] " + e.getMessage());
            return false;
        } 
    }

    
}
