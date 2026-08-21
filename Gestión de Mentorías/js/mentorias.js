let sesion = protegerPagina("../Inicio de Sesión/pddw-2-inicio-sesion.html");

document.getElementById("header-nombre").textContent = sesion.nombreCompleto;
let etiquetasRol = { registro: "Registro", bienestar: "Bienestar Estudiantil", egresado: "Egresado" };
document.getElementById("header-rol").textContent = etiquetasRol[sesion.rol];
let iniciales = sesion.nombreCompleto.split(" ").map(function (p) { return p.charAt(0); }).slice(0, 2).join("").toUpperCase();
document.getElementById("header-avatar").textContent = iniciales;

let URL_SALIR = "../Pública informativa/index.html";

let btnCerrarSesion = document.getElementById("btn-cerrar-sesion");

let gridMentores = document.getElementById("grid-mentores-disponibles");

let formSolicitar = document.getElementById("form-solicitar-mentoria");
let selectOportunidad = document.getElementById("oportunidad-mentoria");
let campoObjetivo = document.getElementById("objetivo-mentoria");
let campoComentarios = document.getElementById("comentarios-mentoria");

let formAsignar = document.getElementById("form-asignar-mentoria");
let selectMentorAsignar = document.getElementById("mentor-asignar");
let selectEgresadoAsignar = document.getElementById("egresado-solicitante");
let campoFechaInicio = document.getElementById("fecha-inicio-mentoria");
let campoFechaFin = document.getElementById("fecha-fin-mentoria");
let selectEstadoAsignar = document.getElementById("estado-mentoria");
let btnGuardarAsignacion = document.getElementById("btn-guardar-asignacion");

let cuerpoTabla = document.getElementById("tabla-mentorias");

let idEnEdicion = null;

if (btnCerrarSesion) {
  btnCerrarSesion.addEventListener("click", function () {
    cerrarSesion();
    window.location.href = URL_SALIR;
  });
}

function renderizarMentores() {
  let mentores = obtenerDatos("mentores");
  gridMentores.innerHTML = "";

  for (let i = 0; i < mentores.length; i++) {
    let mentor = mentores[i];
    let egresado = buscarPorId("egresados", mentor.egresadoId);
    let nombreMentor = egresado === null ? "Mentor sin datos" : egresado.nombreCompleto;

    let tarjeta = document.createElement("article");
    tarjeta.className = "simple-card";
    tarjeta.innerHTML =
      '<span class="simple-card-icon" aria-hidden="true"><span class="material-symbols-outlined" aria-hidden="true">person</span></span>' +
      "<h3>" + nombreMentor + "</h3>" +
      "<p><strong>Área:</strong> " + mentor.areaExperiencia + "</p>" +
      "<p><strong>Especialidades:</strong> " + mentor.especialidades + "</p>" +
      "<p><strong>Experiencia:</strong> " + mentor.aniosExperiencia + " años</p>" +
      "<p><strong>Disponibilidad:</strong> " + mentor.disponibilidad + "</p>";

    gridMentores.appendChild(tarjeta);
  }
}

function cargarOpcionesMentores() {
  let mentores = obtenerDatos("mentores");

  selectOportunidad.innerHTML = '<option value="">Seleccione un mentor / área</option>';
  selectMentorAsignar.innerHTML = '<option value="">Seleccione un mentor</option>';

  for (let i = 0; i < mentores.length; i++) {
    let mentor = mentores[i];
    let egresado = buscarPorId("egresados", mentor.egresadoId);
    let nombreMentor = egresado === null ? "Mentor sin datos" : egresado.nombreCompleto;
    let etiqueta = nombreMentor + " — " + mentor.areaExperiencia;

    let opcionSolicitar = document.createElement("option");
    opcionSolicitar.value = mentor.id;
    opcionSolicitar.textContent = etiqueta;
    selectOportunidad.appendChild(opcionSolicitar);

    let opcionAsignar = document.createElement("option");
    opcionAsignar.value = mentor.id;
    opcionAsignar.textContent = etiqueta;
    selectMentorAsignar.appendChild(opcionAsignar);
  }
}

