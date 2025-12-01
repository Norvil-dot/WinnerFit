/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package DAO;

import Clases.Persona;
import Conexion.Conexion;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;

/**
 *
 * @author Jhonain
 */
public class PersonaDAO {
    Conexion cn = null;
    ResultSet rs = null;
    
    
    public ArrayList<Persona> mostrarPersonas() throws SQLException {
        ArrayList<Persona> listaPersonas = new ArrayList<>();
        String sql = "{call obtener_Persona()}"; // O usa un procedimiento almacenado si tienes uno
        PreparedStatement ps = cn.getInstance().prepareStatement(sql);
        rs = ps.executeQuery();

            while (rs.next()) {
                Persona pe = new Persona();
                pe.setIdPersona(rs.getInt("idPersona"));
                // Si existe el campo idUser, getInt devuelve 0 si es null en BD, verifica según tu lógica:
                Integer idUser = rs.getInt("idUser");
                if (!rs.wasNull()) {
                } else {
                    idUser = null;
                }
                pe.setIdUser(idUser);
                pe.setNombre(rs.getString("nombre"));
                pe.setApellidos(rs.getString("apellidos"));
                pe.setFechaNac(rs.getDate("fechaNac")); // O rs.getString("fechaNac") según tu clase
                pe.setEmail(rs.getString("email"));
                pe.setTelefono(rs.getString("telefono"));
                // El campo estado es BIT/BOOLEAN en SQL Server
                pe.setEstado(rs.getBoolean("estado"));
                pe.setFechaRegistro(rs.getDate("fechaRegistro")); // usa getDate o getTimestamp según tu campo

                listaPersonas.add(pe);
            }
        rs.close();
        ps.close();
        return listaPersonas;
    }

    
}
