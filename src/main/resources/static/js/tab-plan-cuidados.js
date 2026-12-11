function cambiarPestana(botonActivo, idVista) {
    // 1. Obtener todos los botones de la barra y resetear sus colores
    const contenedorBotones = botonActivo.parentElement;
    const botones = Array.from(contenedorBotones.querySelectorAll('button'));

    botones.forEach((btn) => {
        btn.classList.remove('bg-[#2B4C8C]', 'text-white');
        btn.classList.add('bg-transparent', 'text-slate-700', 'hover:bg-slate-200/60');
    });

    // 2. Marcar en azul el botón seleccionado
    botonActivo.classList.remove('bg-transparent', 'text-slate-700', 'hover:bg-slate-200/60');
    botonActivo.classList.add('bg-[#2B4C8C]', 'text-white');

    // 3. Ocultar todas las vistas
    const vistas = Array.from(document.querySelectorAll('.vista-pestana'));
    vistas.forEach((vista) => {
        vista.classList.add('hidden');
    });

    // 4. Mostrar la vista por ID o, si no coincide el nombre, por la misma posición del botón
    const indiceBoton = botones.indexOf(botonActivo);
    const vistaSeleccionada = document.getElementById(idVista) || vistas[indiceBoton];

    if (vistaSeleccionada) {
        vistaSeleccionada.classList.remove('hidden');
        vistaSeleccionada.style.display = '';
    }
}