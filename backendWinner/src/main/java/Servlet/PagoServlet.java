/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/JSP_Servlet/Servlet.java to edit this template
 */
package Servlet;

import Clases.Pagos;
import DAO.PagoDAO;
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
@WebServlet("/pago/*")
public class PagoServlet extends HttpServlet {



    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)throws ServletException, IOException {
        
        resp.setContentType("application/json; charset=UTF-8");

        
        try {
            ArrayList<Pagos> lista = new PagoDAO().listarPago();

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
        Pagos pag = gson.fromJson(body.toString(), Pagos.class);

        if(pag == null) {
            resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            resp.getWriter().write("{\"error\": \"JSON mal formado o campos no coinciden\"}");
            return; // Termina el método y no intenta usar dto
        }

        try {
            boolean registrado = new PagoDAO().registrarPago(pag);
            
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
        Pagos pag = gson.fromJson(body.toString(), Pagos.class);

        if(pag == null || pag.getIdPago() == 0) {
            resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            resp.getWriter().write("{\"error\": \"JSON mal formado o falta idPago\"}");
        }

        try {
            boolean actualizado = new PagoDAO().actualizarPago(pag);

            if (actualizado) {
                resp.getWriter().write("{\"actualizado\": true, \"mensaje\": \"Pago actualizado correctamente\"}");
            } else {
                resp.setStatus(HttpServletResponse.SC_NOT_FOUND);
                resp.getWriter().write("{\"actualizado\": false, \"error\": \"Pago no encontrado o no se pudo actualizar\"}");
            }

        } catch (SQLException ex) {
            ex.printStackTrace();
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
