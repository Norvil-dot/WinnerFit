/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package Clases;

import org.json.JSONObject;

/**
 *
 * @author Jhonain
 */
public class Users {
    private int idUser;
    private String username;
    private String pass;
    private String role;
    // Getters y setters

    public int getIdUser() {
        return idUser;
    }

    public void setIdUser(int idUser) {
        this.idUser = idUser;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getPass() {
        return pass;
    }

    public void setPass(String pass) {
        this.pass = pass;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public Users() {
    }

    public Users(int idUser, String username, String pass, String role) {
        this.idUser = idUser;
        this.username = username;
        this.pass = pass;
        this.role = role;
    }
    
    public JSONObject toJSON() {
        JSONObject json = new JSONObject();
        json.put("idUser", idUser);
        json.put("username", username);
        json.put("role", role);
        return json;
    }

    
}
