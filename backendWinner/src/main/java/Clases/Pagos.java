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
public class Pagos {
    private int idPago;
    private int idSocio;
    private Date fechaPago; // o java.sql.Date
    private String nombre;
    private String apellidos;
    private double monto;
    private int idTipoPago;
    private String tipoPago;
    private Date fechaVen;
    private boolean estado;
    // Getters y setters

    public int getIdPago() {
        return idPago;
    }

    public void setIdPago(int idPago) {
        this.idPago = idPago;
    }

    public int getIdSocio() {
        return idSocio;
    }

    public void setIdSocio(int idSocio) {
        this.idSocio = idSocio;
    }

    public Date getFechaPago() {
        return fechaPago;
    }

    public void setFechaPago(Date fechaPago) {
        this.fechaPago = fechaPago;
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

    public double getMonto() {
        return monto;
    }

    public void setMonto(double monto) {
        this.monto = monto;
    }

    public int getIdTipoPago() {
        return idTipoPago;
    }

    public void setIdTipoPago(int idTipoPago) {
        this.idTipoPago = idTipoPago;
    }

    public String getTipoPago() {
        return tipoPago;
    }

    public void setTipoPago(String tipoPago) {
        this.tipoPago = tipoPago;
    }

    public Date getFechaVen() {
        return fechaVen;
    }

    public void setFechaVen(Date fechaVen) {
        this.fechaVen = fechaVen;
    }

    public boolean getEstado() {
        return estado;
    }

    public void setEstado(boolean estado) {
        this.estado = estado;
    }

    public Pagos(int idPago, int idSocio, Date fechaPago, String nombre, String apellidos, double monto, int idTipoPago, String tipoPago, Date fechaVen, boolean estado) {
        this.idPago = idPago;
        this.idSocio = idSocio;
        this.fechaPago = fechaPago;
        this.nombre = nombre;
        this.apellidos = apellidos;
        this.monto = monto;
        this.idTipoPago = idTipoPago;
        this.tipoPago = tipoPago;
        this.fechaVen = fechaVen;
        this.estado = estado;
    }

    public Pagos() {
    }


    
    
    
}