function cargarOpcionesEgresados() {
  let egresados = obtenerDatos("egresados");

  selectEgresadoAsignar.innerHTML = '<option value="">Seleccione un egresado</option>';

  for (let i = 0; i < egresados.length; i++) {
    let opcion = document.createElement("option");
    opcion.value = egresados[i].id;
    opcion.textContent = egresados[i].nombreCompleto;
    selectEgresadoAsignar.appendChild(opcion);
  }
}

function obtenerNombreMentor(mentorId) {
  let mentor = buscarPorId("mentores", mentorId);
  if (mentor === null) {
    return "Sin datos";
  }

  let egresado = buscarPorId("egresados", mentor.egresadoId);
  return egresado === null ? "Sin datos" : egresado.nombreCompleto;
}

function obtenerEtiquetaEstado(estado) {
  let clase = "status-badge--pendiente";

  if (estado === "Activa") {
    clase = "status-badge--activa";
  }
  if (estado === "Finalizada") {
    clase = "status-badge--finalizada";
  }
  if (estado === "Cancelada") {
    clase = "status-badge--cancelada";
  }

  return '<span class="status-badge ' + clase + '">' + estado + "</span>";
}

function renderizarTablaMentorias() {
  let mentorias = obtenerDatos("mentorias");
  cuerpoTabla.innerHTML = "";

  for (let i = 0; i < mentorias.length; i++) {
    let mentoria = mentorias[i];
    let nombreMentor = obtenerNombreMentor(mentoria.mentorId);
    let egresado = buscarPorId("egresados", mentoria.egresadoId);
    let nombreEgresado = egresado === null ? "Sin datos" : egresado.nombreCompleto;

    let fila = document.createElement("tr");
    fila.innerHTML =
      "<td>" + nombreMentor + "</td>" +
      "<td>" + nombreEgresado + "</td>" +
      "<td>" + mentoria.tema + "</td>" +
      "<td>" + mentoria.modalidad + "</td>" +
      "<td>" + mentoria.fechaInicio + "</td>" +
      "<td>" + mentoria.fechaFin + "</td>" +
      "<td>" + obtenerEtiquetaEstado(mentoria.estado) + "</td>" +
      '<td class="table-actions" data-role="bienestar">' +
      '<button class="action-edit" type="button" data-id="' + mentoria.id + '">Editar</button>' +
      '<button class="action-delete" type="button" data-id="' + mentoria.id + '">Eliminar</button>' +
      "</td>";

    cuerpoTabla.appendChild(fila);
  }

  mostrarSegunRol(sesion.rol);
}

if (formSolicitar) {
  limpiarErrorAlEscribir(formSolicitar);

  formSolicitar.addEventListener("submit", function (evento) {
    evento.preventDefault();
    limpiarErroresFormulario(formSolicitar);

    let formularioValido = true;

    if (esVacio(selectOportunidad.value)) {
      mostrarError(selectOportunidad, "Seleccioná un mentor.");
      formularioValido = false;
    }

    if (esVacio(campoObjetivo.value)) {
      mostrarError(campoObjetivo, "Ingresá el objetivo de la mentoría.");
      formularioValido = false;
    }

    if (!formularioValido) {
      return;
    }

    let mentorias = obtenerDatos("mentorias");
    mentorias.push({
      id: generarId("men"),
      mentorId: selectOportunidad.value,
      egresadoId: sesion.egresadoId,
      tema: campoObjetivo.value.trim(),
      modalidad: "",
      fechaInicio: "",
      fechaFin: "",
      estado: "Pendiente",
      observaciones: campoComentarios.value.trim()
    });
    guardarDatos("mentorias", mentorias);

    renderizarTablaMentorias();
    formSolicitar.reset();
    mostrarMensaje("solicitud-feedback", "Solicitud de mentoría enviada correctamente.", "success");
  });
}

