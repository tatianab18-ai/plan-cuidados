package com.husjp.plan_cuidados.dto;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

public class PlanCuidadosDTO {

    // --- Nutrición Enteral (NE) ---
    private Boolean neActiva = Boolean.FALSE;
    private String neNombreDieta;
    private Integer neVolumenMl;
    private Integer neGoteoCcHora;
    private LocalDate neFechaInicio;
    private Integer neNumDias = 1;

    // --- Nutrición Parenteral Total (TPN) ---
    private Boolean tpnActiva = Boolean.FALSE;
    private String tpnNombreDieta;
    private Integer tpnVolumenMl;
    private Integer tpnGoteoCcHora;
    private LocalDate tpnFechaInicio;
    private Integer tpnNumDias = 1;

    // --- Bloque 1: Dominios, riesgos y comentarios ---
    private String dominiosTexto;
    private String riesgosClinicosTexto;
    private String riesgoPiel;
    private String fechaRevisionPiel;
    private String riesgosIndividualesTexto;
    private String comentarios;

    // --- Bloque 2: Dietas, frecuencia, terapia y vigilancia ---
    private String dietaIndicada;
    private List<String> tagsDieta = new ArrayList<>();
    private String tipoDietaTexto;
    private String frecuenciaTexto;
    private String oxigenoterapia;
    private String vigilanciaTexto;
    private List<String> alertasVigilancia = new ArrayList<>();
    private List<String> terapias = new ArrayList<>();

    // --- Bloque 3: Seguridad, movilización y aislamiento ---
    private List<String> seguridadTags = new ArrayList<>();
    private List<String> movilizacionTags = new ArrayList<>();
    private String controlLiquidosTexto;
    private String aislamientoTexto;
    private String heridaTexto;

    // --- Bloque 4: Cuidados, sondas y curaciones ---
    private String sondasTexto;
    private String sondaVesicalTexto;
    private String drenesTexto;
    private String accesosVenososTexto;

    // Getters y Setters - NE
    public Boolean getNeActiva() { return neActiva; }
    public void setNeActiva(Boolean neActiva) { this.neActiva = neActiva; }

    public String getNeNombreDieta() { return neNombreDieta; }
    public void setNeNombreDieta(String neNombreDieta) { this.neNombreDieta = neNombreDieta; }

    public Integer getNeVolumenMl() { return neVolumenMl; }
    public void setNeVolumenMl(Integer neVolumenMl) { this.neVolumenMl = neVolumenMl; }

    public Integer getNeGoteoCcHora() { return neGoteoCcHora; }
    public void setNeGoteoCcHora(Integer neGoteoCcHora) { this.neGoteoCcHora = neGoteoCcHora; }

    public LocalDate getNeFechaInicio() { return neFechaInicio; }
    public void setNeFechaInicio(LocalDate neFechaInicio) { this.neFechaInicio = neFechaInicio; }

    public Integer getNeNumDias() { return neNumDias; }
    public void setNeNumDias(Integer neNumDias) { this.neNumDias = neNumDias; }

    // Getters y Setters - TPN
    public Boolean getTpnActiva() { return tpnActiva; }
    public void setTpnActiva(Boolean tpnActiva) { this.tpnActiva = tpnActiva; }

    public String getTpnNombreDieta() { return tpnNombreDieta; }
    public void setTpnNombreDieta(String tpnNombreDieta) { this.tpnNombreDieta = tpnNombreDieta; }

    public Integer getTpnVolumenMl() { return tpnVolumenMl; }
    public void setTpnVolumenMl(Integer tpnVolumenMl) { this.tpnVolumenMl = tpnVolumenMl; }

    public Integer getTpnGoteoCcHora() { return tpnGoteoCcHora; }
    public void setTpnGoteoCcHora(Integer tpnGoteoCcHora) { this.tpnGoteoCcHora = tpnGoteoCcHora; }

    public LocalDate getTpnFechaInicio() { return tpnFechaInicio; }
    public void setTpnFechaInicio(LocalDate tpnFechaInicio) { this.tpnFechaInicio = tpnFechaInicio; }

    public Integer getTpnNumDias() { return tpnNumDias; }
    public void setTpnNumDias(Integer tpnNumDias) { this.tpnNumDias = tpnNumDias; }

