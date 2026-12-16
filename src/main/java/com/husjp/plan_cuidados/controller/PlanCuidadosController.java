package com.husjp.plan_cuidados.controller;

import com.husjp.plan_cuidados.dto.PacienteCabeceraDTO;
import com.husjp.plan_cuidados.dto.PlanCuidadosDTO;
import com.husjp.plan_cuidados.service.PlanCuidadosService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.util.MultiValueMap;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;
import org.springframework.web.bind.annotation.RequestParam;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Controller
@RequestMapping("/plan-cuidados")
public class PlanCuidadosController {

    private final PlanCuidadosService planCuidadosService;

    public PlanCuidadosController(PlanCuidadosService planCuidadosService) {
        this.planCuidadosService = planCuidadosService;
    }

    @ModelAttribute("plan")
    public PlanCuidadosDTO inicializarPlan() {
        return new PlanCuidadosDTO();
    }

    @GetMapping
    public String mostrarPlanCuidados(
            @RequestParam(name = "hc", required = false) String hc,
            @RequestParam(name = "fechaPlan", required = false) String fechaPlan,
            Model model) {

        DateTimeFormatter formato = DateTimeFormatter.ofPattern("dd/MM/yyyy");
        LocalDate hoy = LocalDate.now();
        String fechaHoy = hoy.format(formato);

        String fechaSeleccionada = (fechaPlan != null && !fechaPlan.trim().isEmpty())
                ? fechaPlan.trim()
                : fechaHoy;

        List<String> fechasDisponibles = List.of(
                fechaHoy,
                hoy.minusDays(1).format(formato),
                hoy.minusDays(2).format(formato)
        );

        PlanCuidadosDTO plan = new PlanCuidadosDTO();
        boolean pacienteEncontrado = false;
        String mensajeHcNoEncontrada = null;

        if (hc != null && !hc.trim().isEmpty()) {
            String cedula = hc.trim();
            model.addAttribute("hcBuscada", cedula);

            PacienteCabeceraDTO paciente = obtenerPacienteDemo(cedula);
            boolean tieneDatosValidos = paciente != null
                    && paciente.getHistoriaClinica() != null
                    && !paciente.getHistoriaClinica().trim().isEmpty()
                    && paciente.getNombreCompleto() != null
                    && !paciente.getNombreCompleto().trim().isEmpty();

            if (tieneDatosValidos) {
                pacienteEncontrado = true;
                model.addAttribute("paciente", paciente);

                // Si tu PlanCuidadosService tiene un método para obtener/calcular el plan,
                // asegúrate de que el nombre coincida y nunca retorne null:
                // PlanCuidadosDTO planConsultado = planCuidadosService.obtenerPlan(cedula, fechaSeleccionada);
                // if (planConsultado != null) {
                //     plan = planConsultado;
                // }
            } else {
                mensajeHcNoEncontrada = "La historia clínica \"" + cedula + "\" no existe.";
            }
        }

        model.addAttribute("pacienteEncontrado", pacienteEncontrado);
        model.addAttribute("mensajeHcNoEncontrada", mensajeHcNoEncontrada);
        model.addAttribute("plan", plan);
        model.addAttribute("fechasDisponibles", fechasDisponibles);
        model.addAttribute("fechaSeleccionada", fechaSeleccionada);

        return "planCuidados/index";
    }

    @PostMapping("/guardar")
    public String guardarPlanCuidados(
            @RequestParam(name = "hc", required = false) String hc,
            @RequestParam(name = "acudiente", required = false) String acudiente,
            @RequestParam(name = "peso", required = false) String peso,
            @RequestParam(name = "diagnostico", required = false) String diagnostico,
            @RequestParam MultiValueMap<String, String> params,
            RedirectAttributes redirectAttributes) {

        String hcLimpio = normalizarTexto(hc);
        String hcDestino = hcLimpio != null ? hcLimpio : "1002962934";

        String acudienteLimpio = normalizarTexto(acudiente);
        String pesoLimpio = normalizarTexto(peso);
        String diagnosticoLimpio = normalizarTexto(diagnostico);

        planCuidadosService.guardarPlan(hcDestino, acudienteLimpio, pesoLimpio, diagnosticoLimpio, params);

        redirectAttributes.addFlashAttribute("acudienteGuardado", acudienteLimpio);
        redirectAttributes.addFlashAttribute("pesoGuardado", pesoLimpio);
        redirectAttributes.addFlashAttribute("diagnosticoGuardado", diagnosticoLimpio);

        return "redirect:/plan-cuidados?hc=" + hcDestino;
    }

