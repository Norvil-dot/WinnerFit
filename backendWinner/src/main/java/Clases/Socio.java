/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package Clases;
import java.sql.Date;
/**
 *
 * @author Jhonain
 */
public class Socio extends Persona {
    private int idSocio;
    private int idTipoMem;
    private String membresia;
    private Date fechaVen;
    
    public int getIdSocio() {
        return idSocio;
    }

    public void setIdSocio(int idSocio) {
        this.idSocio = idSocio;
    }

    public int getIdTipoMem() {
        return idTipoMem;
    }

    public void setIdTipoMem(int idTipoMem) {
        this.idTipoMem = idTipoMem;
    }

    public String getMembresia() {
        return membresia;
    }

    public void setMembresia(String membresia) {
        this.membresia = membresia;
    }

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

    public Date getFechaVen() {
        return fechaVen;
    }

    public void setFechaVen(Date fechaVen) {
        this.fechaVen = fechaVen;
    }

    

    public Socio(int idSocio, int idTipoMem, String membresia, Date fechaVen, int idPersona, Integer idUser, String nombre, String apellidos, Date fechaNac, String email, String telefono, boolean estado, Date fechaRegistro) {
        super(idPersona, idUser, nombre, apellidos, fechaNac, email, telefono, estado, fechaRegistro);
        this.idSocio = idSocio;
        this.idTipoMem = idTipoMem;
        this.membresia = membresia;
        this.fechaVen = fechaVen;
    }

    public Socio(int idSocio, int idTipoMem, String membresia, Date fechaVen) {
        this.idSocio = idSocio;
        this.idTipoMem = idTipoMem;
        this.membresia = membresia;
        this.fechaVen = fechaVen;
    }


    public Socio() {
    }
    
    
}
