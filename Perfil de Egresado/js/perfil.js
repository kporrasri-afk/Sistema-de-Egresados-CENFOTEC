const URL_LOGIN = "../Inicio de Sesión/pddw-2-inicio-sesion.html";
const URL_INICIO = "../Inicio/Frontend/index.html";
const URL_LANDING = "../Pública informativa/index.html";

const sesion = protegerPagina(URL_LOGIN);

if (sesion !== null) {

  document.getElementById("header-nombre").textContent = sesion.nombreCompleto;
  const etiquetasRol = { registro: "Registro", bienestar: "Bienestar Estudiantil", egresado: "Egresado" };
  document.getElementById("header-rol").textContent = etiquetasRol[sesion.rol];
  const iniciales = sesion.nombreCompleto.split(" ").map(function (p) { return p.charAt(0); }).slice(0, 2).join("").toUpperCase();
  document.getElementById("header-avatar").textContent = iniciales;

  if (sesion.rol !== "egresado") {
    window.location.href = URL_INICIO;
  } else {

    const egresado = buscarPorId("egresados", sesion.egresadoId);

    if (egresado !== null) {
      document.getElementById("hero-nombre").textContent = egresado.nombreCompleto || "Mi Perfil";
      document.getElementById("perfil-identificacion").textContent = egresado.identificacion || "No especificado";
      document.getElementById("perfil-nombre").textContent = egresado.nombreCompleto || "No especificado";
      document.getElementById("perfil-correo").textContent = egresado.correo || "No especificado";
      document.getElementById("perfil-fecha-registro").textContent = egresado.fechaRegistro || "No especificado";
    }

    const elFoto = document.getElementById("profile-photo");
    const inputFoto = document.getElementById("input-foto-perfil");
    const btnFoto = document.getElementById("btn-foto-perfil");

    function pintarFotoPerfil() {
      const egresadoActual = buscarPorId("egresados", sesion.egresadoId);
      if (egresadoActual !== null && egresadoActual.fotoPerfil) {
        elFoto.style.backgroundImage = "url('" + egresadoActual.fotoPerfil + "')";
        elFoto.textContent = "";
      } else {
        elFoto.style.backgroundImage = "";
        elFoto.textContent = iniciales;
      }
    }
    pintarFotoPerfil();

    btnFoto.addEventListener("click", function () {
      inputFoto.click();
    });

    inputFoto.addEventListener("change", function () {
      const archivo = inputFoto.files[0];
      if (!archivo) {
        return;
      }
      const lector = new FileReader();
      lector.onload = function () {
        const egresados = obtenerDatos("egresados");
        for (let i = 0; i < egresados.length; i++) {
          if (egresados[i].id === sesion.egresadoId) {
            egresados[i].fotoPerfil = lector.result;
          }
        }
        guardarDatos("egresados", egresados);
        pintarFotoPerfil();
      };
      lector.readAsDataURL(archivo);
    });

    const formPerfil = document.getElementById("form-perfil");
    const vistaProfesional = document.getElementById("perfil-profesional-vista");
    const avisoProfesional = document.getElementById("perfil-profesional-aviso");
    const accionesVista = document.getElementById("perfil-profesional-acciones");
    const btnEditarProfesional = document.getElementById("btn-editar-profesional");
    const btnCancelarProfesional = document.getElementById("btn-cancelar-profesional");

    const campoCorreoPersonal = document.getElementById("correo-personal");
    const campoTelefono = document.getElementById("telefono");
    const campoEmpresa = document.getElementById("empresa");
    const campoPuesto = document.getElementById("puesto");
    const campoArea = document.getElementById("area");
    const campoLinkedin = document.getElementById("linkedin");
    const campoPortafolio = document.getElementById("portafolio");

    function pintarVistaProfesional() {
      const egresadoActual = buscarPorId("egresados", sesion.egresadoId);
      if (egresadoActual === null) {
        return;
      }

      const todosVacios = esVacio(egresadoActual.empresaActual || "") &&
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

      campoCorreoPersonal.value = egresadoActual.correoPersonal || "";
      campoTelefono.value = egresadoActual.telefono || "";
      campoEmpresa.value = egresadoActual.empresaActual || "";
      campoPuesto.value = egresadoActual.puestoActual || "";
      campoArea.value = egresadoActual.areaProfesional || "";
      campoLinkedin.value = egresadoActual.linkedin || "";
      campoPortafolio.value = egresadoActual.portafolio || "";
    }

    const tituloInfoProfesional = document.getElementById("titulo-info-profesional");

    function mostrarVistaProfesional() {
      pintarVistaProfesional();
      vistaProfesional.hidden = false;
      accionesVista.hidden = false;
      formPerfil.hidden = true;
      tituloInfoProfesional.textContent = "Información profesional";
    }

    function mostrarFormularioProfesional() {
      vistaProfesional.hidden = true;
      accionesVista.hidden = true;
      formPerfil.hidden = false;
      limpiarErroresFormulario(formPerfil);
      tituloInfoProfesional.textContent = "Editar información profesional";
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

      let formularioValido = true;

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

      const egresados = obtenerDatos("egresados");
      for (let i = 0; i < egresados.length; i++) {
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

    mostrarVistaProfesional();

    const formPerfilPersonal = document.getElementById("form-perfil-personal");
    const vistaPersonal = document.getElementById("perfil-personal-vista");
    const campoPersonalNombre = document.getElementById("personal-nombre");
    const campoPersonalCorreo = document.getElementById("personal-correo");
    const campoPersonalIdentificacion = document.getElementById("personal-identificacion");

    function pintarVistaPersonal() {
      const egresadoActual = buscarPorId("egresados", sesion.egresadoId);
      if (egresadoActual === null) {
        return;
      }
      campoPersonalNombre.value = egresadoActual.nombreCompleto || "";
      campoPersonalCorreo.value = egresadoActual.correo || "";
      campoPersonalIdentificacion.value = egresadoActual.identificacion || "";
    }

    const tituloInfoPersonal = document.getElementById("titulo-info-personal");

    function mostrarVistaPersonal() {
      pintarVistaPersonal();
      vistaPersonal.hidden = false;
      formPerfilPersonal.hidden = true;
      tituloInfoPersonal.textContent = "Información personal";
    }

    function mostrarFormularioPersonal() {
      pintarVistaPersonal();
      vistaPersonal.hidden = true;
      formPerfilPersonal.hidden = false;
      limpiarErroresFormulario(formPerfilPersonal);
      tituloInfoPersonal.textContent = "Editar información personal";
    }

    document.getElementById("btn-cancelar-personal").addEventListener("click", function () {
      limpiarErroresFormulario(formPerfilPersonal);
      mostrarVistaPersonal();
    });

    limpiarErrorAlEscribir(formPerfilPersonal);

    formPerfilPersonal.addEventListener("submit", function (evento) {
      evento.preventDefault();
      limpiarErroresFormulario(formPerfilPersonal);

      let formularioValido = true;

      if (esVacio(campoPersonalNombre.value)) {
        mostrarError(campoPersonalNombre, "Ingresá tu nombre completo.");
        formularioValido = false;
      }

      if (esVacio(campoPersonalCorreo.value) || !esCorreoValido(campoPersonalCorreo.value)) {
        mostrarError(campoPersonalCorreo, "Ingresá un correo electrónico válido.");
        formularioValido = false;
      }

      if (esVacio(campoPersonalIdentificacion.value)) {
        mostrarError(campoPersonalIdentificacion, "Ingresá tu identificación.");
        formularioValido = false;
      }

      if (!formularioValido) {
        return;
      }

      const egresados = obtenerDatos("egresados");
      for (let i = 0; i < egresados.length; i++) {
        if (egresados[i].id === sesion.egresadoId) {
          egresados[i].nombreCompleto = campoPersonalNombre.value.trim();
          egresados[i].correo = campoPersonalCorreo.value.trim();
          egresados[i].identificacion = campoPersonalIdentificacion.value.trim();
        }
      }
      guardarDatos("egresados", egresados);

      document.getElementById("perfil-nombre").textContent = campoPersonalNombre.value.trim();
      document.getElementById("perfil-correo").textContent = campoPersonalCorreo.value.trim();
      document.getElementById("perfil-identificacion").textContent = campoPersonalIdentificacion.value.trim();
      document.getElementById("hero-nombre").textContent = campoPersonalNombre.value.trim();

      mostrarVistaPersonal();
      mostrarMensaje("perfil-personal-feedback", "Información personal actualizada correctamente.", "success");
    });

    document.getElementById("btn-hub-personal").addEventListener("click", function () {
      mostrarFormularioPersonal();
      document.getElementById("form-perfil-personal").scrollIntoView({ behavior: "smooth", block: "center" });
    });
    document.getElementById("btn-hub-profesional").addEventListener("click", function () {
      mostrarFormularioProfesional();
      formPerfil.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    const todosLosTitulos = obtenerDatos("titulos");
    const misTitulos = [];
    for (let i = 0; i < todosLosTitulos.length; i++) {
      if (todosLosTitulos[i].egresadoId === sesion.egresadoId) {
        misTitulos.push(todosLosTitulos[i]);
      }
    }

    const ICONO_TITULO = 'school';

    function claseEstadoTitulo(estado) {
      if (estado === "En trámite") { return "status-badge--tramite"; }
      if (estado === "Anulado") { return "status-badge--anulado"; }
      return "status-badge--vigente";
    }

    const contenedorTitulos = document.getElementById("titulos-contenedor");

    if (misTitulos.length === 0) {
      contenedorTitulos.innerHTML =
        '<div class="empty-hint"><p>Todavía no tenés títulos académicos registrados.</p></div>';
    } else {
      let htmlTitulos = '<div class="titulos-carousel">';
      for (let j = 0; j < misTitulos.length; j++) {
        const titulo = misTitulos[j];
        const carrera = buscarPorId("carreras", titulo.carreraId);
        const escuela = buscarPorId("escuelas", titulo.escuelaId);

        htmlTitulos +=
          '<article class="titulo-card">' +
            '<span class="titulo-card-badge">' + titulo.tipoPrograma + '</span>' +
            '<span class="titulo-card-icon"><span class="material-symbols-outlined" aria-hidden="true">' + ICONO_TITULO + '</span></span>' +
            '<h4>' + (carrera !== null ? carrera.nombre : "-") + '</h4>' +
            '<div class="titulo-card-row"><span class="profile-field-label">Escuela</span><p>' + (escuela !== null ? escuela.nombre : "-") + '</p></div>' +
            '<div class="titulo-card-row"><span class="profile-field-label">Graduación</span><p>' + titulo.anioGraduacion + '</p></div>' +
            '<div class="titulo-card-row"><span class="profile-field-label">Estado</span><p><span class="status-badge ' + claseEstadoTitulo(titulo.estado) + '">' + titulo.estado + '</span></p></div>' +
          '</article>';
      }
      htmlTitulos += '</div>';
      contenedorTitulos.innerHTML = htmlTitulos;
    }

    const contenedorEscuela = document.getElementById("escuela-academica-contenedor");
    let escuelaReciente = null;
    let carreraReciente = null;
    let tituloReciente = null;

    if (misTitulos.length === 0) {
      contenedorEscuela.innerHTML =
        '<div class="empty-hint"><p>Todavía no tenés una escuela académica asociada.</p></div>';
    } else {
      tituloReciente = misTitulos[0];
      for (let k = 1; k < misTitulos.length; k++) {
        if (misTitulos[k].anioGraduacion > tituloReciente.anioGraduacion) {
          tituloReciente = misTitulos[k];
        }
      }

      escuelaReciente = buscarPorId("escuelas", tituloReciente.escuelaId);
      carreraReciente = buscarPorId("carreras", tituloReciente.carreraId);

      contenedorEscuela.innerHTML =
        '<div class="profile-info-card">' +
          '<span class="profile-info-logo"><span class="material-symbols-outlined" aria-hidden="true">school</span></span>' +
          '<div class="profile-info-fields">' +
            '<div><span class="profile-field-label">Escuela</span><p>' + (escuelaReciente !== null ? escuelaReciente.nombre : "No especificado") + '</p></div>' +
            '<div><span class="profile-field-label">Carrera</span><p>' + (carreraReciente !== null ? carreraReciente.nombre : "No especificado") + '</p></div>' +
            '<div><span class="profile-field-label">Programa</span><p>' + tituloReciente.tipoPrograma + '</p></div>' +
          '</div>' +
        '</div>';
    }

    const contenedorComunidad = document.getElementById("comunidad-contenedor");
    const todasLasMembresias = obtenerDatos("membresiasComunidades");
    const misComunidades = [];

    for (let m = 0; m < todasLasMembresias.length; m++) {
      if (todasLasMembresias[m].egresadoId === sesion.egresadoId) {
        const comunidadMembresia = buscarPorId("comunidades", todasLasMembresias[m].comunidadId);
        if (comunidadMembresia !== null) {
          misComunidades.push(comunidadMembresia);
        }
      }
    }

    if (misComunidades.length === 0) {
      contenedorComunidad.innerHTML =
        '<div class="empty-hint">' +
          '<p>Todavía no formás parte de ninguna comunidad profesional.</p>' +
          '<a href="../Gestión Comunidades/pddw-9-gestion-comunidades.html" class="btn btn-secondary">Explorar comunidades</a>' +
        '</div>';
    } else {
      let htmlComunidades = "";
      for (let n = 0; n < misComunidades.length; n++) {
        let colorComunidad = obtenerColorComunidad(misComunidades[n].area);
        htmlComunidades +=
          '<div class="profile-comunidad-card">' +
            '<div class="profile-info-card">' +
              '<span class="profile-info-logo" style="background:' + colorComunidad + '"><span class="material-symbols-outlined" aria-hidden="true">groups</span></span>' +
              '<div class="profile-info-fields"><div><span class="profile-field-label">Comunidad</span><p>' + misComunidades[n].nombre + '</p></div></div>' +
            '</div>' +
            '<p class="profile-comunidad-desc">' + misComunidades[n].descripcion + '</p>' +
            '<a href="../Gestión Comunidades/pddw-9-gestion-comunidades.html" class="btn btn-primary">Ver comunidad</a>' +
          '</div>';
      }
      contenedorComunidad.innerHTML = htmlComunidades;
    }

    const contenedorBadges = document.getElementById("profile-badges");
    let htmlBadges = "";
    if (escuelaReciente !== null) {
      htmlBadges +=
        '<span class="profile-badge profile-badge--escuela"><span class="material-symbols-outlined" aria-hidden="true">school</span>' + escuelaReciente.nombre + '</span>';
    }
    if (misComunidades.length > 0) {
      htmlBadges +=
        '<span class="profile-badge" style="background:' + obtenerColorComunidad(misComunidades[0].area) + '"><span class="material-symbols-outlined" aria-hidden="true">group</span>Comunidad: ' + misComunidades[0].nombre + '</span>';
    }
    contenedorBadges.innerHTML = htmlBadges;

    const misMentorias = obtenerDatos("mentorias").filter(function (men) {
      return men.egresadoId === sesion.egresadoId;
    });

    document.getElementById("estadisticas-contenedor").innerHTML =
      '<div class="stats-list">' +
        '<div class="stat-row"><span class="stat-row-icon" style="background:var(--accent-violet)"><span class="material-symbols-outlined" aria-hidden="true">workspace_premium</span></span><div><span class="stat-row-number">' + misTitulos.length + '</span><span class="stat-row-label"> Títulos</span></div></div>' +
        '<div class="stat-row"><span class="stat-row-icon" style="background:var(--accent-blue)"><span class="material-symbols-outlined" aria-hidden="true">forum</span></span><div><span class="stat-row-number">' + misMentorias.length + '</span><span class="stat-row-label"> Mentorías</span></div></div>' +
        '<div class="stat-row"><span class="stat-row-icon" style="background:var(--accent-teal)"><span class="material-symbols-outlined" aria-hidden="true">group</span></span><div><span class="stat-row-number">' + misComunidades.length + '</span><span class="stat-row-label"> Comunidades</span></div></div>' +
      '</div>';

    const eventosActividad = [];

    for (let t = 0; t < misTitulos.length; t++) {
      const carreraEvento = buscarPorId("carreras", misTitulos[t].carreraId);
      eventosActividad.push({
        icono: 'workspace_premium',
        color: "var(--accent-violet)",
        titulo: "Título registrado: " + misTitulos[t].tipoPrograma + (carreraEvento !== null ? " en " + carreraEvento.nombre : ""),
        detalle: "Graduación " + misTitulos[t].anioGraduacion + " · " + misTitulos[t].estado,
        fecha: misTitulos[t].anioGraduacion + "-01-01"
      });
    }

    for (let c = 0; c < misComunidades.length; c++) {
      eventosActividad.push({
        icono: 'group',
        color: "var(--accent-teal)",
        titulo: "Te uniste a la comunidad " + misComunidades[c].nombre,
        detalle: misComunidades[c].area,
        fecha: null
      });
    }

    for (let mm = 0; mm < misMentorias.length; mm++) {
      const mentor = buscarPorId("mentores", misMentorias[mm].mentorId);
      const egresadoMentor = mentor !== null ? buscarPorId("egresados", mentor.egresadoId) : null;
      eventosActividad.push({
        icono: 'forum',
        color: "var(--accent-blue)",
        titulo: "Mentoría " + misMentorias[mm].estado.toLowerCase() + ": " + misMentorias[mm].tema,
        detalle: egresadoMentor !== null ? "Con " + egresadoMentor.nombreCompleto : "",
        fecha: misMentorias[mm].fechaInicio
      });
    }

    eventosActividad.sort(function (a, b) {
      if (a.fecha === null) { return 1; }
      if (b.fecha === null) { return -1; }
      return a.fecha < b.fecha ? 1 : -1;
    });

    const contenedorActividad = document.getElementById("actividad-contenedor");
    if (eventosActividad.length === 0) {
      contenedorActividad.innerHTML =
        '<div class="empty-hint">' +
          '<p>Todavía no tenés actividad reciente registrada.</p>' +
          '<a href="../Gestión de Actividades/pddw-8-gestion-actividades.html" class="btn btn-secondary">Explorar actividades</a>' +
        '</div>';
    } else {
      let htmlActividad = '<div class="actividad-lista">';
      const eventosAMostrar = eventosActividad.slice(0, 6);
      for (let e = 0; e < eventosAMostrar.length; e++) {
        const evento = eventosAMostrar[e];
        htmlActividad +=
          '<div class="actividad-item">' +
            '<span class="actividad-icon" style="background:' + evento.color + '"><span class="material-symbols-outlined" aria-hidden="true">' + evento.icono + '</span></span>' +
            '<div class="actividad-texto"><h4>' + evento.titulo + '</h4><p>' + evento.detalle + '</p></div>' +
            (evento.fecha !== null ? '<span class="actividad-fecha">' + evento.fecha + '</span>' : '') +
          '</div>';
      }
      htmlActividad += '</div>';
      contenedorActividad.innerHTML = htmlActividad;
    }
  }
}

document.getElementById("btn-cerrar-sesion").addEventListener("click", function () {
  cerrarSesion();
  window.location.href = URL_LANDING;
});
