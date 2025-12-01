package Servlet;

import Clases.JwtToken;
import Clases.Users;
import DAO.LoginDAO;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.BufferedReader;
import java.io.IOException;
import java.sql.SQLException;
import org.json.JSONObject;

@WebServlet("/login/*")
public class LoginServlet extends HttpServlet {
    
    @Override
    protected void doOptions(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        resp.setHeader("Access-Control-Allow-Origin", "http://localhost:5173");
        resp.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS, DELETE, PUT");
        resp.setHeader("Access-Control-Allow-Headers", "Content-Type");
    }
    
    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        resp.setContentType("application/json; charset=UTF-8");
        resp.setHeader("Access-Control-Allow-Origin", "http://localhost:5173");
        resp.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
        resp.setHeader("Access-Control-Allow-Headers", "Content-Type");

        BufferedReader reader = req.getReader();
        StringBuilder sb = new StringBuilder();
        String line;
        while ((line = reader.readLine()) != null) sb.append(line);

        JSONObject jsonRequest = new JSONObject(sb.toString());
        String username = jsonRequest.getString("username");
        String password = jsonRequest.getString("password");

        // Busca el usuario por username (NO por username y password)
        Users user = null;
        try {
            user = new LoginDAO().buscarPorUsername(username);
        } catch (SQLException ex) {
            System.getLogger(LoginServlet.class.getName()).log(System.Logger.Level.ERROR, (String) null, ex);
        }

        boolean esValido = false;
        if (user != null) {
            // Comparar el password ingresado con el hash guardado
            String hashGuardado = user.getPass();
            esValido = com.password4j.Password.check(password, hashGuardado).withArgon2();
        }
        
        

        JSONObject jsonResponse = new JSONObject();
        jsonResponse.put("success", esValido);
        if(esValido){
            jsonResponse.put("user", user.toJSON());
            
            // generar token 
            String token =  JwtToken.generarToken(user);
            jsonResponse.put("token", token);
        }else{
            jsonResponse.put("user", JSONObject.NULL);
            jsonResponse.put("token", JSONObject.NULL);
        }
        

        resp.getWriter().write(jsonResponse.toString());
    }


    // metodo donde hacer la verificacion de los usuarios
    /*
    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        resp.setContentType("application/json; charset=UTF-8");
        resp.setHeader("Access-Control-Allow-Origin", "http://localhost:5173");
        resp.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
        resp.setHeader("Access-Control-Allow-Headers", "Content-Type");
        
        
        BufferedReader reader = req.getReader();
        StringBuilder sb = new StringBuilder();
        String line;
        while ((line = reader.readLine()) != null) sb.append(line);

        JSONObject jsonRequest = new JSONObject(sb.toString());
        String username = jsonRequest.getString("username");
        String password = jsonRequest.getString("password");

        
        
        // Aquí verifica con tu BD
        Users user = new LoginController().login(username, password);

        boolean esValido = (user != null);

        JSONObject jsonResponse = new JSONObject();
        jsonResponse.put("success", esValido);
        jsonResponse.put("user", esValido ? user.toJSON() : JSONObject.NULL);

        resp.getWriter().write(jsonResponse.toString());
    }*/
    
     
    
}
