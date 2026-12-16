package com.husjp.plan_cuidados.service;

import com.husjp.plan_cuidados.dto.PlanCuidadosDTO;
import org.springframework.stereotype.Service;
import org.springframework.util.MultiValueMap;

import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class PlanCuidadosService {

    private static final ZoneId ZONA_HOSPITAL = ZoneId.of("America/Bogota");
    private static final String HC_POR_DEFECTO = "1002962934";

    private final Map<String, PacienteDatos> pacientesPorHc = new ConcurrentHashMap<>();
    private final Map<String, PlanCuidadosDTO> planesPorHc = new ConcurrentHashMap<>();

    public PlanCuidadosService() {
        PacienteDatos inicial = new PacienteDatos();
        inicial.setHistoriaClinica(HC_POR_DEFECTO);
        inicial.setNombre("Camilo Sanchez Cruz");
        inicial.setIngreso("3");
        inicial.setProcedencia("Popayán");
        inicial.setEdad("25");
        inicial.setFechaIngreso("02/10/2026");
        inicial.setEspecialidad("Urgencias");
        inicial.setEntidad("Nueva EPS");
        inicial.setTelefono("3156167813");
        inicial.setCama("20");
        pacientesPorHc.put(HC_POR_DEFECTO, inicial);

        planesPorHc.put(HC_POR_DEFECTO, new PlanCuidadosDTO());
    }

    public String guardarPlan(
            String hc,
            String acudiente,
            String peso,
            String diagnostico,
            MultiValueMap<String, String> params
    ) {
        String hcNormalizado = normalizarTexto(hc);
        String hcDestino = hcNormalizado != null ? hcNormalizado : HC_POR_DEFECTO;

        PacienteDatos paciente = obtenerPacienteParaVista(hcDestino);
        paciente.setAcudiente(normalizarTexto(acudiente));
        paciente.setPeso(normalizarTexto(peso));
        paciente.setDiagnostico(normalizarTexto(diagnostico));

        PlanCuidadosDTO plan = obtenerPlanParaVista(hcDestino);
        if (params != null && !params.isEmpty()) {
            aplicarParametrosFormulario(plan, params);
        }
        actualizarDiasNutricion(plan);

        pacientesPorHc.put(hcDestino, paciente);
        planesPorHc.put(hcDestino, plan);

        return hcDestino;
    }

    public PacienteDatos buscarPacienteExistente(String hc) {
        String hcNormalizado = normalizarTexto(hc);
        if (hcNormalizado == null) {
            return null;
        }
        return pacientesPorHc.get(hcNormalizado);
    }

    public PacienteDatos obtenerPacienteParaVista(String hc) {
        String hcDestino = normalizarTexto(hc) != null ? normalizarTexto(hc) : HC_POR_DEFECTO;
        return pacientesPorHc.computeIfAbsent(hcDestino, key -> {
            PacienteDatos nuevo = new PacienteDatos();
            nuevo.setHistoriaClinica(key);
            return nuevo;
        });
    }

    public PlanCuidadosDTO obtenerPlanParaVista(String hc) {
        String hcDestino = normalizarTexto(hc) != null ? normalizarTexto(hc) : HC_POR_DEFECTO;
        PlanCuidadosDTO plan = planesPorHc.computeIfAbsent(hcDestino, key -> new PlanCuidadosDTO());
        actualizarDiasNutricion(plan);
        return plan;
    }

    private void aplicarParametrosFormulario(PlanCuidadosDTO plan, MultiValueMap<String, String> params) {
        plan.setComentarios(normalizarTexto(primerValor(params, "comentarios")));
        plan.setRiesgoPiel(normalizarTexto(primerValor(params, "riesgoPiel")));
        plan.setFechaRevisionPiel(normalizarTexto(primerValor(params, "fechaRevisionPiel")));
        plan.setDietaIndicada(normalizarTexto(primerValor(params, "dietaIndicada")));
        plan.setOxigenoterapia(normalizarTexto(primerValor(params, "oxigenoterapia")));

        List<String> dominios = params.get("dominios");
        if (dominios != null && !dominios.isEmpty()) {
            List<String> limpios = dominios.stream()
                    .map(this::normalizarTexto)
                    .filter(v -> v != null)
                    .toList();
            plan.setDominiosTexto(limpios.isEmpty() ? null : String.join(" | ", limpios));
        } else {
            plan.setDominiosTexto(null);
        }

        List<String> riesgosClinicos = params.get("riesgosClinicos");
        if (riesgosClinicos != null && !riesgosClinicos.isEmpty()) {
            String detalleAlergia = normalizarTexto(primerValor(params, "detalleAlergia"));
            String fechaCaidas = normalizarTexto(primerValor(params, "fechaRevisionCaidas"));

            List<String> formateados = riesgosClinicos.stream()
                    .map(this::normalizarTexto)
                    .filter(v -> v != null)
                    .map(r -> {
                        if ("Alergia a medicamentos o alimentos".equalsIgnoreCase(r) && detalleAlergia != null) {
                            return r + " (" + detalleAlergia + ")";
                        }
                        if ("Caídas".equalsIgnoreCase(r) && fechaCaidas != null) {
                            return "Riesgo de caídas - " + fechaCaidas;
                        }
                        return r;
                    })
                    .toList();

            plan.setRiesgosClinicosTexto(formateados.isEmpty() ? null : String.join(" | ", formateados));
        } else {
            plan.setRiesgosClinicosTexto(null);
        }
    }

    private String primerValor(MultiValueMap<String, String> params, String key) {
        List<String> values = params.get(key);
        return (values == null || values.isEmpty()) ? null : values.get(0);
    }

    public String normalizarTexto(String valor) {
        if (valor == null) {
            return null;
        }
        String trimmed = valor.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    public PlanCuidadosDTO iniciarNuevoPlanConNutricion(
            String nombreDieta,
            Integer volumenMl,
            Integer goteoCcHora
    ) {
        LocalDate hoy = LocalDate.now(ZONA_HOSPITAL);

        PlanCuidadosDTO plan = new PlanCuidadosDTO();
        plan.setNeActiva(true);
        plan.setNeNombreDieta(normalizarTexto(nombreDieta));
        plan.setNeVolumenMl(volumenMl);
        plan.setNeGoteoCcHora(goteoCcHora);
        plan.setNeFechaInicio(hoy);
        plan.setNeNumDias(1);

        return plan;
    }

    public PlanCuidadosDTO iniciarNuevoPlanConTpn(
            String nombreDieta,
            Integer volumenMl,
            Integer goteoCcHora
    ) {
        PlanCuidadosDTO plan = new PlanCuidadosDTO();
        iniciarTpnEnPlan(plan, nombreDieta, volumenMl, goteoCcHora);
        return plan;
    }

    public void iniciarNutricionEnPlan(
            PlanCuidadosDTO plan,
            String nombreDieta,
            Integer volumenMl,
            Integer goteoCcHora
    ) {
        if (plan == null) {
            return;
        }

        plan.setNeActiva(true);
        plan.setNeNombreDieta(normalizarTexto(nombreDieta));
        plan.setNeVolumenMl(volumenMl);
        plan.setNeGoteoCcHora(goteoCcHora);
        plan.setNeFechaInicio(LocalDate.now(ZONA_HOSPITAL));
        plan.setNeNumDias(1);
    }

    public void iniciarTpnEnPlan(
            PlanCuidadosDTO plan,
            String nombreDieta,
            Integer volumenMl,
            Integer goteoCcHora
    ) {
        if (plan == null) {
            return;
        }

        plan.setTpnActiva(true);
        plan.setTpnNombreDieta(normalizarTexto(nombreDieta));
        plan.setTpnVolumenMl(volumenMl);
        plan.setTpnGoteoCcHora(goteoCcHora);
        plan.setTpnFechaInicio(LocalDate.now(ZONA_HOSPITAL));
        plan.setTpnNumDias(1);
    }

    public void actualizarDiaNutricion(PlanCuidadosDTO plan) {
        if (plan == null || !Boolean.TRUE.equals(plan.getNeActiva())) {
            return;
        }

        LocalDate hoy = LocalDate.now(ZONA_HOSPITAL);
        if (plan.getNeFechaInicio() == null) {
            plan.setNeFechaInicio(hoy);
            plan.setNeNumDias(1);
            return;
        }

        long diasTranscurridos = ChronoUnit.DAYS.between(plan.getNeFechaInicio(), hoy);
        plan.setNeNumDias((int) Math.max(1, diasTranscurridos + 1));
    }

    public void actualizarDiaTpn(PlanCuidadosDTO plan) {
        if (plan == null || !Boolean.TRUE.equals(plan.getTpnActiva())) {
            return;
        }

        LocalDate hoy = LocalDate.now(ZONA_HOSPITAL);
        if (plan.getTpnFechaInicio() == null) {
            plan.setTpnFechaInicio(hoy);
            plan.setTpnNumDias(1);
            return;
        }

        long diasTranscurridos = ChronoUnit.DAYS.between(plan.getTpnFechaInicio(), hoy);
        plan.setTpnNumDias((int) Math.max(1, diasTranscurridos + 1));
    }

    public void actualizarDiasNutricion(PlanCuidadosDTO plan) {
        actualizarDiaNutricion(plan);
        actualizarDiaTpn(plan);
    }

    public static class PacienteDatos {
        private String historiaClinica;
        private String nombre;
        private String ingreso;
        private String procedencia;
        private String edad;
        private String fechaIngreso;
        private String especialidad;
        private String entidad;
        private String telefono;
        private String acudiente;
        private String cama;
        private String peso;
        private String diagnostico;

        public String getHistoriaClinica() { return historiaClinica; }
        public void setHistoriaClinica(String historiaClinica) { this.historiaClinica = historiaClinica; }
        public String getNombre() { return nombre; }
        public void setNombre(String nombre) { this.nombre = nombre; }
        public String getIngreso() { return ingreso; }
        public void setIngreso(String ingreso) { this.ingreso = ingreso; }
        public String getProcedencia() { return procedencia; }
        public void setProcedencia(String procedencia) { this.procedencia = procedencia; }
        public String getEdad() { return edad; }
        public void setEdad(String edad) { this.edad = edad; }
        public String getFechaIngreso() { return fechaIngreso; }
        public void setFechaIngreso(String fechaIngreso) { this.fechaIngreso = fechaIngreso; }
        public String getEspecialidad() { return especialidad; }
        public void setEspecialidad(String especialidad) { this.especialidad = especialidad; }
        public String getEntidad() { return entidad; }
        public void setEntidad(String entidad) { this.entidad = entidad; }
        public String getTelefono() { return telefono; }
        public void setTelefono(String telefono) { this.telefono = telefono; }
        public String getAcudiente() { return acudiente; }
        public void setAcudiente(String acudiente) { this.acudiente = acudiente; }
        public String getCama() { return cama; }
        public void setCama(String cama) { this.cama = cama; }
        public String getPeso() { return peso; }
        public void setPeso(String peso) { this.peso = peso; }
        public String getDiagnostico() { return diagnostico; }
        public void setDiagnostico(String diagnostico) { this.diagnostico = diagnostico; }
    }
}