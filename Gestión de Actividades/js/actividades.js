// actividades.js
// Lógica propia de la página "Gestión de Actividades": catálogo de
// actividades, formulario de creación (Bienestar), formulario de
// propuestas (Egresado - RD-02) y revisión de propuestas (Bienestar - RD-03).

var sesion = protegerPagina("../Inicio de Sesión/pddw-2-inicio-sesion.html");

document.getElementById("header-nombre").textContent = sesion.nombreCompleto;
var etiquetasRol = { registro: "Registro", bienestar: "Bienestar Estudiantil", egresado: "Egresado" };
document.getElementById("header-rol").textContent = etiquetasRol[sesion.rol];
var iniciales = sesion.nombreCompleto.split(" ").map(function (p) { return p.charAt(0); }).slice(0, 2).join("").toUpperCase();
document.getElementById("header-avatar").textContent = iniciales;

var URL_SALIR = "../Pública informativa/Frontend/index.html";

var btnCerrarSesion = document.getElementById("btn-cerrar-sesion");
var contenedorCatalogo = document.getElementById("catalogo-actividades");
var formActividad = document.getElementById("form-actividad");
var formPropuesta = document.getElementById("form-propuesta");
var tablaPropuestas = document.getElementById("tabla-propuestas");

// ---------- Cerrar sesión ----------
btnCerrarSesion.addEventListener("click", function () {
  cerrarSesion();
  window.location.href = URL_SALIR;
});

// ---------- Catálogo de actividades ----------
function renderizarCatalogo() {
  var actividades = obtenerDatos("actividades");
  contenedorCatalogo.innerHTML = "";

  for (var i = 0; i < actividades.length; i++) {
    var actividad = actividades[i];

    var tarjeta = document.createElement("article");
    tarjeta.className = "simple-card";
    tarjeta.innerHTML =
      '<span class="simple-card-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg></span>' +
      '<span class="status-badge status-badge--activa">' + actividad.modalidad + "</span>" +
      "<h3>" + actividad.titulo + "</h3>" +
      "<p>" + actividad.descripcion + "</p>" +
      "<p><strong>Fecha:</strong> " + actividad.fecha + " · <strong>Duración:</strong> " + actividad.duracionEstimada + "</p>" +
      "<p><strong>Público objetivo:</strong> " + actividad.publicoObjetivo + "</p>";

    contenedorCatalogo.appendChild(tarjeta);
  }
}

// ---------- Crear actividad (Bienestar) ----------
limpiarErrorAlEscribir(formActividad);

formActividad.addEventListener("submit", function (evento) {
  evento.preventDefault();
  limpiarErroresFormulario(formActividad);

  var campoTitulo = document.getElementById("titulo-actividad");
  var campoDescripcion = document.getElementById("desc-actividad");
  var campoFecha = document.getElementById("fecha-actividad");
  var campoModalidad = document.getElementById("modalidad-actividad");
  var campoPublico = document.getElementById("publico-actividad");
  var campoDuracion = document.getElementById("duracion-actividad");
  var formularioValido = true;

  if (esVacio(campoTitulo.value)) {
    mostrarError(campoTitulo, "Ingresá el título de la actividad.");
    formularioValido = false;
  }

  if (esVacio(campoDescripcion.value)) {
    mostrarError(campoDescripcion, "Ingresá una descripción.");
    formularioValido = false;
  }

  if (esVacio(campoFecha.value)) {
    mostrarError(campoFecha, "Seleccioná una fecha.");
    formularioValido = false;
  }

  if (esVacio(campoModalidad.value)) {
    mostrarError(campoModalidad, "Seleccioná una modalidad.");
    formularioValido = false;
  }

  if (esVacio(campoPublico.value)) {
    mostrarError(campoPublico, "Ingresá el público objetivo.");
    formularioValido = false;
  }

  if (esVacio(campoDuracion.value)) {
    mostrarError(campoDuracion, "Ingresá la duración estimada.");
    formularioValido = false;
  }

  if (!formularioValido) {
    return;
  }

  var actividades = obtenerDatos("actividades");
  actividades.push({
    id: generarId("act"),
    titulo: campoTitulo.value.trim(),
    descripcion: campoDescripcion.value.trim(),
    fecha: campoFecha.value,
    modalidad: campoModalidad.value,
    publicoObjetivo: campoPublico.value.trim(),
    duracionEstimada: campoDuracion.value.trim()
  });
  guardarDatos("actividades", actividades);

  renderizarCatalogo();
  formActividad.reset();
  mostrarMensaje("actividad-feedback", "Actividad publicada correctamente.", "success");
});

// ---------- Proponer actividad (Egresado - RD-02) ----------
limpiarErrorAlEscribir(formPropuesta);

