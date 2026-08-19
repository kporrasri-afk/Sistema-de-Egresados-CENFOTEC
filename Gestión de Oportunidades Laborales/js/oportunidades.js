// oportunidades.js
// Lógica propia de la página "Oportunidades Laborales": publicar, buscar,
// editar y eliminar oportunidades usando Local Storage (RF-23, RF-24, RF-25).

var sesion = protegerPagina("../Inicio de Sesión/pddw-2-inicio-sesion.html");

document.getElementById("header-nombre").textContent = sesion.nombreCompleto;
var etiquetasRol = { registro: "Registro", bienestar: "Bienestar Estudiantil", egresado: "Egresado" };
document.getElementById("header-rol").textContent = etiquetasRol[sesion.rol];
var iniciales = sesion.nombreCompleto.split(" ").map(function (p) { return p.charAt(0); }).slice(0, 2).join("").toUpperCase();
document.getElementById("header-avatar").textContent = iniciales;

var URL_SALIR = "../Pública informativa/Frontend/index.html";

var btnCerrarSesion = document.getElementById("btn-cerrar-sesion");
var formOportunidad = document.getElementById("form-oportunidad");
var btnGuardarOportunidad = document.getElementById("btn-guardar-oportunidad");
var contenedorOportunidades = document.getElementById("catalogo-oportunidades");
var formBuscar = document.getElementById("form-buscar-oportunidades");

// Guarda el id de la oportunidad que se está editando. Si es null, el
// formulario está en modo "publicar nueva oportunidad".
var idEnEdicion = null;

// ---------- Cerrar sesión ----------
btnCerrarSesion.addEventListener("click", function () {
  cerrarSesion();
  window.location.href = URL_SALIR;
});

// ---------- Devuelve la clase del badge según el estado ----------
function obtenerClaseEstado(estado) {
  if (estado === "Publicada") {
    return "status-badge--publicada";
  }
  if (estado === "Vencida") {
    return "status-badge--vencida";
  }
  if (estado === "Cerrada") {
    return "status-badge--cerrada";
  }
  return "";
}

// ---------- Devuelve el enlace de contacto (correo o URL) ----------
function obtenerHrefContacto(contacto) {
  if (contacto.indexOf("@") !== -1) {
    return "mailto:" + contacto;
  }
  return contacto;
}

// ---------- Renderizar el catálogo de tarjetas ----------
// Si no se le pasa una lista, muestra todas las oportunidades guardadas.
function renderizarOportunidades(lista) {
  if (lista === undefined) {
    lista = obtenerDatos("oportunidades");
  }

  contenedorOportunidades.innerHTML = "";

  if (lista.length === 0) {
    contenedorOportunidades.innerHTML = '<p class="empty-state">No se encontraron oportunidades.</p>';
    return;
  }

  for (var i = 0; i < lista.length; i++) {
    var oportunidad = lista[i];
    var claseBadge = obtenerClaseEstado(oportunidad.estado);
    var hrefContacto = obtenerHrefContacto(oportunidad.contacto);

    var tarjeta = document.createElement("article");
    tarjeta.className = "simple-card";
    tarjeta.innerHTML =
      '<span class="simple-card-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 12h18"/></svg></span>' +
      '<span class="status-badge ' + claseBadge + '">' + oportunidad.estado + "</span>" +
      "<h3>" + oportunidad.puesto + "</h3>" +
      "<p><strong>Empresa:</strong> " + oportunidad.empresa + "</p>" +
      "<p><strong>Área:</strong> " + oportunidad.areaProfesional + "</p>" +
      "<p><strong>Modalidad:</strong> " + oportunidad.modalidad + "</p>" +
      "<p><strong>Ubicación:</strong> " + oportunidad.ubicacion + "</p>" +
      "<p><strong>Vence:</strong> " + oportunidad.fechaVencimiento + "</p>" +
      '<a class="ol-link" href="' + hrefContacto + '">Ver detalle y contactar <span aria-hidden="true">→</span></a>' +
      '<div class="table-actions" data-role="bienestar">' +
      '<button class="action-edit" type="button" data-id="' + oportunidad.id + '">Editar</button>' +
      '<button class="action-delete" type="button" data-id="' + oportunidad.id + '">Eliminar</button>' +
      "</div>";

    contenedorOportunidades.appendChild(tarjeta);
  }

  // Los botones Editar/Eliminar se crearon recién, hay que aplicarles
  // otra vez la visibilidad según el rol activo.
  mostrarSegunRol(sesion.rol);
}

// ---------- Volver al modo "publicar nueva oportunidad" ----------
function volverAModoAgregar() {
  idEnEdicion = null;
  formOportunidad.reset();
  btnGuardarOportunidad.textContent = "Publicar oportunidad";
}

