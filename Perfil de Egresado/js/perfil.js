// perfil.js
// Logica de la pagina "Mi Perfil": protege la pagina, muestra los
// datos personales (RF-07), permite editar la informacion profesional
// (RF-08), lista los titulos academicos del egresado (RF-07) y muestra
// su escuela academica y su comunidad (si tiene).

var URL_LOGIN = "../Inicio de Sesión/pddw-2-inicio-sesion.html";
var URL_INICIO = "../Inicio/Frontend/index.html";
var URL_LANDING = "../Pública informativa/Frontend/index.html";

var sesion = protegerPagina(URL_LOGIN);

if (sesion !== null) {

  // ---------- Cabecera: nombre, rol e iniciales de la persona logueada ----------
  document.getElementById("header-nombre").textContent = sesion.nombreCompleto;
  var etiquetasRol = { registro: "Registro", bienestar: "Bienestar Estudiantil", egresado: "Egresado" };
  document.getElementById("header-rol").textContent = etiquetasRol[sesion.rol];
  var iniciales = sesion.nombreCompleto.split(" ").map(function (p) { return p.charAt(0); }).slice(0, 2).join("").toUpperCase();
  document.getElementById("header-avatar").textContent = iniciales;

  // Esta pagina es el perfil del propio egresado, no aplica a otros roles.
  if (sesion.rol !== "egresado") {
    window.location.href = URL_INICIO;
  } else {

    var egresado = buscarPorId("egresados", sesion.egresadoId);

    // ---------- Información personal (RF-07, solo lectura) ----------
    if (egresado !== null) {
      document.getElementById("hero-nombre").textContent = egresado.nombreCompleto || "Mi Perfil";
      document.getElementById("perfil-identificacion").textContent = egresado.identificacion || "No especificado";
      document.getElementById("perfil-nombre").textContent = egresado.nombreCompleto || "No especificado";
      document.getElementById("perfil-correo").textContent = egresado.correo || "No especificado";
      document.getElementById("perfil-fecha-registro").textContent = egresado.fechaRegistro || "No especificado";
    }

    // ---------- Información profesional (RF-08, editable) ----------
    var formPerfil = document.getElementById("form-perfil");
    var vistaProfesional = document.getElementById("perfil-profesional-vista");
    var avisoProfesional = document.getElementById("perfil-profesional-aviso");
    var accionesVista = document.querySelector(".form-actions");
    var btnEditarProfesional = document.getElementById("btn-editar-profesional");
    var btnCancelarProfesional = document.getElementById("btn-cancelar-profesional");

    var campoCorreoPersonal = document.getElementById("correo-personal");
    var campoTelefono = document.getElementById("telefono");
    var campoEmpresa = document.getElementById("empresa");
    var campoPuesto = document.getElementById("puesto");
    var campoArea = document.getElementById("area");
    var campoLinkedin = document.getElementById("linkedin");
    var campoPortafolio = document.getElementById("portafolio");

    // Rellena la vista de solo lectura y el formulario con los datos
    // actuales del egresado. Si algún campo opcional está vacío, se
    // muestra un texto amigable en vez de dejarlo en blanco.
    function pintarVistaProfesional() {
      var egresadoActual = buscarPorId("egresados", sesion.egresadoId);
      if (egresadoActual === null) {
        return;
      }

      var todosVacios = esVacio(egresadoActual.empresaActual || "") &&
        esVacio(egresadoActual.puestoActual || "") &&
        esVacio(egresadoActual.areaProfesional || "") &&
        esVacio(egresadoActual.linkedin || "") &&
        esVacio(egresadoActual.portafolio || "") &&
        esVacio(egresadoActual.correoPersonal || "") &&
        esVacio(egresadoActual.telefono || "");

      avisoProfesional.hidden = !todosVacios;

      document.getElementById("vista-empresa").textContent =
        egresadoActual.empresaActual || "Aún no has agregado tu empresa actual.";
      document.getElementById("vista-puesto").textContent =
        egresadoActual.puestoActual || "Aún no has agregado tu puesto actual.";
      document.getElementById("vista-area").textContent =
        egresadoActual.areaProfesional || "Aún no has agregado tu área profesional.";
      document.getElementById("vista-correo-personal").textContent =
        egresadoActual.correoPersonal || "Aún no has agregado tu correo personal.";
      document.getElementById("vista-telefono").textContent =
        egresadoActual.telefono || "Aún no has agregado tu teléfono.";
      document.getElementById("vista-linkedin").textContent =
        egresadoActual.linkedin || "Aún no has agregado tu LinkedIn.";
      document.getElementById("vista-portafolio").textContent =
        egresadoActual.portafolio || "Aún no has agregado tu portafolio.";

      // Vuelve a llenar el formulario para que, al abrirlo, tenga los
      // valores guardados más recientes.
      campoCorreoPersonal.value = egresadoActual.correoPersonal || "";
      campoTelefono.value = egresadoActual.telefono || "";
      campoEmpresa.value = egresadoActual.empresaActual || "";
      campoPuesto.value = egresadoActual.puestoActual || "";
      campoArea.value = egresadoActual.areaProfesional || "";
      campoLinkedin.value = egresadoActual.linkedin || "";
      campoPortafolio.value = egresadoActual.portafolio || "";
    }

    function mostrarVistaProfesional() {
      pintarVistaProfesional();
      vistaProfesional.hidden = false;
      accionesVista.hidden = false;
      formPerfil.hidden = true;
    }

    function mostrarFormularioProfesional() {
      vistaProfesional.hidden = true;
      accionesVista.hidden = true;
      formPerfil.hidden = false;
      limpiarErroresFormulario(formPerfil);
    }

    btnEditarProfesional.addEventListener("click", mostrarFormularioProfesional);
    btnCancelarProfesional.addEventListener("click", function () {
      limpiarErroresFormulario(formPerfil);
      mostrarVistaProfesional();
    });

    limpiarErrorAlEscribir(formPerfil);

    formPerfil.addEventListener("submit", function (evento) {
      evento.preventDefault();
      limpiarErroresFormulario(formPerfil);

      var formularioValido = true;

      // Correo personal y teléfono son opcionales, pero si se llenan
      // deben tener un formato válido.
      if (!esVacio(campoCorreoPersonal.value) && !esCorreoValido(campoCorreoPersonal.value)) {
        mostrarError(campoCorreoPersonal, "Ingresá un correo electrónico válido.");
        formularioValido = false;
      }

      if (!esVacio(campoTelefono.value) && !esTelefonoValido(campoTelefono.value)) {
        mostrarError(campoTelefono, "Ingresá un teléfono válido (mínimo 8 dígitos).");
        formularioValido = false;
      }

      if (!formularioValido) {
        return;
      }

      // Actualiza al egresado dentro de la lista completa y la guarda
      var egresados = obtenerDatos("egresados");
      for (var i = 0; i < egresados.length; i++) {
        if (egresados[i].id === sesion.egresadoId) {
          egresados[i].correoPersonal = campoCorreoPersonal.value.trim();
          egresados[i].telefono = campoTelefono.value.trim();
          egresados[i].empresaActual = campoEmpresa.value.trim();
          egresados[i].puestoActual = campoPuesto.value.trim();
          egresados[i].areaProfesional = campoArea.value;
          egresados[i].linkedin = campoLinkedin.value.trim();
          egresados[i].portafolio = campoPortafolio.value.trim();
        }
      }
      guardarDatos("egresados", egresados);

      mostrarVistaProfesional();
      mostrarMensaje("perfil-feedback", "Información profesional actualizada correctamente.", "success");
    });

    // Pinta la vista de solo lectura al cargar la página.
    mostrarVistaProfesional();

    // ---------- Títulos académicos (RF-07, tabla, solo lectura) ----------
    var todosLosTitulos = obtenerDatos("titulos");
    var misTitulos = [];
    for (var i = 0; i < todosLosTitulos.length; i++) {
      if (todosLosTitulos[i].egresadoId === sesion.egresadoId) {
        misTitulos.push(todosLosTitulos[i]);
      }
    }

    var contenedorTitulos = document.getElementById("titulos-contenedor");

    if (misTitulos.length === 0) {
      contenedorTitulos.innerHTML =
        '<div class="empty-hint"><p>Todavía no tenés títulos académicos registrados.</p></div>';
    } else {
      var cuerpoTabla = document.getElementById("titulos-tbody");

      for (var j = 0; j < misTitulos.length; j++) {
        var titulo = misTitulos[j];
        var carrera = buscarPorId("carreras", titulo.carreraId);
        var escuela = buscarPorId("escuelas", titulo.escuelaId);

        var claseEstado = "status-badge--vigente";
        if (titulo.estado === "En trámite") {
          claseEstado = "status-badge--tramite";
        } else if (titulo.estado === "Anulado") {
          claseEstado = "status-badge--anulado";
        }

        var fila = document.createElement("tr");
        fila.innerHTML =
          "<td>" + titulo.tipoPrograma + "</td>" +
          "<td>" + (carrera !== null ? carrera.nombre : "-") + "</td>" +
          "<td>" + (escuela !== null ? escuela.nombre : "-") + "</td>" +
          "<td>" + titulo.anioGraduacion + "</td>" +
          "<td><span class=\"status-badge " + claseEstado + "\">" + titulo.estado + "</span></td>";

        cuerpoTabla.appendChild(fila);
      }
    }

    // ---------- Escuela académica (tarjeta con el título más reciente) ----------
    var contenedorEscuela = document.getElementById("escuela-academica-contenedor");

    if (misTitulos.length === 0) {
      contenedorEscuela.innerHTML =
        '<div class="empty-hint"><p>Todavía no tenés una escuela académica asociada.</p></div>';
    } else {
      var tituloReciente = misTitulos[0];
      for (var k = 1; k < misTitulos.length; k++) {
        if (misTitulos[k].anioGraduacion > tituloReciente.anioGraduacion) {
          tituloReciente = misTitulos[k];
        }
      }

      var escuelaReciente = buscarPorId("escuelas", tituloReciente.escuelaId);
      var carreraReciente = buscarPorId("carreras", tituloReciente.carreraId);

      var claseEstadoEscuela = "status-badge--vigente";
      if (tituloReciente.estado === "En trámite") {
        claseEstadoEscuela = "status-badge--tramite";
      } else if (tituloReciente.estado === "Anulado") {
        claseEstadoEscuela = "status-badge--anulado";
      }

      contenedorEscuela.innerHTML =
        '<div class="simple-card">' +
          '<span class="simple-card-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21V9l8-5 8 5v12"/><path d="M9 21v-6h6v6"/><path d="M9 12h.01M15 12h.01M9 8h.01M15 8h.01"/></svg></span>' +
          '<div class="profile-view-grid" style="margin:0; border:none; box-shadow:none; padding:0; background:transparent;">' +
            '<div><span class="profile-field-label">Escuela</span><p>' + (escuelaReciente !== null ? escuelaReciente.nombre : "No especificado") + '</p></div>' +
            '<div><span class="profile-field-label">Carrera</span><p>' + (carreraReciente !== null ? carreraReciente.nombre : "No especificado") + '</p></div>' +
            '<div><span class="profile-field-label">Programa</span><p>' + tituloReciente.tipoPrograma + '</p></div>' +
            '<div><span class="profile-field-label">Graduado</span><p>' + tituloReciente.anioGraduacion + '</p></div>' +
            '<div><span class="profile-field-label">Estado</span><p><span class="status-badge ' + claseEstadoEscuela + '">' + tituloReciente.estado + '</span></p></div>' +
          '</div>' +
        '</div>';
    }

    // ---------- Comunidad (fase inicial: normalmente no tiene ninguna aún) ----------
    var contenedorComunidad = document.getElementById("comunidad-contenedor");
    var todasLasComunidades = obtenerDatos("comunidades");
    var miComunidad = null;

    for (var m = 0; m < todasLasComunidades.length; m++) {
      var comunidad = todasLasComunidades[m];
      if (comunidad.miembrosIds && comunidad.miembrosIds.indexOf(sesion.egresadoId) !== -1) {
        miComunidad = comunidad;
      }
    }

    if (miComunidad === null) {
      contenedorComunidad.innerHTML =
        '<div class="empty-hint">' +
          '<p>Todavía no formás parte de ninguna comunidad profesional.</p>' +
          '<a href="../Gestión Comunidades/pddw-9-gestion-comunidades.html" class="btn btn-secondary">Explorar comunidades</a>' +
        '</div>';
    } else {
      contenedorComunidad.innerHTML =
        '<div class="simple-card">' +
          '<span class="simple-card-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 5 18.5V20"/><circle cx="9.5" cy="8.5" r="3.5"/><path d="M19 20v-1.5a3.5 3.5 0 0 0-2.5-3.36"/><path d="M14 5.13a3.5 3.5 0 0 1 0 6.74"/></svg></span>' +
          '<h3>' + miComunidad.nombre + '</h3>' +
          '<p>' + miComunidad.descripcion + '</p>' +
          '<a href="../Gestión Comunidades/pddw-9-gestion-comunidades.html" class="btn btn-primary">Ver comunidad</a>' +
        '</div>';
    }
  }
}

// ---------- Cerrar sesión ----------
document.getElementById("btn-cerrar-sesion").addEventListener("click", function () {
  cerrarSesion();
  window.location.href = URL_LANDING;
});
