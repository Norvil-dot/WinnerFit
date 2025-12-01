
package Servlet;

import Clases.JwtToken;
import Clases.Socio;
import DAO.SocioDAO;
import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import java.io.IOException;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.BufferedReader;
import java.sql.SQLException;
import java.util.ArrayList;
/**
 *
 * @author Jhonain
 */
@WebServlet("/socio/*")
public class SocioServlet extends HttpServlet {

    // <editor-fold defaultstate="collapsed" desc="HttpServlet methods. Click on the + sign on the left to edit the code.">
    /**
     * Handles the HTTP <code>GET</code> method.
     *
     * @param request servlet request
     * @param response servlet response
     * @throws ServletException if a servlet-specific error occurs
     * @throws IOException if an I/O error occurs
     */
    /**
     * Handles the HTTP <code>POST</code> method.
     *
     * @param req
     * @param resp

     * @throws ServletException if a servlet-specific error occurs
     * @throws IOException if an I/O error occurs
     */
    
    
    
    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {

        resp.setContentType("application/json; charset=UTF-8");
        
        
        // ---- Lee y muestra el JSON recibido ----
        BufferedReader reader = req.getReader();
        StringBuilder body = new StringBuilder();
        String line;
        while((line = reader.readLine()) != null) body.append(line);
        System.out.println("JSON recibido: " + body.toString());

        Gson gson = new GsonBuilder().setDateFormat("yyyy-MM-dd").create();
        Socio soc = gson.fromJson(body.toString(), Socio.class);

        if(soc == null) {
            resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            resp.getWriter().write("{\"error\": \"JSON mal formado o campos no coinciden\"}");
            return; // Termina el método y no intenta usar dto
        }

        try {
            boolean registrado = new SocioDAO().registrarSocio(soc);
            
            if(registrado){
                resp.getWriter().write("{\"registrado\": " + registrado + "}");
            }else{
                resp.setStatus(HttpServletResponse.SC_CONFLICT); // 409 Conflict
                resp.getWriter().write("{\"registrado\": false, \"error\": \"El email ya está registrado\"}");
            }
        } catch (IOException | SQLException ex) {
            if (ex.getMessage().contains("UNIQUE KEY constraint") || ex.getMessage().contains("duplicate key")) {
                resp.setStatus(HttpServletResponse.SC_CONFLICT); // 409 Conflict
                resp.getWriter().write("{\"registrado\": false, \"error\": \"El email ya está registrado\"}");
            } else {
                resp.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
                resp.getWriter().write("{\"error\": \"Error al insertar socio: " + ex.getMessage() + "\"}");
            }
        } catch(Exception ex){
            resp.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            resp.getWriter().write("{\"error\": \"Error inesperado: " + ex.getMessage() + "\"}");
        }
    }
    
    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        resp.setContentType("application/json; charset=UTF-8");
        
        try {
            ArrayList<Socio> lista = new SocioDAO().mostrarSocio();

            String json = new Gson().toJson(lista);
            resp.getWriter().write(json); 

        } catch (IOException | SQLException ex) {
            resp.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            resp.getWriter().write("{\"error\":\"No se pudo obtener la lista\"}");
            ex.printStackTrace();
        }
    }
    
    @Override
    protected void doDelete(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        resp.setContentType("application/json; charset=UTF-8");
        
        // Obtener el idSocio de la URL: /backendWinner/socio/{id}
        String pathInfo = req.getPathInfo();
        if (pathInfo == null || pathInfo.equals("/")) {
            resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            resp.getWriter().write("{\"error\": \"ID de socio no proporcionado\"}");
            return;
        }

        try {
            // Extraer el ID de la URL
            int idSocio = Integer.parseInt(pathInfo.substring(1));

            System.out.println("Eliminando socio ID: " + idSocio);

            // Llamar al método de eliminación
            boolean eliminado = new SocioDAO().eliminarSocioCompleto(idSocio);

            if (eliminado) {
                resp.getWriter().write("{\"eliminado\": true, \"mensaje\": \"Socio eliminado correctamente\"}");
            } else {
                resp.setStatus(HttpServletResponse.SC_NOT_FOUND);
                resp.getWriter().write("{\"eliminado\": false, \"error\": \"Socio no encontrado o no se pudo eliminar\"}");
            }

        } catch (NumberFormatException e) {
            resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            resp.getWriter().write("{\"error\": \"ID de socio inválido\"}");
        } catch (SQLException e) {
            resp.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            resp.getWriter().write("{\"error\": \"Error en la base de datos: " + e.getMessage() + "\"}");
        }
    }

    
    @Override
    protected void doPut(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        resp.setContentType("application/json; charset=UTF-8");
        
        // Leer el JSON del cuerpo de la petición
        BufferedReader reader = req.getReader();
        StringBuilder body = new StringBuilder();
        String line;
        while((line = reader.readLine()) != null) body.append(line);
        System.out.println("JSON recibido para actualizar: " + body.toString());

        Gson gson = new GsonBuilder().setDateFormat("yyyy-MM-dd").create();
        Socio soc = gson.fromJson(body.toString(), Socio.class);

        if(soc == null || soc.getIdSocio() == 0) {
            resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            resp.getWriter().write("{\"error\": \"JSON mal formado o falta idSocio\"}");
        }

        try {
            boolean actualizado = new SocioDAO().actualizarSocioCompleto(soc);

            if (actualizado) {
                resp.getWriter().write("{\"actualizado\": true, \"mensaje\": \"Socio actualizado correctamente\"}");
            } else {
                resp.setStatus(HttpServletResponse.SC_NOT_FOUND);
                resp.getWriter().write("{\"actualizado\": false, \"error\": \"Socio no encontrado o no se pudo actualizar\"}");
            }

        } catch (SQLException ex) {
            if (ex.getMessage().contains("UNIQUE KEY constraint") || ex.getMessage().contains("duplicate key")) {
                resp.setStatus(HttpServletResponse.SC_CONFLICT);
                resp.getWriter().write("{\"actualizado\": false, \"error\": \"El email ya está registrado\"}");
            } else {
                resp.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
                resp.getWriter().write("{\"error\": \"Error en la base de datos: " + ex.getMessage() + "\"}");
            }
        }
    }
    
    
    @Override
    public String getServletInfo() {
        return "Short description";
    }// </editor-fold>

}
