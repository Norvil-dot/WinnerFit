/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package DAO;

import Clases.Asistencia;
import Clases.Socio;
import Conexion.Conexion;
import java.sql.CallableStatement;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;


public class AsistenciaDAO {
    
    Conexion cn = null;
    
    public boolean registrarAsistencia(Asistencia asi) throws SQLException {
        String sql = "{call registrarAsistencia(?,?,?,?)}";
        PreparedStatement cs = cn.getInstance().prepareCall(sql);

        int estado = asi.getEstado() ? 1 : 0;
        try{ 

            cs.setInt(1, asi.getIdSocio());
            cs.setDate(2, asi.getFecha()); // si fecha es String en "yyyy-MM-dd"
            cs.setTime(3, java.sql.Time.valueOf(asi.getHoraEntrada())); // si horaEntrada es String "HH:mm:ss"
            cs.setInt(4, estado);
            
            int rows = cs.executeUpdate();
            return rows > 0;
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    public ArrayList<Asistencia> listarAsistencia() throws SQLException {
        ArrayList<Asistencia> listAsis = new ArrayList<>();

        String sql = "{call mostrarAsistencia()}";
        
        PreparedStatement cs = cn.getInstance().prepareCall(sql);
        ResultSet rs = cs.executeQuery();
        
        
        try{
            while (rs.next()) {
                Asistencia asistencia = new Asistencia();
                asistencia.setIdAsistencia(rs.getInt("idAsistencia"));
                asistencia.setFecha(rs.getDate("fecha")); // o como java.sql.Date si lo prefieres
                asistencia.setHoraEntrada(rs.getString("horaEntrada"));
                asistencia.setHoraSalida(rs.getString("horaSalida"));
                asistencia.setDuracion(rs.getObject("duracion") != null ? rs.getInt("duracion") : null);
                asistencia.setEstado(rs.getBoolean("estado"));

                // Puedes agregar nombre y apellido como campos extra en tu clase
                asistencia.setIdSocio(rs.getInt("idSocio"));
                asistencia.setNombreSocio(rs.getString("nombre"));
                asistencia.setApellidoSocio(rs.getString("apellidos"));
                
                listAsis.add(asistencia);
                System.out.println("lista de asistenci obtenida correctamente");
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return listAsis;
    }

    public boolean actualizarAsistencia(Asistencia asis) throws SQLException {
        String sql = "{call actualizarAsistencia(?,?,?)}";
        CallableStatement cs = cn.getInstance().prepareCall(sql);

        try {
            // Configurar parámetros
            cs.setInt(1, asis.getIdAsistencia());
            cs.setTime(2, java.sql.Time.valueOf(asis.getHoraSalida()));
            cs.setBoolean(3, asis.getEstado());

        int rows = cs.executeUpdate();  // ← YA NO LEE RESULTSET
        return rows > 0;

        } catch (SQLException e) {
            System.out.println("ERROR al actualizar asistencia: " + e.getMessage());
            e.printStackTrace();
            return false;
        }
    }
    
    public boolean eliminarAsistencia(int idAsistencia) throws SQLException {
        String sql = "{call eliminarAsistencia(?)}";
        CallableStatement cs = cn.getInstance().prepareCall(sql);

        try {

            cs.setInt(1, idAsistencia);

            int rows = cs.executeUpdate();
            return rows > 0;
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    
}