if (formAsignar) {
  limpiarErrorAlEscribir(formAsignar);

  formAsignar.addEventListener("submit", function (evento) {
    evento.preventDefault();
    limpiarErroresFormulario(formAsignar);

    let formularioValido = true;

    if (esVacio(selectMentorAsignar.value)) {
      mostrarError(selectMentorAsignar, "Seleccioná un mentor.");
      formularioValido = false;
    }

    if (esVacio(selectEgresadoAsignar.value)) {
      mostrarError(selectEgresadoAsignar, "Seleccioná un egresado.");
      formularioValido = false;
    }

    if (esVacio(campoFechaInicio.value)) {
      mostrarError(campoFechaInicio, "Ingresá la fecha de inicio.");
      formularioValido = false;
    }

    if (!formularioValido) {
      return;
    }

    let mentorias = obtenerDatos("mentorias");

    if (idEnEdicion === null) {
      
      mentorias.push({
        id: generarId("men"),
        mentorId: selectMentorAsignar.value,
        egresadoId: selectEgresadoAsignar.value,
        tema: "Asignada por Bienestar Estudiantil",
        modalidad: "Presencial",
        fechaInicio: campoFechaInicio.value,
        fechaFin: campoFechaFin.value,
        estado: "Activa",
        observaciones: ""
      });
      guardarDatos("mentorias", mentorias);
      mostrarMensaje("asignacion-feedback", "Mentoría asignada correctamente.", "success");
    } else {
      
      for (let i = 0; i < mentorias.length; i++) {
        if (mentorias[i].id === idEnEdicion) {
          mentorias[i].mentorId = selectMentorAsignar.value;
          mentorias[i].egresadoId = selectEgresadoAsignar.value;
          mentorias[i].fechaInicio = campoFechaInicio.value;
          mentorias[i].fechaFin = campoFechaFin.value;
          mentorias[i].estado = selectEstadoAsignar.value;
        }
      }
      guardarDatos("mentorias", mentorias);
      mostrarMensaje("asignacion-feedback", "Mentoría actualizada correctamente.", "success");
      volverAModoAgregar();
    }

    renderizarTablaMentorias();
    formAsignar.reset();
  });

  formAsignar.addEventListener("reset", function () {
    volverAModoAgregar();
    limpiarErroresFormulario(formAsignar);
  });
}

function volverAModoAgregar() {
  idEnEdicion = null;
  if (btnGuardarAsignacion) {
    btnGuardarAsignacion.textContent = "Asignar mentoría";
  }
}

if (cuerpoTabla) {
  cuerpoTabla.addEventListener("click", function (evento) {
    let boton = evento.target;

    if (boton.classList.contains("action-edit")) {
      let id = boton.getAttribute("data-id");
      let mentoria = buscarPorId("mentorias", id);

      if (mentoria === null) {
        return;
      }

      idEnEdicion = mentoria.id;
      selectMentorAsignar.value = mentoria.mentorId;
      selectEgresadoAsignar.value = mentoria.egresadoId;
      campoFechaInicio.value = mentoria.fechaInicio;
      campoFechaFin.value = mentoria.fechaFin;
      selectEstadoAsignar.value = mentoria.estado;

      if (btnGuardarAsignacion) {
        btnGuardarAsignacion.textContent = "Guardar cambios";
      }
      limpiarErroresFormulario(formAsignar);
    }

    if (boton.classList.contains("action-delete")) {
      let idEliminar = boton.getAttribute("data-id");
      let confirmacion = confirm("¿Seguro que querés eliminar esta mentoría?");

      if (confirmacion) {
        eliminarPorId("mentorias", idEliminar);
        renderizarTablaMentorias();

        if (idEnEdicion === idEliminar) {
          volverAModoAgregar();
        }
      }
    }
  });
}

renderizarMentores();
cargarOpcionesMentores();
cargarOpcionesEgresados();
renderizarTablaMentorias();
