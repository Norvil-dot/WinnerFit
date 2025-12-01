/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package Clases;

/**
 *
 * @author Jhonain
 */
public class TipoMembresia {
    
    private int idTipoMen;
    private String nombre;
    private String descripcion;
    // Getters y setters

    public int getIdTipoMen() {
        return idTipoMen;
    }

    public void setIdTipoMen(int idTipoMen) {
        this.idTipoMen = idTipoMen;
    }

    public String getNombre() {
        return nombre;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }

    public String getDescripcion() {
        return descripcion;
    }

    public void setDescripcion(String descripcion) {
        this.descripcion = descripcion;
    }

    public TipoMembresia(int idTipoMen, String nombre, String descripcion) {
        this.idTipoMen = idTipoMen;
        this.nombre = nombre;
        this.descripcion = descripcion;
    }

    public TipoMembresia() {
    }
    
    
}
