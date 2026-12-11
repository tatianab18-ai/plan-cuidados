package co.gov.hospitalsanjose.plancuidados.dto;

public class PacienteCabeceraDTO {

    private String historiaClinica;
    private String nombreCompleto;
    private String numeroIngreso;
    private String cama;
    private String procedencia;
    private Integer edad;
    private String fechaIngreso;
    private String especialidad;
    private String entidad;
    private String telefono;
    private String boletaEntregadaA;
    private String peso;
    private String diagnosticos;

    public PacienteCabeceraDTO() {}

    public PacienteCabeceraDTO(String historiaClinica, String nombreCompleto, String numeroIngreso,
                               String cama, String procedencia, Integer edad, String fechaIngreso,
                               String especialidad, String entidad, String telefono,
                               String boletaEntregadaA, String peso, String diagnosticos) {
        this.historiaClinica = historiaClinica;
        this.nombreCompleto = nombreCompleto;
        this.numeroIngreso = numeroIngreso;
        this.cama = cama;
        this.procedencia = procedencia;
        this.edad = edad;
        this.fechaIngreso = fechaIngreso;
        this.especialidad = especialidad;
        this.entidad = entidad;
        this.telefono = telefono;
        this.boletaEntregadaA = boletaEntregadaA;
        this.peso = peso;
        this.diagnosticos = diagnosticos;
    }

    // Getters y Setters
    public String getHistoriaClinica() { return historiaClinica; }
    public void setHistoriaClinica(String historiaClinica) { this.historiaClinica = historiaClinica; }

    public String getNombreCompleto() { return nombreCompleto; }
    public void setNombreCompleto(String nombreCompleto) { this.nombreCompleto = nombreCompleto; }

    public String getNumeroIngreso() { return numeroIngreso; }
    public void setNumeroIngreso(String numeroIngreso) { this.numeroIngreso = numeroIngreso; }

    public String getCama() { return cama; }
    public void setCama(String cama) { this.cama = cama; }

    public String getProcedencia() { return procedencia; }
    public void setProcedencia(String procedencia) { this.procedencia = procedencia; }

    public Integer getEdad() { return edad; }
    public void setEdad(Integer edad) { this.edad = edad; }

    public String getFechaIngreso() { return fechaIngreso; }
    public void setFechaIngreso(String fechaIngreso) { this.fechaIngreso = fechaIngreso; }

    public String getEspecialidad() { return especialidad; }
    public void setEspecialidad(String especialidad) { this.especialidad = especialidad; }

    public String getEntidad() { return entidad; }
    public void setEntidad(String entidad) { this.entidad = entidad; }

    public String getTelefono() { return telefono; }
    public void setTelefono(String telefono) { this.telefono = telefono; }

    public String getBoletaEntregadaA() { return boletaEntregadaA; }
    public void setBoletaEntregadaA(String boletaEntregadaA) { this.boletaEntregadaA = boletaEntregadaA; }

    public String getPeso() { return peso; }
    public void setPeso(String peso) { this.peso = peso; }

    public String getDiagnosticos() { return diagnosticos; }
    public void setDiagnosticos(String diagnosticos) { this.diagnosticos = diagnosticos; }
}