/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package Clases;

import com.auth0.jwt.JWT;
import com.auth0.jwt.JWTVerifier;
import com.auth0.jwt.algorithms.Algorithm;
import com.auth0.jwt.interfaces.DecodedJWT;
import java.util.Date;

/**
 *
 * @author Jhonain
 */
public class JwtToken {
    
    private static final String SECRET = "clave-super-secreta-123"; // pásala a config
    private static final long EXPIRATION_MS = 30 * 60 * 1000; // 30 min

    private static Algorithm getAlgorithm() {
        return Algorithm.HMAC256(SECRET);
    }

    public static String generarToken(Users user) {
        long ahora = System.currentTimeMillis();
        return JWT.create()
                .withIssuer("backendWinner")
                .withSubject(String.valueOf(user.getIdUser()))
                .withClaim("username", user.getUsername())
                .withClaim("role", user.getRole())
                .withIssuedAt(new Date(ahora))
                .withExpiresAt(new Date(ahora + EXPIRATION_MS))
                .sign(getAlgorithm());
    }

    public static DecodedJWT verificarToken(String token) {
        JWTVerifier verifier = JWT.require(getAlgorithm())
                .withIssuer("backendWinner")
                .build();
        return verifier.verify(token); // lanza excepción si es inválido/expirado
    }
}
