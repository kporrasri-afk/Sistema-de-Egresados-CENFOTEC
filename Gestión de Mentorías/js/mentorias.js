// mentorias.js
// Lógica de la página "Gestión de Mentorías" (RF-18 a RF-22): muestra los
// mentores disponibles, permite que un egresado solicite una mentoría y
// que Bienestar Estudiantil las asigne y les dé seguimiento.

var sesion = protegerPagina("../Inicio de Sesión/pddw-2-inicio-sesion.html");

document.getElementById("header-nombre").textContent = sesion.nombreCompleto;
var etiquetasRol = { registro: "Registro", bienestar: "Bienestar Estudiantil", egresado: "Egresado" };
document.getElementById("header-rol").textContent = etiquetasRol[sesion.rol];
var iniciales = sesion.nombreCompleto.split(" ").map(function (p) { return p.charAt(0); }).slice(0, 2).join("").toUpperCase();
document.getElementById("header-avatar").textContent = iniciales;

var URL_SALIR = "../Pública informativa/Frontend/index.html";

var btnCerrarSesion = document.getElementById("btn-cerrar-sesion");

var gridMentores = document.getElementById("grid-mentores-disponibles");

var formSolicitar = document.getElementById("form-solicitar-mentoria");
var selectOportunidad = document.getElementById("oportunidad-mentoria");
var campoObjetivo = document.getElementById("objetivo-mentoria");
var campoComentarios = document.getElementById("comentarios-mentoria");

var formAsignar = document.getElementById("form-asignar-mentoria");
var selectMentorAsignar = document.getElementById("mentor-asignar");
var selectEgresadoAsignar = document.getElementById("egresado-solicitante");
var campoFechaInicio = document.getElementById("fecha-inicio-mentoria");
var campoFechaFin = document.getElementById("fecha-fin-mentoria");
var selectEstadoAsignar = document.getElementById("estado-mentoria");
var btnGuardarAsignacion = document.getElementById("btn-guardar-asignacion");

var cuerpoTabla = document.getElementById("tabla-mentorias");

// Guarda el id de la mentoría que se está editando desde la tabla.
// Si es null, el formulario de "Asignar mentorías" está en modo "nueva".
var idEnEdicion = null;

// ---------- Cerrar sesión ----------
if (btnCerrarSesion) {
  btnCerrarSesion.addEventListener("click", function () {
    cerrarSesion();
    window.location.href = URL_SALIR;
  });
}

// ---------- Mentores disponibles ----------
function renderizarMentores() {
  var mentores = obtenerDatos("mentores");
  gridMentores.innerHTML = "";

  for (var i = 0; i < mentores.length; i++) {
    var mentor = mentores[i];
    var egresado = buscarPorId("egresados", mentor.egresadoId);
    var nombreMentor = egresado === null ? "Mentor sin datos" : egresado.nombreCompleto;

    var tarjeta = document.createElement("article");
    tarjeta.className = "simple-card";
    tarjeta.innerHTML =
      '<span class="simple-card-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4.4 3.6-8 8-8s8 3.6 8 8"/></svg></span>' +
      "<h3>" + nombreMentor + "</h3>" +
      "<p><strong>Área:</strong> " + mentor.areaExperiencia + "</p>" +
      "<p><strong>Especialidades:</strong> " + mentor.especialidades + "</p>" +
      "<p><strong>Experiencia:</strong> " + mentor.aniosExperiencia + " años</p>" +
      "<p><strong>Disponibilidad:</strong> " + mentor.disponibilidad + "</p>";

    gridMentores.appendChild(tarjeta);
  }
}

// ---------- Poblar los selects de mentores (solicitud y asignación) ----------
function cargarOpcionesMentores() {
  var mentores = obtenerDatos("mentores");

  selectOportunidad.innerHTML = '<option value="">Seleccione un mentor / área</option>';
  selectMentorAsignar.innerHTML = '<option value="">Seleccione un mentor</option>';

  for (var i = 0; i < mentores.length; i++) {
    var mentor = mentores[i];
    var egresado = buscarPorId("egresados", mentor.egresadoId);
    var nombreMentor = egresado === null ? "Mentor sin datos" : egresado.nombreCompleto;
    var etiqueta = nombreMentor + " — " + mentor.areaExperiencia;

    var opcionSolicitar = document.createElement("option");
    opcionSolicitar.value = mentor.id;
    opcionSolicitar.textContent = etiqueta;
    selectOportunidad.appendChild(opcionSolicitar);

    var opcionAsignar = document.createElement("option");
    opcionAsignar.value = mentor.id;
    opcionAsignar.textContent = etiqueta;
    selectMentorAsignar.appendChild(opcionAsignar);
  }
}

