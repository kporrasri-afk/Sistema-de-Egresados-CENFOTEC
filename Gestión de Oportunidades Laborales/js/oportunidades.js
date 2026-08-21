let sesion = protegerPagina("../Inicio de Sesión/pddw-2-inicio-sesion.html");

document.getElementById("header-nombre").textContent = sesion.nombreCompleto;
let etiquetasRol = { registro: "Registro", bienestar: "Bienestar Estudiantil", egresado: "Egresado" };
document.getElementById("header-rol").textContent = etiquetasRol[sesion.rol];
let iniciales = sesion.nombreCompleto.split(" ").map(function (p) { return p.charAt(0); }).slice(0, 2).join("").toUpperCase();
document.getElementById("header-avatar").textContent = iniciales;

let URL_SALIR = "../Pública informativa/index.html";

let btnCerrarSesion = document.getElementById("btn-cerrar-sesion");
let formOportunidad = document.getElementById("form-oportunidad");
let btnGuardarOportunidad = document.getElementById("btn-guardar-oportunidad");
let contenedorOportunidades = document.getElementById("catalogo-oportunidades");
let formBuscar = document.getElementById("form-buscar-oportunidades");

let idEnEdicion = null;

btnCerrarSesion.addEventListener("click", function () {
  cerrarSesion();
  window.location.href = URL_SALIR;
});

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

function obtenerHrefContacto(contacto) {
  if (contacto.indexOf("@") !== -1) {
    return "mailto:" + contacto;
  }
  return contacto;
}

function renderizarOportunidades(lista) {
  if (lista === undefined) {
    lista = obtenerDatos("oportunidades");
  }

  contenedorOportunidades.innerHTML = "";

  if (lista.length === 0) {
    contenedorOportunidades.innerHTML = '<p class="empty-state">No se encontraron oportunidades.</p>';
    return;
  }

  for (let i = 0; i < lista.length; i++) {
    let oportunidad = lista[i];
    let claseBadge = obtenerClaseEstado(oportunidad.estado);
    let hrefContacto = obtenerHrefContacto(oportunidad.contacto);

    let tarjeta = document.createElement("article");
    tarjeta.className = "simple-card";
    tarjeta.innerHTML =
      '<span class="simple-card-icon" aria-hidden="true"><span class="material-symbols-outlined" aria-hidden="true">work</span></span>' +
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

  mostrarSegunRol(sesion.rol);
}

function volverAModoAgregar() {
  idEnEdicion = null;
  formOportunidad.reset();
  btnGuardarOportunidad.textContent = "Publicar oportunidad";
}

function seleccionarPorTexto(select, texto) {
  for (let i = 0; i < select.options.length; i++) {
    if (select.options[i].text === texto) {
      select.selectedIndex = i;
      return;
    }
  }
  select.selectedIndex = 0;
}

limpiarErrorAlEscribir(formOportunidad);

formOportunidad.addEventListener("submit", function (evento) {
  evento.preventDefault();
  limpiarErroresFormulario(formOportunidad);

  let campoEmpresa = document.getElementById("empresa");
  let campoPuesto = document.getElementById("puesto");
  let campoDescripcion = document.getElementById("descripcion");
  let campoArea = document.getElementById("area-profesional");
  let campoModalidad = document.getElementById("modalidad");
  let campoUbicacion = document.getElementById("ubicacion");
  let campoFechaPublicacion = document.getElementById("fecha-publicacion");
  let campoFechaVencimiento = document.getElementById("fecha-vencimiento");
  let campoContacto = document.getElementById("contacto");
  let campoEstado = document.getElementById("estado-oportunidad");
  let formularioValido = true;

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

  let areaTexto = campoArea.options[campoArea.selectedIndex].text;
  let modalidadTexto = campoModalidad.options[campoModalidad.selectedIndex].text;
  let estadoTexto = campoEstado.options[campoEstado.selectedIndex].text;

  let oportunidades = obtenerDatos("oportunidades");

  if (idEnEdicion === null) {
    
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
    
    for (let i = 0; i < oportunidades.length; i++) {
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

contenedorOportunidades.addEventListener("click", function (evento) {
  let boton = evento.target;

  if (boton.classList.contains("action-edit")) {
    let id = boton.getAttribute("data-id");
    let oportunidad = buscarPorId("oportunidades", id);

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
    let idEliminar = boton.getAttribute("data-id");
    let confirmacion = confirm("¿Seguro que querés eliminar esta oportunidad?");

    if (confirmacion) {
      eliminarPorId("oportunidades", idEliminar);
      renderizarOportunidades();

      if (idEnEdicion === idEliminar) {
        volverAModoAgregar();
      }
    }
  }
});

formBuscar.addEventListener("submit", function (evento) {
  evento.preventDefault();
  buscarOportunidades();
});

formBuscar.addEventListener("reset", function () {
  setTimeout(function () {
    renderizarOportunidades();
  }, 0);
});

function buscarOportunidades() {
  let campoEmpresa = document.getElementById("buscar-empresa").value.trim().toLowerCase();

  let selectArea = document.getElementById("buscar-area");
  let campoArea = "";
  if (selectArea.value !== "") {
    campoArea = selectArea.options[selectArea.selectedIndex].text.toLowerCase();
  }

  let selectModalidad = document.getElementById("buscar-modalidad");
  let campoModalidad = "";
  if (selectModalidad.value !== "") {
    campoModalidad = selectModalidad.options[selectModalidad.selectedIndex].text.toLowerCase();
  }

  let campoUbicacion = document.getElementById("buscar-ubicacion").value.trim().toLowerCase();

  let oportunidades = obtenerDatos("oportunidades");
  let resultado = [];

  for (let i = 0; i < oportunidades.length; i++) {
    let oportunidad = oportunidades[i];
    let coincide = true;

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

renderizarOportunidades();