// ---------- Selecciona en un <select> la opción cuyo texto coincide ----------
function seleccionarPorTexto(select, texto) {
  for (var i = 0; i < select.options.length; i++) {
    if (select.options[i].text === texto) {
      select.selectedIndex = i;
      return;
    }
  }
  select.selectedIndex = 0;
}

// ---------- Publicar / editar oportunidad ----------
limpiarErrorAlEscribir(formOportunidad);

formOportunidad.addEventListener("submit", function (evento) {
  evento.preventDefault();
  limpiarErroresFormulario(formOportunidad);

  var campoEmpresa = document.getElementById("empresa");
  var campoPuesto = document.getElementById("puesto");
  var campoDescripcion = document.getElementById("descripcion");
  var campoArea = document.getElementById("area-profesional");
  var campoModalidad = document.getElementById("modalidad");
  var campoUbicacion = document.getElementById("ubicacion");
  var campoFechaPublicacion = document.getElementById("fecha-publicacion");
  var campoFechaVencimiento = document.getElementById("fecha-vencimiento");
  var campoContacto = document.getElementById("contacto");
  var campoEstado = document.getElementById("estado-oportunidad");
  var formularioValido = true;

  if (esVacio(campoEmpresa.value)) {
    mostrarError(campoEmpresa, "Ingresá el nombre de la empresa.");
    formularioValido = false;
  }

  if (esVacio(campoPuesto.value)) {
    mostrarError(campoPuesto, "Ingresá el puesto.");
    formularioValido = false;
  }

  if (esVacio(campoDescripcion.value)) {
    mostrarError(campoDescripcion, "Ingresá la descripción del puesto.");
    formularioValido = false;
  }

  if (esVacio(campoArea.value)) {
    mostrarError(campoArea, "Seleccioná un área profesional.");
    formularioValido = false;
  }

  if (esVacio(campoModalidad.value)) {
    mostrarError(campoModalidad, "Seleccioná una modalidad.");
    formularioValido = false;
  }

  if (esVacio(campoUbicacion.value)) {
    mostrarError(campoUbicacion, "Ingresá la ubicación.");
    formularioValido = false;
  }

  if (esVacio(campoFechaPublicacion.value)) {
    mostrarError(campoFechaPublicacion, "Ingresá la fecha de publicación.");
    formularioValido = false;
  }

  if (esVacio(campoFechaVencimiento.value)) {
    mostrarError(campoFechaVencimiento, "Ingresá la fecha de vencimiento.");
    formularioValido = false;
  }

  if (esVacio(campoContacto.value)) {
    mostrarError(campoContacto, "Ingresá un correo o enlace de contacto.");
    formularioValido = false;
  } else if (campoContacto.value.indexOf("@") !== -1 && !esCorreoValido(campoContacto.value)) {
    mostrarError(campoContacto, "Ingresá un correo válido.");
    formularioValido = false;
  }

  if (esVacio(campoEstado.value)) {
    mostrarError(campoEstado, "Seleccioná un estado.");
    formularioValido = false;
  }

  if (!formularioValido) {
    return;
  }

  var areaTexto = campoArea.options[campoArea.selectedIndex].text;
  var modalidadTexto = campoModalidad.options[campoModalidad.selectedIndex].text;
  var estadoTexto = campoEstado.options[campoEstado.selectedIndex].text;

  var oportunidades = obtenerDatos("oportunidades");

  if (idEnEdicion === null) {
    // Modo agregar: creamos una oportunidad nueva.
    oportunidades.push({
      id: generarId("op"),
      empresa: campoEmpresa.value.trim(),
      puesto: campoPuesto.value.trim(),
      descripcion: campoDescripcion.value.trim(),
      areaProfesional: areaTexto,
      modalidad: modalidadTexto,
      ubicacion: campoUbicacion.value.trim(),
      fechaPublicacion: campoFechaPublicacion.value,
      fechaVencimiento: campoFechaVencimiento.value,
      contacto: campoContacto.value.trim(),
      estado: estadoTexto
    });
    guardarDatos("oportunidades", oportunidades);
    renderizarOportunidades();
    formOportunidad.reset();
    mostrarMensaje("oportunidad-feedback", "Oportunidad publicada correctamente.", "success");
  } else {
    // Modo edición: actualizamos la oportunidad existente.
    for (var i = 0; i < oportunidades.length; i++) {
      if (oportunidades[i].id === idEnEdicion) {
        oportunidades[i].empresa = campoEmpresa.value.trim();
        oportunidades[i].puesto = campoPuesto.value.trim();
        oportunidades[i].descripcion = campoDescripcion.value.trim();
        oportunidades[i].areaProfesional = areaTexto;
        oportunidades[i].modalidad = modalidadTexto;
        oportunidades[i].ubicacion = campoUbicacion.value.trim();
        oportunidades[i].fechaPublicacion = campoFechaPublicacion.value;
        oportunidades[i].fechaVencimiento = campoFechaVencimiento.value;
        oportunidades[i].contacto = campoContacto.value.trim();
        oportunidades[i].estado = estadoTexto;
      }
    }
    guardarDatos("oportunidades", oportunidades);
    renderizarOportunidades();
    volverAModoAgregar();
    mostrarMensaje("oportunidad-feedback", "Oportunidad actualizada correctamente.", "success");
  }
});

