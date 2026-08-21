let URL_LOGIN = "../../Inicio de Sesión/pddw-2-inicio-sesion.html";
let URL_LANDING = "../../Pública informativa/index.html";
let URL_ACTIVIDADES = "../../Gestión de Actividades/pddw-8-gestion-actividades.html";
let URL_OPORTUNIDADES = "../../Gestión de Oportunidades Laborales/pddw-11-oportunidades-laborales.html";
let URL_COMUNIDADES = "../../Gestión Comunidades/pddw-9-gestion-comunidades.html";

let MESES_CORTOS = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO", "SEP", "OCT", "NOV", "DIC"];

let ICONOS_COMUNIDAD = {
  "IA/Data": 'psychology',
  "Ciberseguridad": 'shield',
  "Desarrollo Web": 'code',
  "Emprendimiento": 'rocket_launch'
};
let ICONO_COMUNIDAD_DEFAULT_SVG = 'group';

let sesion = protegerPagina(URL_LOGIN);

if (sesion !== null) {
  
  let primerNombre = sesion.nombreCompleto.split(" ")[0];
  document.getElementById("saludo-nombre").textContent = primerNombre + ".";

  document.getElementById("header-nombre").textContent = sesion.nombreCompleto;
  let etiquetasRol = { registro: "Registro", bienestar: "Bienestar Estudiantil", egresado: "Egresado" };
  document.getElementById("header-rol").textContent = etiquetasRol[sesion.rol];
  let iniciales = sesion.nombreCompleto
    .split(" ")
    .map(function (p) { return p.charAt(0); })
    .slice(0, 2)
    .join("")
    .toUpperCase();
  document.getElementById("header-avatar").textContent = iniciales;

  let titulos = obtenerDatos("titulos");
  let mentorias = obtenerDatos("mentorias");

  if (sesion.rol === "egresado") {
    titulos = titulos.filter(function (t) { return t.egresadoId === sesion.egresadoId; });
    mentorias = mentorias.filter(function (m) { return m.egresadoId === sesion.egresadoId; });
  }

  let actividades = obtenerDatos("actividades");
  let comunidades = obtenerDatos("comunidades");
  let oportunidades = obtenerDatos("oportunidades");
  let comunicados = obtenerDatos("comunicados");

  document.getElementById("stat-titulos").textContent = titulos.length + " títulos";
  document.getElementById("stat-actividades").textContent = actividades.length + " actividades";
  document.getElementById("stat-comunidades").textContent = comunidades.length + " comunidades";
  document.getElementById("stat-mentorias").textContent = mentorias.length + " mentorías";
  document.getElementById("stat-oportunidades").textContent = oportunidades.length + " oportunidades";
  document.getElementById("stat-comunicados").textContent = comunicados.length + " comunicados";

  renderizarProximasActividades();
  renderizarOportunidadesDestacadas();
  renderizarComunidadesEgresado();
}

function formatearFechaCorta(fechaISO) {
  let partes = fechaISO.split("-");
  let mesIndice = parseInt(partes[1], 10) - 1;
  return { dia: partes[2], mes: MESES_CORTOS[mesIndice] };
}

function renderizarProximasActividades() {
  let contenedor = document.getElementById("lista-proximas-actividades");
  if (contenedor === null) {
    return;
  }

  let actividades = obtenerDatos("actividades").slice().sort(function (a, b) {
    if (a.fecha < b.fecha) { return -1; }
    if (a.fecha > b.fecha) { return 1; }
    return 0;
  });
  let proximas = actividades.slice(0, 3);

  if (proximas.length === 0) {
    contenedor.innerHTML =
      '<div class="empty-hint">' +
      "<p>Todavía no hay actividades próximas.</p>" +
      '<a href="' + URL_ACTIVIDADES + '" class="btn btn-secondary">Explorar actividades</a>' +
      "</div>";
    return;
  }

  let html = "";
  for (let i = 0; i < proximas.length; i++) {
    let actividad = proximas[i];
    let fecha = formatearFechaCorta(actividad.fecha);
    html +=
      '<div class="dashboard-list-item">' +
      '<div class="date-chip"><span class="day">' + fecha.dia + '</span><span class="month">' + fecha.mes + "</span></div>" +
      "<div><h4>" + actividad.titulo + "</h4><p>" + actividad.modalidad + "</p></div>" +
      "</div>";
  }
  contenedor.innerHTML = html;
}

function renderizarOportunidadesDestacadas() {
  let contenedor = document.getElementById("lista-oportunidades-destacadas");
  if (contenedor === null) {
    return;
  }

  let oportunidades = obtenerDatos("oportunidades").filter(function (o) {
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

  let coloresEmpresa = ["var(--accent-blue)", "var(--accent-violet)", "var(--accent-teal)", "var(--accent-pink)"];

  let html = "";
  for (let i = 0; i < oportunidades.length; i++) {
    let oportunidad = oportunidades[i];
    let iniciales = oportunidad.empresa
      .split(" ")
      .map(function (p) { return p.charAt(0); })
      .slice(0, 2)
      .join("")
      .toUpperCase();
    let color = coloresEmpresa[i % coloresEmpresa.length];
    html +=
      '<div class="dashboard-list-item">' +
      '<span class="list-icon list-icon--empresa" style="background:' + color + '; color:var(--white)" aria-hidden="true">' + iniciales + '</span>' +
      "<div><h4>" + oportunidad.puesto + "</h4><p>" + oportunidad.empresa + " · " + oportunidad.modalidad + "</p></div>" +
      "</div>";
  }
  contenedor.innerHTML = html;
}

function renderizarComunidadesEgresado() {
  let contenedor = document.getElementById("lista-comunidades-egresado");
  if (contenedor === null) {
    return;
  }

  let todasLasMembresias = obtenerDatos("membresiasComunidades");
  let misComunidades = [];
  for (let i = 0; i < todasLasMembresias.length; i++) {
    if (todasLasMembresias[i].egresadoId === sesion.egresadoId) {
      let comunidad = buscarPorId("comunidades", todasLasMembresias[i].comunidadId);
      if (comunidad !== null) {
        misComunidades.push(comunidad);
      }
    }
  }

  if (misComunidades.length === 0) {
    contenedor.innerHTML =
      '<div class="empty-hint">' +
      "<p>Todavía no formás parte de ninguna comunidad profesional.</p>" +
      '<a href="' + URL_COMUNIDADES + '" class="btn btn-secondary">Explorar comunidades</a>' +
      "</div>";
    return;
  }

  let html = "";
  for (let j = 0; j < misComunidades.length; j++) {
    let com = misComunidades[j];
    let iconoSvg = ICONOS_COMUNIDAD[com.area] || ICONO_COMUNIDAD_DEFAULT_SVG;
    let color = obtenerColorComunidad(com.area);
    html +=
      '<div class="dashboard-list-item">' +
      '<span class="list-icon" style="background:' + color + '; color:var(--white)" aria-hidden="true"><span class="material-symbols-outlined" aria-hidden="true">' + iconoSvg + '</span></span>' +
      "<div><h4>" + com.nombre + "</h4><p>" + com.area + " · " + com.miembros + " miembros</p></div>" +
      "</div>";
  }
  contenedor.innerHTML = html;
}

document.getElementById("btn-cerrar-sesion").addEventListener("click", function () {
  cerrarSesion();
  window.location.href = URL_LANDING;
});