formPropuesta.addEventListener("submit", function (evento) {
  evento.preventDefault();
  limpiarErroresFormulario(formPropuesta);

  var campoTitulo = document.getElementById("titulo-propuesta");
  var campoDescripcion = document.getElementById("desc-propuesta");
  var campoPublico = document.getElementById("publico-propuesta");
  var campoModalidad = document.getElementById("modalidad-propuesta");
  var campoDuracion = document.getElementById("duracion-propuesta");
  var formularioValido = true;

  if (esVacio(campoTitulo.value)) {
    mostrarError(campoTitulo, "Ingresá el título de la propuesta.");
    formularioValido = false;
  }

  if (esVacio(campoDescripcion.value)) {
    mostrarError(campoDescripcion, "Ingresá una descripción.");
    formularioValido = false;
  }

  if (esVacio(campoPublico.value)) {
    mostrarError(campoPublico, "Ingresá el público objetivo.");
    formularioValido = false;
  }

  if (esVacio(campoModalidad.value)) {
    mostrarError(campoModalidad, "Seleccioná una modalidad.");
    formularioValido = false;
  }

  if (esVacio(campoDuracion.value)) {
    mostrarError(campoDuracion, "Ingresá la duración estimada.");
    formularioValido = false;
  }

  if (!formularioValido) {
    return;
  }

  var propuestas = obtenerDatos("propuestasActividades");
  propuestas.push({
    id: generarId("prop"),
    titulo: campoTitulo.value.trim(),
    descripcion: campoDescripcion.value.trim(),
    publicoObjetivo: campoPublico.value.trim(),
    modalidad: campoModalidad.value,
    duracionEstimada: campoDuracion.value.trim(),
    egresadoId: sesion.egresadoId,
    estado: "Pendiente",
    observaciones: ""
  });
  guardarDatos("propuestasActividades", propuestas);

  formPropuesta.reset();
  mostrarMensaje("propuesta-feedback", "Propuesta enviada correctamente.", "success");

  // Por si la tabla de Bienestar está visible en esta misma sesión.
  renderizarPropuestas();
});

// ---------- Propuestas recibidas (Bienestar - RD-03) ----------
function claseBadgeEstado(estado) {
  if (estado === "En revisión") {
    return "status-badge--revision";
  }
  if (estado === "Aprobada") {
    return "status-badge--aprobada";
  }
  if (estado === "Rechazada") {
    return "status-badge--rechazada";
  }
  return "status-badge--pendiente";
}

function renderizarPropuestas() {
  var propuestas = obtenerDatos("propuestasActividades");
  tablaPropuestas.innerHTML = "";

  for (var i = 0; i < propuestas.length; i++) {
    var propuesta = propuestas[i];

    // Aprobar/Rechazar solo tienen sentido si la propuesta sigue abierta.
    var sigueAbierta = propuesta.estado === "Pendiente" || propuesta.estado === "En revisión";
    var atributoOculto = sigueAbierta ? "" : "hidden";

    var fila = document.createElement("tr");
    fila.innerHTML =
      "<td>" + propuesta.titulo + "</td>" +
      "<td>" + propuesta.descripcion + "</td>" +
      "<td>" + propuesta.publicoObjetivo + "</td>" +
      "<td>" + propuesta.modalidad + "</td>" +
      '<td><span class="status-badge ' + claseBadgeEstado(propuesta.estado) + '">' + propuesta.estado + "</span></td>" +
      '<td class="table-actions" data-role="bienestar">' +
      '<button type="button" class="action-edit" data-id="' + propuesta.id + '" ' + atributoOculto + '>Aprobar</button>' +
      '<button type="button" class="action-delete" data-id="' + propuesta.id + '" ' + atributoOculto + '>Rechazar</button>' +
      "</td>";

    tablaPropuestas.appendChild(fila);
  }

  // Las celdas de acciones se crearon recién, hay que aplicarles otra
  // vez la visibilidad según el rol activo.
  mostrarSegunRol(sesion.rol);
}

function aprobarPropuesta(id) {
  var propuestas = obtenerDatos("propuestasActividades");

  for (var i = 0; i < propuestas.length; i++) {
    if (propuestas[i].id === id) {
      propuestas[i].estado = "Aprobada";
    }
  }

  guardarDatos("propuestasActividades", propuestas);
  renderizarPropuestas();
}

function rechazarPropuesta(id) {
  var motivo = prompt("Motivo del rechazo (opcional):");
  var propuestas = obtenerDatos("propuestasActividades");

  for (var i = 0; i < propuestas.length; i++) {
    if (propuestas[i].id === id) {
      propuestas[i].estado = "Rechazada";
      propuestas[i].observaciones = motivo === null ? "" : motivo;
    }
  }

  guardarDatos("propuestasActividades", propuestas);
  renderizarPropuestas();
}

tablaPropuestas.addEventListener("click", function (evento) {
  var boton = evento.target;
  var id = boton.getAttribute("data-id");

  if (boton.classList.contains("action-edit")) {
    aprobarPropuesta(id);
  }

  if (boton.classList.contains("action-delete")) {
    rechazarPropuesta(id);
  }
});

// ---------- Carga inicial ----------
renderizarCatalogo();
renderizarPropuestas();
