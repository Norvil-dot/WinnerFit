/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/JSP_Servlet/Servlet.java to edit this template
 */
package Servlet;

import Clases.DetalleRutina;
import Clases.JwtToken;
import DAO.RutinaDAO;
import com.google.gson.Gson;
import java.io.IOException;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.BufferedReader;
import java.sql.SQLException;
import java.util.List;

/**
 *
 * @author Jhonain
 */
@WebServlet("/rutina/*")
public class RutinaServlet extends HttpServlet {
    

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse resp)throws ServletException, IOException {
        resp.setContentType("application/json; charset=UTF-8");
        
        
        List<DetalleRutina> lista = null;
        try {
            lista = new RutinaDAO().mostrarDetalleRutinas();
        } catch (SQLException ex) {
            System.getLogger(RutinaServlet.class.getName()).log(System.Logger.Level.ERROR, (String) null, ex);
        }
        String json = new Gson().toJson(lista);
        resp.getWriter().write(json); 
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        resp.setContentType("application/json; charset=UTF-8");
        
        // Leer el JSON completo
        BufferedReader reader = req.getReader();
        StringBuilder jsonBuilder = new StringBuilder();
        String line;
        while ((line = reader.readLine()) != null) {
            jsonBuilder.append(line);
        }
        System.out.println("JSON recibido: " + jsonBuilder.toString());
        String json = jsonBuilder.toString();

        // Puedes usar Gson o Jackson para mapear el JSON a objetos Java
        Gson gson = new Gson();
        DetalleRutina rutinaReq = gson.fromJson(json, DetalleRutina.class);

        // Donde RutinaRequest tiene: nombre, descripcion, nivel, duracion, socioId, entrenadorId, List<EjercicioRequest>
        boolean ok = false;
        
        try {
            ok = new RutinaDAO().registrarRutinaCompleta(
                rutinaReq.getRutina(),            // objeto Rutina con nombre, descripcion, nivel, duracion
                rutinaReq.getIdSocio(),
                rutinaReq.getIdEntrenador(),
                rutinaReq.getEjercicios()         // lista de EjercicioRequest con los datos
            );
            resp.setContentType("application/json");
            resp.setStatus(HttpServletResponse.SC_OK);
            resp.getWriter().write("{\"success\": " + ok + "}");
        } catch (Exception ex) {
            resp.setContentType("application/json");
            resp.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            resp.getWriter().write("{\"success\": false, \"error\": \"" + ex.getMessage() + "\"}");
        }
    }

    @Override
    protected void doPut(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        // Leer el cuerpo JSON
        resp.setContentType("application/json; charset=UTF-8");
        
        StringBuilder jsonBuilder = new StringBuilder();
        String line;
        try (BufferedReader reader = req.getReader()) {
            while ((line = reader.readLine()) != null) {
                jsonBuilder.append(line);
            }
        }

        String json = jsonBuilder.toString();
        System.out.println("JSON recibido: " + json);

        // Mapear JSON a DTO
        Gson gson = new Gson();
        // Clase que reciba idDetalle, rutina, idSocio, idEntrenador, ejercicios
        DetalleRutina updateReq = gson.fromJson(json, DetalleRutina.class);

        boolean ok = false;
        String errorMsg = "";

        try {
            ok = new RutinaDAO().actualizarRutinaCompleta(
                updateReq.getIdDetalle(),
                updateReq.getRutina(),
                updateReq.getIdSocio(),
                updateReq.getIdEntrenador(),
                updateReq.getEjercicios()
            );
        } catch (Exception ex) {
            errorMsg = ex.getMessage();
        }

        resp.setContentType("application/json");
        resp.setCharacterEncoding("UTF-8");
        if (ok) {
            resp.setStatus(HttpServletResponse.SC_OK);
            resp.getWriter().write("{\"success\": true}");
        } else {
            resp.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            resp.getWriter().write("{\"success\": false, \"error\": \"" + errorMsg + "\"}");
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
            int idDetalle = Integer.parseInt(pathInfo.substring(1));

            System.out.println("Eliminando Detalle rutina ID: " + idDetalle);

            // Llamar al método de eliminación
            boolean eliminado = new RutinaDAO().eliminarRutinaCompleta(idDetalle);

            if (eliminado) {
                resp.getWriter().write("{\"eliminado\": true, \"mensaje\": \"detalle de rutina eliminado correctamente\"}");
            } else {
                resp.setStatus(HttpServletResponse.SC_NOT_FOUND);
                resp.getWriter().write("{\"eliminado\": false, \"error\": \"detalle de rutina no encontrado o no se pudo eliminar\"}");
            }

        } catch (NumberFormatException e) {
            resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            resp.getWriter().write("{\"error\": \"ID de detalle de rutina inválido\"}");
        } catch (SQLException e) {
            resp.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            resp.getWriter().write("{\"error\": \"Error en la base de datos: " + e.getMessage() + "\"}");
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
