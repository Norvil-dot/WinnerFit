

package Clases;

import java.sql.Date;


/**
 *
 * @author Jhonain
 */
public class Persona {
    protected int idPersona;
    protected Integer idUser; // Puede ser null para socios sin user
    protected String nombre;
    protected String apellidos;
    protected Date fechaNac;   // Guárdalo como String o java.sql.Date según lo que manejes en JDBC
    protected String email;
    protected String telefono;
    protected boolean estado;    // true=activo, false=inactivo
    protected Date fechaRegistro; // o java.sql.Timestamp
    // Getters y setters

    public int getIdPersona() {
        return idPersona;
    }

    public void setIdPersona(int idPersona) {
        this.idPersona = idPersona;
    }

    public Integer getIdUser() {
        return idUser;
    }

    public void setIdUser(Integer idUser) {
        this.idUser = idUser;
    }

    public String getNombre() {
        return nombre;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }

    public String getApellidos() {
        return apellidos;
    }

    public void setApellidos(String apellidos) {
        this.apellidos = apellidos;
    }

    public Date getFechaNac() {
        return fechaNac;
    }

    public void setFechaNac(Date fechaNac) {
        this.fechaNac = fechaNac;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getTelefono() {
        return telefono;
    }

    public void setTelefono(String telefono) {
        this.telefono = telefono;
    }

    public boolean getEstado() {
        return estado;
    }

    public void setEstado(boolean estado) {
        this.estado = estado;
    }

    public Date getFechaRegistro() {
        return fechaRegistro;
    }

    public void setFechaRegistro(Date fechaRegistro) {
        this.fechaRegistro = fechaRegistro;
    }

    public Persona(int idPersona, Integer idUser, String nombre, String apellidos, Date fechaNac, String email, String telefono, boolean estado, Date fechaRegistro) {
        this.idPersona = idPersona;
        this.idUser = idUser;
        this.nombre = nombre;
        this.apellidos = apellidos;
        this.fechaNac = fechaNac;
        this.email = email;
        this.telefono = telefono;
        this.estado = estado;
        this.fechaRegistro = fechaRegistro;
    }

    public Persona() {
    }
    
}

