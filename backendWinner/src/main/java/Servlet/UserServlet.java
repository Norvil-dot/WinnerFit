/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/JSP_Servlet/Servlet.java to edit this template
 */
package Servlet;

import Clases.JwtToken;
import Clases.Users;
import DAO.LoginDAO;
import com.google.gson.Gson;
import com.password4j.Hash;
import com.password4j.Password;
import java.io.IOException;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.BufferedReader;
import java.sql.SQLException;
import java.util.List;
import org.json.JSONObject;

/**
 *
 * @author Jhonain
 */
@WebServlet("/user/*")
public class UserServlet extends HttpServlet {

    // <editor-fold defaultstate="collapsed" desc="HttpServlet methods. Click on the + sign on the left to edit the code.">
    /**
     * Handles the HTTP <code>GET</code> method.
     *
     * @param request
     * @param resp
     * @throws ServletException if a servlet-specific error occurs
     * @throws IOException if an I/O error occurs
     */
    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse resp)throws ServletException, IOException {

        resp.setContentType("application/json; charset=UTF-8");
        
        List<Users> lista = null;
        try {
            lista = new LoginDAO().mostrarUsers();
        } catch (SQLException ex) {
            System.getLogger(LoginDAO.class.getName()).log(System.Logger.Level.ERROR, (String) null, ex);
        }
        String json = new Gson().toJson(lista);
        resp.getWriter().write(json);
           
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp)throws ServletException, IOException {
 
        resp.setContentType("application/json; charset=UTF-8");
        
        // Leer el body (ejemplo usando JSON)
        BufferedReader reader = req.getReader();
        StringBuilder sb = new StringBuilder();
        String line;
        while ((line = reader.readLine()) != null) {
            sb.append(line);
        }
        JSONObject jsonRequest = new JSONObject(sb.toString());

        String username = jsonRequest.getString("username");
        String plainPassword = jsonRequest.getString("password");
        String rol = jsonRequest.getString("rol");

        // Validación de longitud
        if (plainPassword.length() < 8) {
            resp.setContentType("application/json");
            resp.getWriter().write("{\"success\":false, \"message\":\"La contraseña debe tener mínimo 8 caracteres\"}");
            return;
        }

        // Hashea la contraseña con Argon2id
        Hash hash = Password.hash(plainPassword).addRandomSalt().withArgon2();

        // Construir el usuario
        Users nuevoUsuario = new Users();
        nuevoUsuario.setUsername(username);
        nuevoUsuario.setPass(hash.getResult());
        nuevoUsuario.setRole(rol);

        // Insertar en BD
        try {
            boolean exito = new LoginDAO().registroUser(nuevoUsuario);
            resp.getWriter().write("{\"success\":" + exito + "}");
        } catch (SQLException ex) {
            System.getLogger(UserServlet.class.getName()).log(System.Logger.Level.ERROR, (String) null, ex);
        }

        // Respuesta
        resp.setContentType("application/json");
        
    }

    @Override
    protected void doPut(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        resp.setContentType("application/json; charset=UTF-8");
        
        // Lee el JSON del body
        BufferedReader reader = req.getReader();
        Gson gson = new Gson();
        Users UserActualizar = gson.fromJson(reader, Users.class);
        // Solo hashea si el campo de password NO está vacío
        if (UserActualizar.getPass() != null && !UserActualizar.getPass().isEmpty()) {
            Hash hash = Password.hash(UserActualizar.getPass()).addRandomSalt().withArgon2();
            UserActualizar.setPass(hash.getResult());
        }
        
        try {
            boolean actualizado = new LoginDAO().actualizarUser(UserActualizar);
            resp.getWriter().write("{\"actualizado\": " + actualizado + "}");
        } catch (SQLException ex) {
            resp.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            resp.getWriter().write("{\"error\": \"Error al actualizar denuncia\"}");
        } 
    }
    
    @Override
    protected void doDelete(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        // Extraer el ID de la denuncia de la URL, ejemplo: /api/denuncias/5
        resp.setContentType("application/json; charset=UTF-8");
        
        String path = req.getPathInfo(); 
        if (path == null || path.equals("/")) {
            resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            resp.getWriter().write("{\"error\": \"Debe indicar el id del users a eliminar\"}");
            return;
        }
        int id = Integer.parseInt(path.substring(1));
        try {
            boolean eliminado = new LoginDAO().eliminarUser(id);
            resp.getWriter().write("{\"eliminado\": " + eliminado + "}");
        } catch (SQLException ex) {
            resp.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            resp.getWriter().write("{\"error\": \"Error al eliminar\"}");
        }
    }
    
    /**
     * Returns a short description of the servlet.
     *
     * @return a String containing servlet description
     */
    @Override
    public String getServletInfo() {
        return "Short description";
    }// </editor-fold>

}
