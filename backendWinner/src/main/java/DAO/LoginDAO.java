/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package DAO;

import Clases.Users;
import Conexion.Conexion;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;

/**
 *
 * @author Jhonain
 */
public class LoginDAO {
    
    Conexion cn = null;
    ResultSet rs = null;
    
    // metodop para registrar denuncia
    public boolean registroUser(Users use) throws SQLException {
        String sql = "{call insertar_User(?,?,?)}";
        PreparedStatement ps = cn.getInstance().prepareCall(sql);
   
        try {
            ps.setString(1, use.getUsername());
            ps.setString(2, use.getPass());
            ps.setString(3, use.getRole());

            ps.executeUpdate();
            return true;
        } catch (Exception e) {
            e.printStackTrace();
        }
        return false;
    }

    //mostrar usuarios
    public ArrayList<Users> mostrarUsers() throws SQLException {
        ArrayList<Users> listaUsers = new ArrayList<>(); 
        String sql = "{call obtener_Users()}";
        PreparedStatement ps = cn.getInstance().prepareCall(sql);
        rs = ps.executeQuery();
        
        while (rs.next()) {
            Users us = new Users();
            
            us.setIdUser(rs.getInt("idUser"));
            us.setUsername(rs.getString("username"));
            us.setRole(rs.getString("Pass"));
            us.setRole(rs.getString("role"));
            
            listaUsers.add(us);
        }
        return listaUsers;
    }
    
    
    //actualizar usersss
    public boolean actualizarUser(Users us) throws SQLException {
        String sql = "{call actualizar_User(?,?,?,?)}";
        PreparedStatement ps = cn.getInstance().prepareCall(sql);
        try {
            ps.setInt(1, us.getIdUser());
            ps.setString(2, us.getUsername());
            ps.setString(3, us.getPass());
            ps.setString(4, us.getRole());
            
            ps.executeUpdate();
            return true;
        } catch(SQLException e) {
            e.printStackTrace();
        }
        return false;
    }
    
    public boolean eliminarUser(int idUser) throws SQLException {
        String sql = "{call eliminar_User(?)}";
        PreparedStatement ps = cn.getInstance().prepareCall(sql);
        ps.setInt(1, idUser);
        int filasAfectadas = ps.executeUpdate();
        ps.close();
        return filasAfectadas > 0;
    }

    //para el loginnn
    public Users buscarPorUsername(String username) throws SQLException {
        Users user = null;
        String sql = "SELECT idUser, username, Pass, role FROM Users WHERE username = ?";
        PreparedStatement ps = cn.getInstance().prepareCall(sql);
        try{

            ps.setString(1, username);
            rs = ps.executeQuery();
            if (rs.next()) {
                user = new Users();
                user.setIdUser(rs.getInt("idUser"));
                user.setUsername(rs.getString("username"));
                user.setPass(rs.getString("Pass"));
                user.setRole(rs.getString("role"));
            }
            rs.close();
        } catch (SQLException ex) {
            ex.printStackTrace();
        }
        return user; // null si no existe
    }

    
    public LoginDAO() {
    }

}