// ---------- Editar / eliminar (clic en botones de las tarjetas) ----------
contenedorOportunidades.addEventListener("click", function (evento) {
  var boton = evento.target;

  if (boton.classList.contains("action-edit")) {
    var id = boton.getAttribute("data-id");
    var oportunidad = buscarPorId("oportunidades", id);

    if (oportunidad === null) {
      return;
    }

    idEnEdicion = oportunidad.id;
    document.getElementById("empresa").value = oportunidad.empresa;
    document.getElementById("puesto").value = oportunidad.puesto;
    document.getElementById("descripcion").value = oportunidad.descripcion;
    seleccionarPorTexto(document.getElementById("area-profesional"), oportunidad.areaProfesional);
    seleccionarPorTexto(document.getElementById("modalidad"), oportunidad.modalidad);
    document.getElementById("ubicacion").value = oportunidad.ubicacion;
    document.getElementById("fecha-publicacion").value = oportunidad.fechaPublicacion;
    document.getElementById("fecha-vencimiento").value = oportunidad.fechaVencimiento;
    document.getElementById("contacto").value = oportunidad.contacto;
    seleccionarPorTexto(document.getElementById("estado-oportunidad"), oportunidad.estado);

    btnGuardarOportunidad.textContent = "Guardar cambios";
    limpiarErroresFormulario(formOportunidad);
    formOportunidad.scrollIntoView({ behavior: "smooth" });
  }

  if (boton.classList.contains("action-delete")) {
    var idEliminar = boton.getAttribute("data-id");
    var confirmacion = confirm("¿Seguro que querés eliminar esta oportunidad?");

    if (confirmacion) {
      eliminarPorId("oportunidades", idEliminar);
      renderizarOportunidades();

      // Si se elimina la oportunidad que se estaba editando, volvemos al modo agregar.
      if (idEnEdicion === idEliminar) {
        volverAModoAgregar();
      }
    }
  }
});

// ---------- Buscar oportunidades (RF-24) ----------
formBuscar.addEventListener("submit", function (evento) {
  evento.preventDefault();
  buscarOportunidades();
});

// Cuando se limpian los filtros, volvemos a mostrar todas las oportunidades.
formBuscar.addEventListener("reset", function () {
  setTimeout(function () {
    renderizarOportunidades();
  }, 0);
});

function buscarOportunidades() {
  var campoEmpresa = document.getElementById("buscar-empresa").value.trim().toLowerCase();

  var selectArea = document.getElementById("buscar-area");
  var campoArea = "";
  if (selectArea.value !== "") {
    campoArea = selectArea.options[selectArea.selectedIndex].text.toLowerCase();
  }

  var selectModalidad = document.getElementById("buscar-modalidad");
  var campoModalidad = "";
  if (selectModalidad.value !== "") {
    campoModalidad = selectModalidad.options[selectModalidad.selectedIndex].text.toLowerCase();
  }

  var campoUbicacion = document.getElementById("buscar-ubicacion").value.trim().toLowerCase();

  var oportunidades = obtenerDatos("oportunidades");
  var resultado = [];

  for (var i = 0; i < oportunidades.length; i++) {
    var oportunidad = oportunidades[i];
    var coincide = true;

    if (campoEmpresa !== "" && oportunidad.empresa.toLowerCase().indexOf(campoEmpresa) === -1) {
      coincide = false;
    }
    if (campoArea !== "" && oportunidad.areaProfesional.toLowerCase().indexOf(campoArea) === -1) {
      coincide = false;
    }
    if (campoModalidad !== "" && oportunidad.modalidad.toLowerCase().indexOf(campoModalidad) === -1) {
      coincide = false;
    }
    if (campoUbicacion !== "" && oportunidad.ubicacion.toLowerCase().indexOf(campoUbicacion) === -1) {
      coincide = false;
    }

    if (coincide) {
      resultado.push(oportunidad);
    }
  }

  renderizarOportunidades(resultado);
}

// ---------- Carga inicial ----------
renderizarOportunidades();