// ---------- Poblar el select de egresados (asignación) ----------
function cargarOpcionesEgresados() {
  var egresados = obtenerDatos("egresados");

  selectEgresadoAsignar.innerHTML = '<option value="">Seleccione un egresado</option>';

  for (var i = 0; i < egresados.length; i++) {
    var opcion = document.createElement("option");
    opcion.value = egresados[i].id;
    opcion.textContent = egresados[i].nombreCompleto;
    selectEgresadoAsignar.appendChild(opcion);
  }
}

// Devuelve el nombre real del mentor (a partir del egresado asociado)
function obtenerNombreMentor(mentorId) {
  var mentor = buscarPorId("mentores", mentorId);
  if (mentor === null) {
    return "Sin datos";
  }

  var egresado = buscarPorId("egresados", mentor.egresadoId);
  return egresado === null ? "Sin datos" : egresado.nombreCompleto;
}

// Arma el "chip" de estado según su valor
function obtenerEtiquetaEstado(estado) {
  var clase = "status-badge--pendiente";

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

// ---------- Tabla de mentorías registradas (RF-21, RF-22) ----------
function renderizarTablaMentorias() {
  var mentorias = obtenerDatos("mentorias");
  cuerpoTabla.innerHTML = "";

  for (var i = 0; i < mentorias.length; i++) {
    var mentoria = mentorias[i];
    var nombreMentor = obtenerNombreMentor(mentoria.mentorId);
    var egresado = buscarPorId("egresados", mentoria.egresadoId);
    var nombreEgresado = egresado === null ? "Sin datos" : egresado.nombreCompleto;

    var fila = document.createElement("tr");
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

  // Las celdas de acciones se crearon recién, hay que aplicarles otra
  // vez la visibilidad según el rol activo.
  mostrarSegunRol(sesion.rol);
}

// ---------- Solicitar mentoría (Egresado, RF-19) ----------
if (formSolicitar) {
  limpiarErrorAlEscribir(formSolicitar);

  formSolicitar.addEventListener("submit", function (evento) {
    evento.preventDefault();
    limpiarErroresFormulario(formSolicitar);

    var formularioValido = true;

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

    var mentorias = obtenerDatos("mentorias");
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

// ---------- Asignar mentorías (Bienestar Estudiantil, RF-20 a RF-22) ----------
if (formAsignar) {
  limpiarErrorAlEscribir(formAsignar);

  formAsignar.addEventListener("submit", function (evento) {
    evento.preventDefault();
    limpiarErroresFormulario(formAsignar);

    var formularioValido = true;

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

    var mentorias = obtenerDatos("mentorias");

    if (idEnEdicion === null) {
      // Modo agregar: se asigna una mentoría nueva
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
      // Modo edición: se actualiza la mentoría existente
      for (var i = 0; i < mentorias.length; i++) {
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

// Vuelve el formulario de asignación al modo "nueva mentoría"
function volverAModoAgregar() {
  idEnEdicion = null;
  if (btnGuardarAsignacion) {
    btnGuardarAsignacion.textContent = "Asignar mentoría";
  }
}

// ---------- Editar / eliminar mentorías desde la tabla ----------
if (cuerpoTabla) {
  cuerpoTabla.addEventListener("click", function (evento) {
    var boton = evento.target;

    if (boton.classList.contains("action-edit")) {
      var id = boton.getAttribute("data-id");
      var mentoria = buscarPorId("mentorias", id);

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
      var idEliminar = boton.getAttribute("data-id");
      var confirmacion = confirm("¿Seguro que querés eliminar esta mentoría?");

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

// ---------- Carga inicial ----------
renderizarMentores();
cargarOpcionesMentores();
cargarOpcionesEgresados();
renderizarTablaMentorias();