    // Getters y Setters - Bloque 1
    public String getDominiosTexto() { return dominiosTexto; }
    public void setDominiosTexto(String dominiosTexto) { this.dominiosTexto = dominiosTexto; }

    public String getRiesgosClinicosTexto() { return riesgosClinicosTexto; }
    public void setRiesgosClinicosTexto(String riesgosClinicosTexto) { this.riesgosClinicosTexto = riesgosClinicosTexto; }

    public String getRiesgoPiel() { return riesgoPiel; }
    public void setRiesgoPiel(String riesgoPiel) { this.riesgoPiel = riesgoPiel; }

    public String getFechaRevisionPiel() { return fechaRevisionPiel; }
    public void setFechaRevisionPiel(String fechaRevisionPiel) { this.fechaRevisionPiel = fechaRevisionPiel; }

    public String getRiesgosIndividualesTexto() { return riesgosIndividualesTexto; }
    public void setRiesgosIndividualesTexto(String riesgosIndividualesTexto) { this.riesgosIndividualesTexto = riesgosIndividualesTexto; }

    public String getComentarios() { return comentarios; }
    public void setComentarios(String comentarios) { this.comentarios = comentarios; }

    // Getters y Setters - Bloque 2
    public String getDietaIndicada() { return dietaIndicada; }
    public void setDietaIndicada(String dietaIndicada) { this.dietaIndicada = dietaIndicada; }

    public List<String> getTagsDieta() { return tagsDieta; }
    public void setTagsDieta(List<String> tagsDieta) { this.tagsDieta = tagsDieta; }

    public String getTipoDietaTexto() { return tipoDietaTexto; }
    public void setTipoDietaTexto(String tipoDietaTexto) { this.tipoDietaTexto = tipoDietaTexto; }

    public String getFrecuenciaTexto() { return frecuenciaTexto; }
    public void setFrecuenciaTexto(String frecuenciaTexto) { this.frecuenciaTexto = frecuenciaTexto; }

    public String getOxigenoterapia() { return oxigenoterapia; }
    public void setOxigenoterapia(String oxigenoterapia) { this.oxigenoterapia = oxigenoterapia; }

    public String getVigilanciaTexto() { return vigilanciaTexto; }
    public void setVigilanciaTexto(String vigilanciaTexto) { this.vigilanciaTexto = vigilanciaTexto; }

    public List<String> getAlertasVigilancia() { return alertasVigilancia; }
    public void setAlertasVigilancia(List<String> alertasVigilancia) { this.alertasVigilancia = alertasVigilancia; }

    public List<String> getTerapias() { return terapias; }
    public void setTerapias(List<String> terapias) { this.terapias = terapias; }

    // Getters y Setters - Bloque 3
    public List<String> getSeguridadTags() { return seguridadTags; }
    public void setSeguridadTags(List<String> seguridadTags) { this.seguridadTags = seguridadTags; }

    public List<String> getMovilizacionTags() { return movilizacionTags; }
    public void setMovilizacionTags(List<String> movilizacionTags) { this.movilizacionTags = movilizacionTags; }

    public String getControlLiquidosTexto() { return controlLiquidosTexto; }
    public void setControlLiquidosTexto(String controlLiquidosTexto) { this.controlLiquidosTexto = controlLiquidosTexto; }

    public String getAislamientoTexto() { return aislamientoTexto; }
    public void setAislamientoTexto(String aislamientoTexto) { this.aislamientoTexto = aislamientoTexto; }

    public String getHeridaTexto() { return heridaTexto; }
    public void setHeridaTexto(String heridaTexto) { this.heridaTexto = heridaTexto; }

    // Getters y Setters - Bloque 4
    public String getSondasTexto() { return sondasTexto; }
    public void setSondasTexto(String sondasTexto) { this.sondasTexto = sondasTexto; }

    public String getSondaVesicalTexto() { return sondaVesicalTexto; }
    public void setSondaVesicalTexto(String sondaVesicalTexto) { this.sondaVesicalTexto = sondaVesicalTexto; }

    public String getDrenesTexto() { return drenesTexto; }
    public void setDrenesTexto(String drenesTexto) { this.drenesTexto = drenesTexto; }

    public String getAccesosVenososTexto() { return accesosVenososTexto; }
    public void setAccesosVenososTexto(String accesosVenososTexto) { this.accesosVenososTexto = accesosVenososTexto; }
}