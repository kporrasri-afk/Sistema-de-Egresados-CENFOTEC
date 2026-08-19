// inicio.js
// Logica propia de la Pagina de inicio (el hub): protege la pagina,
// saluda al usuario logueado, llena el chip de usuario del header,
// muestra solo los modulos de su rol y llena las tarjetas de resumen
// y las listas del panel de egresado con datos reales de Local Storage.

var URL_LOGIN = "../../Inicio de Sesión/pddw-2-inicio-sesion.html";
var URL_LANDING = "../../Pública informativa/Frontend/index.html";
var URL_ACTIVIDADES = "../../Gestión de Actividades/pddw-8-gestion-actividades.html";
var URL_OPORTUNIDADES = "../../Gestión de Oportunidades Laborales/pddw-11-oportunidades-laborales.html";
var URL_COMUNIDADES = "../../Gestión Comunidades/pddw-9-gestion-comunidades.html";

var MESES_CORTOS = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO", "SEP", "OCT", "NOV", "DIC"];

var sesion = protegerPagina(URL_LOGIN);

if (sesion !== null) {
  // Saludo con el primer nombre de la persona logueada
  var primerNombre = sesion.nombreCompleto.split(" ")[0];
  document.getElementById("saludo-nombre").textContent = primerNombre + ".";

  // ---------- Chip de usuario del header ----------
  document.getElementById("header-nombre").textContent = sesion.nombreCompleto;
  var etiquetasRol = { registro: "Registro", bienestar: "Bienestar Estudiantil", egresado: "Egresado" };
  document.getElementById("header-rol").textContent = etiquetasRol[sesion.rol];
  var iniciales = sesion.nombreCompleto
    .split(" ")
    .map(function (p) { return p.charAt(0); })
    .slice(0, 2)
    .join("")
    .toUpperCase();
  document.getElementById("header-avatar").textContent = iniciales;

  // ---------- Tarjetas de resumen con datos reales ----------
  var titulos = obtenerDatos("titulos");
  var mentorias = obtenerDatos("mentorias");

  if (sesion.rol === "egresado") {
    titulos = titulos.filter(function (t) { return t.egresadoId === sesion.egresadoId; });
    mentorias = mentorias.filter(function (m) { return m.egresadoId === sesion.egresadoId; });
  }

  var actividades = obtenerDatos("actividades");
  var comunidades = obtenerDatos("comunidades");
  var oportunidades = obtenerDatos("oportunidades");
  var comunicados = obtenerDatos("comunicados");

  document.getElementById("stat-titulos").textContent = titulos.length + " títulos";
  document.getElementById("stat-actividades").textContent = actividades.length + " actividades";
  document.getElementById("stat-comunidades").textContent = comunidades.length + " comunidades";
  document.getElementById("stat-mentorias").textContent = mentorias.length + " mentorías";
  document.getElementById("stat-oportunidades").textContent = oportunidades.length + " oportunidades";
  document.getElementById("stat-comunicados").textContent = comunicados.length + " comunicados";

  // ---------- Panel de egresado: próximas actividades, oportunidades y comunidades ----------
  renderizarProximasActividades();
  renderizarOportunidadesDestacadas();
  renderizarComunidadesEgresado();
}

// Convierte "2026-05-17" en { dia: "17", mes: "MAY" } para el chip de fecha.
function formatearFechaCorta(fechaISO) {
  var partes = fechaISO.split("-");
  var mesIndice = parseInt(partes[1], 10) - 1;
  return { dia: partes[2], mes: MESES_CORTOS[mesIndice] };
}

// Muestra las 3 actividades más próximas (por fecha) en el panel de egresado.
function renderizarProximasActividades() {
  var contenedor = document.getElementById("lista-proximas-actividades");
  if (contenedor === null) {
    return;
  }

  var actividades = obtenerDatos("actividades").slice().sort(function (a, b) {
    if (a.fecha < b.fecha) { return -1; }
    if (a.fecha > b.fecha) { return 1; }
    return 0;
  });
  var proximas = actividades.slice(0, 3);

  if (proximas.length === 0) {
    contenedor.innerHTML =
      '<div class="empty-hint">' +
      "<p>Todavía no hay actividades próximas.</p>" +
      '<a href="' + URL_ACTIVIDADES + '" class="btn btn-secondary">Explorar actividades</a>' +
      "</div>";
    return;
  }

  var html = "";
  for (var i = 0; i < proximas.length; i++) {
    var actividad = proximas[i];
    var fecha = formatearFechaCorta(actividad.fecha);
    html +=
      '<div class="dashboard-list-item">' +
      '<div class="date-chip"><span class="day">' + fecha.dia + '</span><span class="month">' + fecha.mes + "</span></div>" +
      "<div><h4>" + actividad.titulo + "</h4><p>" + actividad.modalidad + "</p></div>" +
      "</div>";
  }
  contenedor.innerHTML = html;
}

// Muestra hasta 3 oportunidades laborales publicadas en el panel de egresado.
function renderizarOportunidadesDestacadas() {
  var contenedor = document.getElementById("lista-oportunidades-destacadas");
  if (contenedor === null) {
    return;
  }

  var oportunidades = obtenerDatos("oportunidades").filter(function (o) {
    return o.estado === "Publicada";
  }).slice(0, 3);

  if (oportunidades.length === 0) {
    contenedor.innerHTML =
      '<div class="empty-hint">' +
      "<p>Todavía no hay oportunidades publicadas.</p>" +
      '<a href="' + URL_OPORTUNIDADES + '" class="btn btn-secondary">Explorar oportunidades</a>' +
      "</div>";
    return;
  }

  var html = "";
  for (var i = 0; i < oportunidades.length; i++) {
    var oportunidad = oportunidades[i];
    html +=
      '<div class="dashboard-list-item">' +
      '<span class="list-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 12h18"/></svg></span>' +
      "<div><h4>" + oportunidad.puesto + "</h4><p>" + oportunidad.empresa + " · " + oportunidad.modalidad + "</p></div>" +
      "</div>";
  }
  contenedor.innerHTML = html;
}

// El módulo de comunidades todavía no vincula egresados a comunidades,
// así que por ahora esta lista siempre muestra el estado vacío.
function renderizarComunidadesEgresado() {
  var contenedor = document.getElementById("lista-comunidades-egresado");
  if (contenedor === null) {
    return;
  }

  contenedor.innerHTML =
    '<div class="empty-hint">' +
    "<p>Todavía no formás parte de ninguna comunidad profesional.</p>" +
    '<a href="' + URL_COMUNIDADES + '" class="btn btn-secondary">Explorar comunidades</a>' +
    "</div>";
}

// ---------- Cerrar sesión ----------
document.getElementById("btn-cerrar-sesion").addEventListener("click", function () {
  cerrarSesion();
  window.location.href = URL_LANDING;
});
