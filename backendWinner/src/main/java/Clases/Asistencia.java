/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package Clases;

import java.sql.Date;
import java.sql.Time;

/**
 *
 * @author Jhonain
 */
public class Asistencia {
    private int idAsistencia;
    private int idSocio;
    private Date fecha;       // o java.sql.Date
    private String horaEntrada; // "HH:mm:ss"
    private String horaSalida;  // "HH:mm:ss"
    private boolean estado;
    private Integer duracion;
    
    private String nombreSocio;
    private String apellidoSocio;
    // Getters y setters

    public int getIdAsistencia() {
        return idAsistencia;
    }

    public void setIdAsistencia(int idAsistencia) {
        this.idAsistencia = idAsistencia;
    }

    public int getIdSocio() {
        return idSocio;
    }

    public void setIdSocio(int idSocio) {
        this.idSocio = idSocio;
    }

    public Date getFecha() {
        return fecha;
    }

    public void setFecha(Date fecha) {
        this.fecha = fecha;
    }

    public String getHoraEntrada() {
        return horaEntrada;
    }

    public void setHoraEntrada(String horaEntrada) {
        this.horaEntrada = horaEntrada;
    }

    public String getHoraSalida() {
        return horaSalida;
    }

    public void setHoraSalida(String horaSalida) {
        this.horaSalida = horaSalida;
    }

    public boolean getEstado() {
        return estado;
    }

    public void setEstado(boolean estado) {
        this.estado = estado;
    }

    public Integer getDuracion() {
        return duracion;
    }

    public void setDuracion(Integer duracion) {
        this.duracion = duracion;
    }

    public String getNombreSocio() {
        return nombreSocio;
    }

    public void setNombreSocio(String nombreSocio) {
        this.nombreSocio = nombreSocio;
    }

    public String getApellidoSocio() {
        return apellidoSocio;
    }

    public void setApellidoSocio(String apellidoSocio) {
        this.apellidoSocio = apellidoSocio;
    }

    public Asistencia(int idAsistencia, int idSocio, Date fecha, String horaEntrada, String horaSalida, boolean estado, Integer duracion, String nombreSocio, String apellidoSocio) {
        this.idAsistencia = idAsistencia;
        this.idSocio = idSocio;
        this.fecha = fecha;
        this.horaEntrada = horaEntrada;
        this.horaSalida = horaSalida;
        this.estado = estado;
        this.duracion = duracion;
        this.nombreSocio = nombreSocio;
        this.apellidoSocio = apellidoSocio;
    }

    public Asistencia() {
        
    }    
    
}
