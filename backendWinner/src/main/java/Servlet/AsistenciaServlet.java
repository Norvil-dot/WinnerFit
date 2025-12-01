/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/JSP_Servlet/Servlet.java to edit this template
 */
package Servlet;

import Clases.Asistencia;
import DAO.AsistenciaDAO;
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
@WebServlet("/asistencia/*")
public class AsistenciaServlet extends HttpServlet {
    
    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)throws ServletException, IOException {
        
        resp.setContentType("application/json; charset=UTF-8");

        
        try {
            ArrayList<Asistencia> lista = new AsistenciaDAO().listarAsistencia();

            String json = new Gson().toJson(lista);
            resp.getWriter().write(json); 

        } catch (IOException | SQLException ex) {
            resp.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            resp.getWriter().write("{\"error\":\"No se pudo obtener la lista\"}");
            ex.printStackTrace();
        }
    }


    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp)throws ServletException, IOException {
        
        resp.setContentType("application/json; charset=UTF-8");
        
        
        // ---- Lee y muestra el JSON recibido ----
        BufferedReader reader = req.getReader();
        StringBuilder body = new StringBuilder();
        String line;
        while((line = reader.readLine()) != null) body.append(line);
        System.out.println("JSON recibido: " + body.toString());

        Gson gson = new GsonBuilder().setDateFormat("yyyy-MM-dd").create();
        Asistencia asis = gson.fromJson(body.toString(), Asistencia.class);

        if(asis == null) {
            resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            resp.getWriter().write("{\"error\": \"JSON mal formado o campos no coinciden\"}");
            return; // Termina el método y no intenta usar dto
        }

        try {
            boolean registrado = new AsistenciaDAO().registrarAsistencia(asis);
            
            if(registrado){
                resp.getWriter().write("{\"registrado\": " + registrado + "}");
            }else{
                resp.setStatus(HttpServletResponse.SC_CONFLICT); // 409 Conflict
                resp.getWriter().write("{\"registrado\": false,}");
            }
        } catch (IOException | SQLException ex) {
            ex.getMessage() ;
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
        Asistencia asis = gson.fromJson(body.toString(), Asistencia.class);

        if(asis == null || asis.getIdAsistencia() == 0) {
            resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            resp.getWriter().write("{\"error\": \"JSON mal formado o falta idAsistencia\"}");
        }

        try {
            boolean actualizado = new AsistenciaDAO().actualizarAsistencia(asis);

            if (actualizado) {
                resp.getWriter().write("{\"actualizado\": true, \"mensaje\": \"asistencia actualizado correctamente\"}");
            } else {
                resp.setStatus(HttpServletResponse.SC_NOT_FOUND);
                resp.getWriter().write("{\"actualizado\": false, \"error\": \"asistencia no encontrado o no se pudo actualizar\"}");
            }

        } catch (SQLException ex) {
            ex.printStackTrace();
        }
    }
    
    
    @Override
    protected void doDelete(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        resp.setContentType("application/json; charset=UTF-8");
        
        // Obtener idAsistencia de la url: /backendWinner/asistencia/{id}
        String pathInfo = req.getPathInfo();
        if (pathInfo == null || pathInfo.equals("/")) {
            resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            resp.getWriter().write("{\"error\": \"ID de asistencia no proporcionado\"}");
            return;
        }

        try {
            // Extraer el ID de la url
            int idAsistencia = Integer.parseInt(pathInfo.substring(1));

            System.out.println("Eliminando Asistencia ID: " + idAsistencia);

            // Llamar al método de eliminación
            boolean eliminado = new AsistenciaDAO().eliminarAsistencia(idAsistencia);

            if (eliminado) {
                resp.getWriter().write("{\"eliminado\": true, \"mensaje\": \"Asistencia eliminada correctamente\"}");
            } else {
                resp.setStatus(HttpServletResponse.SC_NOT_FOUND);
                resp.getWriter().write("{\"eliminado\": false, \"error\": \"Asistencia no encontrada o no se pudo eliminar\"}");
            }

        } catch (NumberFormatException e) {
            resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            resp.getWriter().write("{\"error\": \"ID de asistencia inválido\"}");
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
