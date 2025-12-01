package Filters;

import Clases.JwtToken;
import jakarta.servlet.*;
import jakarta.servlet.annotation.WebFilter;
import jakarta.servlet.http.*;
import java.io.IOException;
import java.util.Arrays;
import java.util.List;

@WebFilter("/*")
public class AuthFilter implements Filter {
    
    // Rutas que NO requieren autenticación
    private static final List<String> RUTAS_PUBLICAS = Arrays.asList(
        "/login",
        "/user",
        "/pago",
        "/persona",
        "/userEntrenador",
        "/user"
    );


    @Override
    public void init(FilterConfig filterConfig) throws ServletException {
        // Inicialización si es necesaria
    }

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {
        
        HttpServletRequest httpRequest = (HttpServletRequest) request;
        HttpServletResponse httpResponse = (HttpServletResponse) response;
        
        String path = httpRequest.getRequestURI();
        String contextPath = httpRequest.getContextPath();
        String relativePath = path.substring(contextPath.length());
        System.out.println("PATH RECIBIDO -> " + relativePath);
        
        
        
        // Si es una ruta pública, continuar sin validar token
        if (esRutaPublica(relativePath)) {
            chain.doFilter(request, response);
            return;
        }
        
        // Si es OPTIONS, ya fue manejado por CorsFilter
        if ("OPTIONS".equalsIgnoreCase(httpRequest.getMethod())) {
            chain.doFilter(request, response);
            return;
        }
        
        // Validar token para rutas protegidas
        String authHeader = httpRequest.getHeader("Authorization");
        
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            httpResponse.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            httpResponse.setContentType("application/json; charset=UTF-8");
            httpResponse.getWriter().write("{\"error\":\"No se envió token de autenticación\"}");
            return;
        }
        
        String token = authHeader.substring(7);
        
        try {
            JwtToken.verificarToken(token);
            // Token válido, continuar con la petición
            chain.doFilter(request, response);
        } catch (Exception e) {
            httpResponse.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            httpResponse.setContentType("application/json; charset=UTF-8");
            httpResponse.getWriter().write("{\"error\":\"Token inválido o expirado\"}");
        }
    }
    
    private boolean esRutaPublica(String path) {
        return RUTAS_PUBLICAS.stream().anyMatch(path::contains);
    }

    @Override
    public void destroy() {
        // Limpieza si es necesaria
    }
}