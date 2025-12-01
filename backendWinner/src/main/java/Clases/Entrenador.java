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
public class Entrenador extends Persona{
    
    private int idEntrenador;
    private String experiencia;
    private String especialidad;
    // Getters y setters

    public int getIdEntrenador() {
        return idEntrenador;
    }

    public void setIdEntrenador(int idEntrenador) {
        this.idEntrenador = idEntrenador;
    }

    public String getExperiencia() {
        return experiencia;
    }

    public void setExperiencia(String experiencia) {
        this.experiencia = experiencia;
    }

    public String getEspecialidad() {
        return especialidad;
    }

    public void setEspecialidad(String especialidad) {
        this.especialidad = especialidad;
    }


    public Entrenador() {
    }

    public Entrenador(int idEntrenador, String experiencia, String especialidad, int idPersona, Integer idUser, String nombre, String apellidos, Date fechaNac, String email, String telefono, boolean estado, Date fechaRegistro) {
        super(idPersona, idUser, nombre, apellidos, fechaNac, email, telefono, estado, fechaRegistro);
        this.idEntrenador = idEntrenador;
        this.experiencia = experiencia;
        this.especialidad = especialidad;
    }

    public Entrenador(int idEntrenador, String experiencia, String especialidad) {
        this.idEntrenador = idEntrenador;
        this.experiencia = experiencia;
        this.especialidad = especialidad;
    }
    
    

    
}
