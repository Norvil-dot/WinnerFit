/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package DAO;


import Clases.Pagos;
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
public class PagoDAO {
    
    Conexion cn = null;
    
    public boolean registrarPago(Pagos pag) throws SQLException {
        String sql = "{call registroPagos(?,?,?,?,?,?)}";
        PreparedStatement cs = cn.getInstance().prepareCall(sql);

        ZoneId lima = ZoneId.of("America/Lima");
        ZonedDateTime ahoraLima = ZonedDateTime.now(lima);
        java.sql.Date fechaHoraPeru =  new java.sql.Date(java.util.Date.from(ahoraLima.toInstant()).getTime());
        
        int estado = pag.getEstado() ? 1 : 0;
        try{ 
            cs.setInt(1, pag.getIdSocio());
            cs.setDate(2, fechaHoraPeru);
            cs.setDouble(3, pag.getMonto());
            cs.setInt(4, pag.getIdTipoPago());
            cs.setDate(5, pag.getFechaVen());
            cs.setInt(6,estado );
            
            int rows = cs.executeUpdate();
            return rows > 0;
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }
    
    public ArrayList<Pagos> listarPago() throws SQLException {
        ArrayList<Pagos> listPagos = new ArrayList<>();

        String sql = "{call mostrarPagos()}";
        
        PreparedStatement cs = cn.getInstance().prepareCall(sql);
        ResultSet rs = cs.executeQuery();
        
        
        try{
            while (rs.next()) {
                Pagos pag = new Pagos();
                pag.setIdPago(rs.getInt("idPago"));
                pag.setIdSocio(rs.getInt("idSocio"));
                pag.setNombre(rs.getString("nombre"));
                pag.setApellidos(rs.getString("apellidos"));
                pag.setMonto(rs.getDouble("monto"));
                pag.setFechaPago(rs.getDate("fechaPago"));
                pag.setFechaVen(rs.getDate("fechaVen"));
                pag.setIdTipoPago(rs.getInt("idTipoPago"));
                pag.setTipoPago(rs.getString("tipoPago"));
                pag.setEstado(rs.getBoolean("estado"));
                
                listPagos.add(pag);
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return listPagos;
    }

    public boolean actualizarPago(Pagos pag) throws SQLException {
        String sql = "{call actualizarEstadoPago(?,?)}";
        CallableStatement cs = cn.getInstance().prepareCall(sql);

        try {
            // Configurar parámetros
            cs.setInt(1, pag.getIdPago());
            cs.setBoolean(2, pag.getEstado());

        int rows = cs.executeUpdate();  // ← YA NO LEE RESULTSET
        return rows > 0;

        } catch (SQLException e) {
            System.out.println("ERROR al actualizar el pago: " + e.getMessage());
            e.printStackTrace();
            return false;
        }
    }
    
    
}
