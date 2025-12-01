/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package DAO;

import Clases.Socio;
import Conexion.Conexion;
import java.sql.CallableStatement;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.ArrayList;

/**
 *
 * @author Jhonain
 */
public class SocioDAO {
    
    Conexion cn = null; 
    
    
    public boolean registrarSocio(Socio soc) throws SQLException{
        
        
        // Primero verificar si el email ya existe
        String checkEmailSql = "SELECT COUNT(*) FROM Persona WHERE email = ?";
        PreparedStatement checkStmt = cn.getInstance().prepareStatement(checkEmailSql);
        checkStmt.setString(1, soc.getEmail());

        ResultSet rs = checkStmt.executeQuery();
        if (rs.next() && rs.getInt(1) > 0) {
            // Email ya existe
            System.out.println("El imail ya existeee");
            return false;
        }
        
        
        String query = "{call registrar_PersonaSocio(?,?,?,?,?,?,?,?,?,?)}";
        PreparedStatement ps = cn.getInstance().prepareCall(query);
        // Asignar la fecha/hora de Perú antes de persistir
        ZoneId lima = ZoneId.of("America/Lima");
        ZonedDateTime ahoraLima = ZonedDateTime.now(lima);
        java.sql.Timestamp fechaHoraPeru = java.sql.Timestamp.from(ahoraLima.toInstant());
        
        int name = soc.getEstado() ? 1 : 0;

        try{
            if (soc.getIdUser() != null) {
                ps.setInt(1, soc.getIdUser());
            } else {
                ps.setNull(1, java.sql.Types.INTEGER);
            }
            ps.setString(2, soc.getNombre());
            ps.setString(3, soc.getApellidos());
            ps.setDate(4, soc.getFechaNac());
            ps.setString(5, soc.getEmail());
            ps.setString(6, soc.getTelefono());
            ps.setInt(7, name);
            ps.setTimestamp(8 , fechaHoraPeru );
            ps.setInt(9, soc.getIdTipoMem());
            ps.setDate(10,soc.getFechaVen());
            
            ps.executeUpdate();     
            return true;
        }catch(SQLException e ){
            System.out.println("ERROR SQL: " + e.getMessage());
            e.printStackTrace();   
            return false;
        }
        
    }
    
    public ArrayList<Socio> mostrarSocio() throws SQLException{
        ArrayList<Socio> listS = new ArrayList<>();
        String reclu = "{call mostrar_Socios()}";
        PreparedStatement asd = cn.getInstance().prepareCall(reclu);
        ResultSet rs = asd.executeQuery();
        
        while(rs.next()){
            
            Socio soc = new Socio();
            soc.setIdSocio(rs.getInt("idSocio"));
            soc.setIdTipoMem(rs.getInt("idTipoMem"));
            soc.setIdPersona(rs.getInt("idPersona"));
            soc.setNombre(rs.getString("nombre"));
            soc.setApellidos(rs.getString("apellidos"));
            soc.setFechaNac(rs.getDate("fechaNac"));
            soc.setEmail(rs.getString("email"));
            soc.setTelefono(rs.getString("telefono"));
            soc.setMembresia(rs.getString("nombreMembresia"));
            soc.setEstado(rs.getBoolean("estado"));
            soc.setFechaRegistro(rs.getDate("fechaRegistro"));
            soc.setFechaVen(rs.getDate("fechaVen"));
            
            listS.add(soc);
        }
        return listS;
    }
    
    public boolean eliminarSocioCompleto(int idSocio) throws SQLException {
        String sql = "{call eliminar_SocioCompleto(?)}";
        PreparedStatement cs = cn.getInstance().prepareCall(sql);

        try {
            cs.setInt(1, idSocio);

            // Ejecutar el procedimiento
            ResultSet rs = cs.executeQuery();

            if (rs.next()) {
                boolean eliminado = rs.getBoolean("eliminado");
                System.out.println("Eliminación " + (eliminado ? "exitosa" : "fallida"));
                return eliminado;
            }
            return false;

        } catch (SQLException e) {
            System.out.println("ERROR al eliminar socio: " + e.getMessage());
            e.printStackTrace();
            return false;
        }
    }
    
    
    public boolean actualizarSocioCompleto(Socio soc) throws SQLException {
        String sql = "{call actualizar_SocioCompleto(?,?,?,?,?,?,?,?,?)}";
        CallableStatement cs = cn.getInstance().prepareCall(sql);

        try {
            // Configurar parámetros
            cs.setInt(1, soc.getIdSocio());
            cs.setString(2, soc.getNombre());
            cs.setString(3, soc.getApellidos());
            cs.setDate(4, new java.sql.Date(soc.getFechaNac().getTime()));
            cs.setString(5, soc.getEmail());
            cs.setString(6, soc.getTelefono());
            cs.setBoolean(7, soc.getEstado());
            cs.setInt(8, soc.getIdTipoMem());
            cs.setDate(9, new java.sql.Date(soc.getFechaVen().getTime()));

            // Ejecutar el procedimiento
            ResultSet rs = cs.executeQuery();

            if (rs.next()) {
                boolean actualizado = rs.getBoolean("actualizado");
                System.out.println("Actualización " + (actualizado ? "exitosa" : "fallida"));
                return actualizado;
            }
            return false;

        } catch (SQLException e) {
            System.out.println("ERROR al actualizar socio: " + e.getMessage());
            e.printStackTrace();
            return false;
        }
    }
}
