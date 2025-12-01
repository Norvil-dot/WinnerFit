package Conexion;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

public class Conexion {
    private static Connection con = null;

    private Conexion() {
        try {
            // Cargar el driver JDBC
            Class.forName("com.microsoft.sqlserver.jdbc.SQLServerDriver");
            //String url = "jdbc:sqlserver://localhost:1433;databaseName=GymManager;encrypt=true;trustServerCertificate=true";
            String url = "jdbc:sqlserver://localhost\\SQLEXPRESS;databaseName=GymManager;encrypt=false;";
            String usuario = "sa";
            String password = "123";
            con = DriverManager.getConnection(url, usuario, password);
            System.out.println("Conexion exitosa");
        } catch (Exception e) {
            System.out.println("Error en la conexión!");
            e.printStackTrace();
            con = null; // explícitamente falla la conexión
        }
    }

    public static Connection getInstance() {
        if (con == null) {
            new Conexion();
        }
        // Si sigue nulo, podrías retornar null o lanzar excepción personalizada
        return con;
    }

    public static void close() {
        if (con != null) {
            try {
                con.close();
                con = null;
            } catch (SQLException e) {
                e.printStackTrace();
            }
        }
    }
}


