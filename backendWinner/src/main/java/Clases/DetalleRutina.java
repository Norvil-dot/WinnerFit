/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package Clases;

import java.util.List;

/**
 *
 * @author Jhonain
 */
public class DetalleRutina {
private int idDetalle;
    private Rutina rutina;
    private Socio socio;           // objeto Socio, no solo id
    private Entrenador entrenador; // objeto Entrenador, no solo id
    private List<Ejercicio> ejercicios;

    private int idSocio;
    private int idEntrenador;

    public int getIdSocio() {
        return idSocio;
    }

    public void setIdSocio(int idSocio) {
        this.idSocio = idSocio;
    }

    public int getIdEntrenador() {
        return idEntrenador;
    }

    public void setIdEntrenador(int idEntrenador) {
        this.idEntrenador = idEntrenador;
    }
    public int getIdDetalle() {
        return idDetalle;
    }

    public void setIdDetalle(int idDetalle) {
        this.idDetalle = idDetalle;
    }

    public Rutina getRutina() {
        return rutina;
    }

    public void setRutina(Rutina rutina) {
        this.rutina = rutina;
    }

    public Socio getSocio() {
        return socio;
    }

    public void setSocio(Socio socio) {
        this.socio = socio;
    }

    public Entrenador getEntrenador() {
        return entrenador;
    }

    public void setEntrenador(Entrenador entrenador) {
        this.entrenador = entrenador;
    }

    public List<Ejercicio> getEjercicios() {
        return ejercicios;
    }

    public void setEjercicios(List<Ejercicio> ejercicios) {
        this.ejercicios = ejercicios;
    }

    public DetalleRutina(int idDetalle, Rutina rutina, Socio socio, Entrenador entrenador, List<Ejercicio> ejercicios, int idSocio, int idEntrenador) {
        this.idDetalle = idDetalle;
        this.rutina = rutina;
        this.socio = socio;
        this.entrenador = entrenador;
        this.ejercicios = ejercicios;
        this.idSocio = idSocio;
        this.idEntrenador = idEntrenador;
    }

    public DetalleRutina() {
    }

    
    
    
}
