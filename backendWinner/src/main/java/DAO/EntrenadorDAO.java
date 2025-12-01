
package DAO;

import Clases.Entrenador;
import Conexion.Conexion;
import java.sql.CallableStatement;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.ArrayList;


public class EntrenadorDAO {
    
    Conexion cn = null;
    
        
    public boolean registrarEntrenador(Entrenador en) throws SQLException{
        
        // Primero verificar si el email ya existe
        String checkEmailSql = "SELECT COUNT(*) FROM Persona WHERE email = ?";
        PreparedStatement checkStmt = cn.getInstance().prepareStatement(checkEmailSql);
        checkStmt.setString(1, en.getEmail());

        ResultSet rs = checkStmt.executeQuery();
        if (rs.next() && rs.getInt(1) > 0) {
            // Email ya existe
            System.out.println("El imail ya existeee");
            return false;
        }
        
        String query = "{call registrar_PersonaEntrenador(?,?,?,?,?,?,?,?,?)}";
        PreparedStatement ps = cn.getInstance().prepareCall(query);
        // Asignar la fecha/hora de Perú antes de persistir
        ZoneId lima = ZoneId.of("America/Lima");
        ZonedDateTime ahoraLima = ZonedDateTime.now(lima);
        java.sql.Timestamp fechaHoraPeru = java.sql.Timestamp.from(ahoraLima.toInstant());
        
        int name = en.getEstado() ? 1 : 0;

        try{
            if (en.getIdUser() != null) {
                ps.setInt(1, en.getIdUser());
            } else {
                ps.setNull(1, java.sql.Types.INTEGER);
            }
            ps.setString(2, en.getNombre());
            ps.setString(3, en.getApellidos());
            ps.setString(4, en.getEmail());
            ps.setString(5, en.getTelefono());
            ps.setInt(6, name);
            ps.setTimestamp(7 , fechaHoraPeru );
            ps.setString(8, en.getExperiencia());
            ps.setString(9,en.getEspecialidad());
            
            ps.executeUpdate();     
            return true;
        }catch(SQLException e ){
            System.out.println("ERROR SQL: " + e.getMessage());
            e.printStackTrace();   
            return false;
        }
        
    }
    
    public ArrayList<Entrenador> mostrarEntrenador() throws SQLException{
        ArrayList<Entrenador> listS = new ArrayList<>();
        String reclu = "{call mostrar_Entrenador()}";
        PreparedStatement asd = cn.getInstance().prepareCall(reclu);
        ResultSet rs = asd.executeQuery();
        
        while(rs.next()){
            
            Entrenador soc = new Entrenador();
            soc.setIdEntrenador(rs.getInt("idEntrenador"));
            soc.setIdPersona(rs.getInt("idPersona"));
            soc.setNombre(rs.getString("nombre"));
            soc.setApellidos(rs.getString("apellidos"));
            soc.setEmail(rs.getString("email"));
            soc.setTelefono(rs.getString("telefono"));
            soc.setEstado(rs.getBoolean("estado"));
            soc.setFechaRegistro(rs.getDate("fechaRegistro"));
            soc.setExperiencia(rs.getString("experiencia"));
            soc.setEspecialidad(rs.getString("especialidad"));
            
            listS.add(soc);
        }
        return listS;
    }
    
    
    public boolean actualizarEntrenadorCompleto(Entrenador en) throws SQLException {
        String sql = "{call actualizar_EntrenadorCompleto(?,?,?,?,?,?,?,?)}";
        CallableStatement cs = cn.getInstance().prepareCall(sql);

            System.out.println("id entrenador :"+en.getIdEntrenador());
            System.out.println("id person : " + en.getIdPersona());
            System.out.println("nombre :"+ en.getNombre());
            System.out.println("estado :"+ en.getEstado());
        
        try {
            // Configurar parámetros
            cs.setInt(1, en.getIdEntrenador());
            cs.setString(2, en.getNombre());
            cs.setString(3, en.getApellidos());
            cs.setString(4, en.getEmail());
            cs.setString(5, en.getTelefono());
            cs.setBoolean(6, en.getEstado());
            cs.setString(7, en.getEspecialidad());
            cs.setString(8, en.getExperiencia());

            // Ejecutar el procedimiento
            ResultSet rs = cs.executeQuery();

            if (rs.next()) {
                boolean actualizado = rs.getBoolean("actualizado");
                System.out.println("Actualización " + (actualizado ? "exitosa" : "fallida"));
                return actualizado;
            }
            return false;

        } catch (SQLException e) {
            System.out.println("ERROR al actualizar entrenador: " + e.getMessage());
            e.printStackTrace();
            return false;
        }
    }
    
    public boolean eliminarEntrenadorCompleto(int idEntrenador) throws SQLException {
        String sql = "{call eliminar_EntrenadorCompleto(?)}";
        PreparedStatement cs = cn.getInstance().prepareCall(sql);

        try {
            cs.setInt(1, idEntrenador);

            // Ejecutar el procedimiento
            ResultSet rs = cs.executeQuery();

            if (rs.next()) {
                boolean eliminado = rs.getBoolean("eliminado");
                System.out.println("Eliminación " + (eliminado ? "exitosa" : "fallida"));
                return eliminado;
            }
            return false;

        } catch (SQLException e) {
            System.out.println("ERROR al eliminar entrenador: " + e.getMessage());
            e.printStackTrace();
            return false;
        }
    }
    
}