    private String normalizarTexto(String valor) {
        if (valor == null) {
            return null;
        }
        String trimmed = valor.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    @RequestMapping(value = "/imprimir", method = {RequestMethod.GET, RequestMethod.POST})
    public String vistaImpresion(
            @RequestParam(name = "hc", required = false, defaultValue = "1002962934") String hc,
            @RequestParam(required = false) MultiValueMap<String, String> formParams,
            Model model) {

        // 1. Cargar cabecera del paciente desde el servicio (con los datos guardados)
        PlanCuidadosService.PacienteDatos pacienteGuardado = planCuidadosService.obtenerPacienteParaVista(hc);

        String acudienteForm = normalizarTexto(obtenerValor(formParams, "acudiente", null));
        String pesoForm = normalizarTexto(obtenerValor(formParams, "peso", null));
        String diagnosticoForm = normalizarTexto(obtenerValor(formParams, "diagnostico", null));

        if (acudienteForm != null || pesoForm != null || diagnosticoForm != null) {
            planCuidadosService.guardarPlan(
                    hc,
                    acudienteForm != null ? acudienteForm : pacienteGuardado.getAcudiente(),
                    pesoForm != null ? pesoForm : pacienteGuardado.getPeso(),
                    diagnosticoForm != null ? diagnosticoForm : pacienteGuardado.getDiagnostico(),
                    formParams
            );
            pacienteGuardado = planCuidadosService.obtenerPacienteParaVista(hc);
        }

        String cedula = (hc != null && !hc.trim().isEmpty()) ? hc.trim() : "1002962934";

        PacienteCabeceraDTO pacienteDto = new PacienteCabeceraDTO(
                (pacienteGuardado != null && pacienteGuardado.getHistoriaClinica() != null) ? pacienteGuardado.getHistoriaClinica() : cedula,
                (pacienteGuardado != null && pacienteGuardado.getNombre() != null) ? pacienteGuardado.getNombre() : "Camilo Sanchez Cruz",
                (pacienteGuardado != null && pacienteGuardado.getIngreso() != null) ? pacienteGuardado.getIngreso() : "3",
                (pacienteGuardado != null && pacienteGuardado.getCama() != null) ? pacienteGuardado.getCama() : "20",
                (pacienteGuardado != null && pacienteGuardado.getProcedencia() != null) ? pacienteGuardado.getProcedencia() : "Popayán",
                (pacienteGuardado != null && pacienteGuardado.getEdad() != null) ? Integer.valueOf(pacienteGuardado.getEdad().toString().trim()) : 25,
                (pacienteGuardado != null && pacienteGuardado.getFechaIngreso() != null) ? pacienteGuardado.getFechaIngreso() : "02/10/2026",
                (pacienteGuardado != null && pacienteGuardado.getEspecialidad() != null) ? pacienteGuardado.getEspecialidad() : "Urgencias",
                (pacienteGuardado != null && pacienteGuardado.getEntidad() != null) ? pacienteGuardado.getEntidad() : "Nueva EPS",
                (pacienteGuardado != null && pacienteGuardado.getTelefono() != null) ? pacienteGuardado.getTelefono() : "3156167813",
                (pacienteGuardado != null && pacienteGuardado.getAcudiente() != null) ? pacienteGuardado.getAcudiente() : "",
                (pacienteGuardado != null && pacienteGuardado.getPeso() != null) ? pacienteGuardado.getPeso() : "",
                (pacienteGuardado != null && pacienteGuardado.getDiagnostico() != null) ? pacienteGuardado.getDiagnostico() : ""
        );

        model.addAttribute("paciente", pacienteDto);

        model.addAttribute("paciente", pacienteDto);

        // 2. Construir mapa resumen SOLO con lo seleccionado en el formulario (vacío si no hay selección)
        Map<String, Object> plan = new HashMap<>();

        // --- BLOQUE 1: DOMINIOS NANDA, RIESGOS Y COMENTARIOS ---
        plan.put("dominiosTexto", unirValores(formParams, "dominios", ""));
        plan.put("riesgoPiel", obtenerValor(formParams, "riesgoPiel", ""));
        plan.put("fechaRevisionPiel", formatearFecha(obtenerValor(formParams, "fechaRevisionPiel", "")));
        plan.put("riesgosClinicosTexto", construirTextoRiesgosClinicos(formParams));
        plan.put("riesgosIndividualesTexto", construirTextoRiesgosIP(formParams));
        plan.put("comentarios", obtenerValor(formParams, "comentarios", ""));

        // --- BLOQUE 2: DIETAS, FRECUENCIA, TERAPIA Y VIGILANCIA ---
        plan.put("dietaIndicada", obtenerValor(formParams, "dietaIndicada", ""));
        plan.put("tagsDieta", obtenerLista(formParams, "tagsDieta"));
        plan.put("tipoDietaTexto", construirTextoTipoDieta(formParams));
        plan.put("frecuenciaTexto", construirTextoFrecuencia(formParams));
        plan.put("oxigenoterapia", construirTextoOxigenoterapia(formParams));
        plan.put("vigilanciaTexto", construirTextoVigilancia(formParams));
        plan.put("alertasVigilancia", obtenerLista(formParams, "alertasVigilancia"));
        plan.put("terapias", obtenerLista(formParams, "terapias"));

        // --- BLOQUE 3: SEGURIDAD, MOVILIZACIÓN Y AISLAMIENTO ---
        plan.put("seguridadTags", construirListaSeguridad(formParams));
        plan.put("movilizacionTags", construirListaMovilizacion(formParams));
        plan.put("controlLiquidosTexto", construirTextoControlLiquidos(formParams));
        plan.put("aislamientoTexto", construirTextoAislamiento(formParams));
        plan.put("heridaTexto", construirTextoHeridaCuracion(formParams));

        // --- BLOQUE 4: CUIDADOS, SONDAS Y CURACIONES ---
        plan.put("sondasTexto", unirValores(formParams, "cuidadoSonda", ""));
        plan.put("sondaVesicalTexto", obtenerValor(formParams, "cuidadoSondaVesical", ""));
        plan.put("drenesTexto", unirValores(formParams, "cuidadosDren", ""));
        plan.put("accesosVenososTexto", unirValores(formParams, "accesosVenosos", ""));

        model.addAttribute("plan", plan);
        return "planCuidados/imprimir-plan-cuidados";
    }

    private PacienteCabeceraDTO obtenerPacienteDemo(String hc) {
        if (hc == null || hc.trim().isEmpty()) {
            return null;
        }
        String cedula = hc.trim();
        PlanCuidadosService.PacienteDatos guardados = planCuidadosService.buscarPacienteExistente(cedula);

        boolean existePaciente = "1002962934".equals(cedula)
                || (guardados != null && guardados.getNombre() != null && !guardados.getNombre().trim().isEmpty());

        if (!existePaciente) {
            return null;
        }

        PacienteCabeceraDTO dto = new PacienteCabeceraDTO();
        dto.setHistoriaClinica(cedula);
        dto.setNombreCompleto(guardados != null && guardados.getNombre() != null ? guardados.getNombre() : "Camilo Sanchez Cruz");
        dto.setNumeroIngreso(guardados != null && guardados.getIngreso() != null ? guardados.getIngreso() : "3");
        dto.setCama(guardados != null && guardados.getCama() != null ? guardados.getCama() : "20");
        dto.setProcedencia(guardados != null && guardados.getProcedencia() != null ? guardados.getProcedencia() : "Popayán");
        dto.setEdad(25);
        dto.setFechaIngreso(guardados != null && guardados.getFechaIngreso() != null ? guardados.getFechaIngreso() : "02/10/2026");
        dto.setEspecialidad(guardados != null && guardados.getEspecialidad() != null ? guardados.getEspecialidad() : "Urgencias");
        dto.setEntidad(guardados != null && guardados.getEntidad() != null ? guardados.getEntidad() : "Nueva EPS");
        dto.setTelefono(guardados != null && guardados.getTelefono() != null ? guardados.getTelefono() : "3156167813");
        dto.setBoletaEntregadaA(guardados != null ? guardados.getAcudiente() : null);
        dto.setPeso(guardados != null ? guardados.getPeso() : null);
        dto.setDiagnosticos(guardados != null ? guardados.getDiagnostico() : null);
        return dto;
    }



    // =================  Métodos auxiliares para el Bloque 1 =================

    private String unirValores(MultiValueMap<String, String> params, String key, String valorDefecto) {
        List<String> lista = obtenerLista(params, key);
        return lista.isEmpty() ? valorDefecto : String.join(" | ", lista);
    }

    private String obtenerValor(MultiValueMap<String, String> params, String key, String valorDefecto) {
        if (params == null || !params.containsKey(key)) return valorDefecto;
        String val = params.getFirst(key);
        return (val != null && !val.trim().isEmpty()) ? val.trim() : valorDefecto;
    }

    private String formatearFecha(String fechaIso) {
        if (fechaIso == null || fechaIso.isBlank()) return "";
        try {
            return LocalDate.parse(fechaIso.trim()).format(DateTimeFormatter.ofPattern("dd/MM/yyyy"));
        } catch (Exception e) {
            return fechaIso.trim();
        }
    }

    private String construirTextoRiesgosClinicos(MultiValueMap<String, String> params) {
        List<String> riesgos = obtenerLista(params, "riesgosClinicos");
        if (riesgos.isEmpty()) return "";

        String detalleAlergia = obtenerValor(params, "detalleAlergia", "");
        String fechaCaidas = formatearFecha(obtenerValor(params, "fechaRevisionCaidas", ""));

        List<String> resultado = new ArrayList<>();
        for (String r : riesgos) {
            if ("Alergia a medicamentos o alimentos".equals(r)) {
                resultado.add(!detalleAlergia.isEmpty() ? r + " (" + detalleAlergia + ")" : r);
            } else if ("Caídas".equals(r)) {
                resultado.add(!fechaCaidas.isEmpty() ? r + " - " + fechaCaidas : r);
            } else {
                resultado.add(r);
            }
        }
        return String.join(" | ", resultado);
    }

    private String construirTextoRiesgosIP(MultiValueMap<String, String> params) {
        if (params == null || !params.containsKey("tieneRiesgosIP")) return "";

        List<String> tipos = params.getOrDefault("tipoRiesgoIP", List.of());
        List<String> descripciones = params.getOrDefault("descripcionRiesgoIP", List.of());
        List<String> conductas = params.getOrDefault("conductaRiesgoIP", List.of());

        int totalFilas = Math.max(tipos.size(), Math.max(descripciones.size(), conductas.size()));
        List<String> filasFormateadas = new ArrayList<>();

        for (int i = 0; i < totalFilas; i++) {
            String tipo = (i < tipos.size() && tipos.get(i) != null) ? tipos.get(i).trim() : "";
            String desc = (i < descripciones.size() && descripciones.get(i) != null) ? descripciones.get(i).trim() : "";
            String cond = (i < conductas.size() && conductas.get(i) != null) ? conductas.get(i).trim() : "";

            if (tipo.isEmpty() && desc.isEmpty() && cond.isEmpty()) continue;

            StringBuilder sb = new StringBuilder();
            if (!tipo.isEmpty()) {
                sb.append(tipo);
                if (!desc.isEmpty() || !cond.isEmpty()) sb.append(": ");
            }
            if (!desc.isEmpty()) {
                sb.append(desc);
            }
            if (!cond.isEmpty()) {
                if (!desc.isEmpty()) sb.append(". ");
                sb.append("Conducta: ").append(cond);
            }
            filasFormateadas.add(sb.toString().trim());
        }

        return String.join(" | ", filasFormateadas);
    }

    // =================  Métodos auxiliares para el Bloque 2 =================

    private List<String> obtenerLista(MultiValueMap<String, String> params, String key) {
        if (params == null || !params.containsKey(key)) return List.of();
        return params.get(key).stream()
                .filter(v -> v != null && !v.trim().isEmpty())
                .toList();
    }

    private String construirTextoTipoDieta(MultiValueMap<String, String> params) {
        List<String> bloques = new ArrayList<>();

        if (params != null && params.containsKey("tieneNE")) {
            String nombre = obtenerValor(params, "nombreDietaNE", "");
            String vol = obtenerValor(params, "volumenNE", "");
            String goteo = obtenerValor(params, "goteoNE", "");
            String dias = obtenerValor(params, "diasNE", "");

            List<String> partes = new ArrayList<>();
            partes.add("NE");
            if (!nombre.isEmpty()) partes.add("Nombre dieta: " + nombre);
            if (!vol.isEmpty()) partes.add("Volumen: " + vol + " ML");
            if (!goteo.isEmpty()) partes.add("Goteo: " + goteo + " CC/H");
            if (!dias.isEmpty()) partes.add("N.° Días: " + dias);

            bloques.add(String.join(" | ", partes));
        }

        if (params != null && params.containsKey("tieneTPN")) {
            String nombre = obtenerValor(params, "nombreDietaTPN", "");
            String vol = obtenerValor(params, "volumenTPN", "");
            String goteo = obtenerValor(params, "goteoTPN", "");
            String dias = obtenerValor(params, "diasTPN", "");

            List<String> partes = new ArrayList<>();
            partes.add("TPN");
            if (!nombre.isEmpty()) partes.add("Nombre dieta: " + nombre);
            if (!vol.isEmpty()) partes.add("Volumen: " + vol + " ML");
            if (!goteo.isEmpty()) partes.add("Goteo: " + goteo + " CC/H");
            if (!dias.isEmpty()) partes.add("N.° Días: " + dias);

            bloques.add(String.join(" | ", partes));
        }

        return String.join(" // ", bloques);
    }

    private String construirTextoFrecuencia(MultiValueMap<String, String> params) {
        List<String> items = new ArrayList<>();

        String sv = obtenerValor(params, "frecuenciaSignos", "");
        if (!sv.isEmpty()) {
            items.add("Signos vitales cada " + sv + " h");
        }

        String tipoCurva = obtenerValor(params, "tipoCurva", "T");
        String curva = obtenerValor(params, "frecuenciaCurva", "");
        if (!curva.isEmpty()) {
            items.add("Curva de " + tipoCurva + " cada " + curva + " h");
        }

        String glasgow = obtenerValor(params, "frecuenciaGlasgow", "");
        if (!glasgow.isEmpty()) {
            items.add("Glasgow cada " + glasgow + " h");
        }

        String posicion = obtenerValor(params, "posicionPaciente", "");
        if (!posicion.isEmpty()) {
            items.add("Posición: " + posicion);
        }

        return String.join(" | ", items);
    }

    private String construirTextoOxigenoterapia(MultiValueMap<String, String> params) {
        if (params == null || !params.containsKey("tieneOxigenoterapia")) return "";
        String detalle = obtenerValor(params, "oxigenoterapia", "");
        return !detalle.isEmpty() ? detalle : "Sí";
    }

    private String construirTextoVigilancia(MultiValueMap<String, String> params) {
        String zona = obtenerValor(params, "vigilanciaClinica", "");
        if (zona.isEmpty()) {
            return "";
        }
        return "Vigilar dolor, llenado capilar, edema, sensibilidad de: " + zona;
    }

    // =================  Métodos auxiliares para el Bloque 3 =================

    private List<String> construirListaSeguridad(MultiValueMap<String, String> params) {
        List<String> resultado = new ArrayList<>();

        List<String> medidas = obtenerLista(params, "medidasSeguridad[]");
        String extremidad = obtenerValor(params, "extremidadAfectada", "");

        for (String m : medidas) {
            switch (m) {
                case "EXTREMIDAD_ELEVADA":
                    resultado.add(!extremidad.isEmpty()
                            ? "Extremidad afectada elevada (" + extremidad + ")"
                            : "Extremidad afectada elevada");
                    break;
                case "TUTOR_EXTERNO":
                    resultado.add("Tutor externo");
                    break;
                case "CON_FERULA":
                    resultado.add("Con férula");
                    break;
                case "CABESTRILLO":
                    resultado.add("Cabestrillo");
                    break;
                default:
                    resultado.add(m);
            }
        }

        List<String> sujeciones = obtenerLista(params, "medidasSujecion[]");
        for (String s : sujeciones) {
            switch (s) {
                case "MEDIDAS_SUJECION":
                    resultado.add("Medidas de sujeción");
                    break;
                case "BARANDAS_ELEVADAS":
                    resultado.add("Cama con barandas elevadas");
                    break;
                default:
                    resultado.add(s);
            }
        }

        String reposo = obtenerValor(params, "tipoReposo", "");
        if (!reposo.isEmpty()) {
            resultado.add("Reposo: " + reposo);
        }

        return resultado;
    }

    private List<String> construirListaMovilizacion(MultiValueMap<String, String> params) {
        List<String> resultado = new ArrayList<>();

        List<String> movilizar = obtenerLista(params, "movilizarEn[]");
        for (String mov : movilizar) {
            switch (mov) {
                case "C-SILLA":
                    resultado.add("Movilizar en: C-Silla");
                    break;
                case "DEAMBULAR":
                    resultado.add("Movilizar: Deambular");
                    break;
                case "CAMA":
                    resultado.add("Movilizar en: Cama");
                    break;
                default:
                    resultado.add(mov);
            }
        }

        List<String> ejercicios = obtenerLista(params, "ejercicios[]");
        for (String ej : ejercicios) {
            switch (ej) {
                case "ACTIVOS":
                    resultado.add("Ejercicios activos");
                    break;
                case "PASIVOS":
                    resultado.add("Ejercicios pasivos");
                    break;
                default:
                    resultado.add(ej);
            }
        }

        return resultado;
    }

    private String construirTextoControlLiquidos(MultiValueMap<String, String> params) {
        if (params == null || !params.containsKey("controlLaLe")) return "";

        String goteo = obtenerValor(params, "cuidadosGoteo", "");
        String reponer = obtenerValor(params, "reponerCon", "");

        List<String> partes = new ArrayList<>();
        if (!goteo.isEmpty()) partes.add("Cuidados con goteo de: " + goteo);
        if (!reponer.isEmpty()) partes.add("Reponer: " + reponer);

        return String.join(" | ", partes);
    }

    private String construirTextoAislamiento(MultiValueMap<String, String> params) {
        List<String> aislamientos = obtenerLista(params, "aislamientos[]");
        String germen = obtenerValor(params, "germenAislamiento", "");

        if (aislamientos.isEmpty() && germen.isEmpty()) return "";

        List<String> partes = new ArrayList<>();
        for (String tipo : aislamientos) {
            String sufijoCampo = quitarTildes(tipo);
            String inicio = formatearFecha(obtenerValor(params, "fechaInicio" + sufijoCampo, ""));
            String fin = formatearFecha(obtenerValor(params, "fechaFin" + sufijoCampo, ""));

            StringBuilder sb = new StringBuilder(tipo);
            if (!inicio.isEmpty() || !fin.isEmpty()) {
                sb.append(" (");
                if (!inicio.isEmpty()) sb.append("Inicio: ").append(inicio);
                if (!inicio.isEmpty() && !fin.isEmpty()) sb.append(" - ");
                if (!fin.isEmpty()) sb.append("Fin: ").append(fin);
                sb.append(")");
            }
            partes.add(sb.toString());
        }

        if (!germen.isEmpty()) {
            partes.add("Germen: " + germen);
        }

        return String.join(" | ", partes);
    }

    private String construirTextoHeridaCuracion(MultiValueMap<String, String> params) {
        List<String> partes = new ArrayList<>();

        String herida = obtenerValor(params, "ubicacionHerida", "");
        if (!herida.isEmpty()) {
            partes.add("Herida en: " + herida);
        }

        if (params != null && params.containsKey("requiereCuracion")) {
            List<String> curaciones = new ArrayList<>();

            if (params.containsKey("curacionEnfermeria")) {
                String detalleEnf = obtenerValor(params, "detalleCuracionEnfermeria", "");
                curaciones.add(!detalleEnf.isEmpty()
                        ? "Enfermería (" + detalleEnf + ")"
                        : "Enfermería");
            }

            if (params.containsKey("curacionComite")) {
                String fechaComite = formatearFecha(obtenerValor(params, "fechaCuracionComite", ""));
                curaciones.add(!fechaComite.isEmpty()
                        ? "Comité (" + fechaComite + ")"
                        : "Comité");
            }

            if (!curaciones.isEmpty()) {
                partes.add("Curación: " + String.join(", ", curaciones));
            } else {
                partes.add("Requiere curación");
            }
        }

        return String.join(" | ", partes);
    }

    private String quitarTildes(String texto) {
        if (texto == null) return "";
        return texto.replace("é", "e").replace("É", "E")
                .replace("á", "a").replace("Á", "A")
                .replace("í", "i").replace("Í", "I")
                .replace("ó", "o").replace("Ó", "O")
                .replace("ú", "u").replace("Ú", "U");
    }
}