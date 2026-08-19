// comunidades.js
// Lógica de la página "Gestión de Comunidades": muestra el catálogo de
// comunidades activas para todos los roles, permite al rol Bienestar
// Estudiantil crear, editar y eliminar comunidades, y permite al rol
// Egresado unirse a comunidades y ver un chat quemado de cada una.
// Todo contra Local Storage: colecciones "comunidades" y
// "membresiasComunidades".

var sesion = protegerPagina("../Inicio de Sesión/pddw-2-inicio-sesion.html");

document.getElementById("header-nombre").textContent = sesion.nombreCompleto;
var etiquetasRol = { registro: "Registro", bienestar: "Bienestar Estudiantil", egresado: "Egresado" };
document.getElementById("header-rol").textContent = etiquetasRol[sesion.rol];
var iniciales = sesion.nombreCompleto.split(" ").map(function (p) { return p.charAt(0); }).slice(0, 2).join("").toUpperCase();
document.getElementById("header-avatar").textContent = iniciales;

var URL_SALIR = "../Pública informativa/Frontend/index.html";

var btnCerrarSesion = document.getElementById("btn-cerrar-sesion");
var gridComunidades = document.getElementById("grid-comunidades");
var formComunidad = document.getElementById("form-comunidad");
var cuerpoTabla = document.getElementById("tabla-comunidades");
var btnGuardar = document.getElementById("btn-guardar-comunidad");

// Elementos propios de la vista de Egresado
var gridMisComunidades = document.getElementById("mis-comunidades");
var vacioMisComunidades = document.getElementById("mis-comunidades-vacio");
var gridComunidadesEgresado = document.getElementById("grid-comunidades-egresado");

// Elementos del chat quemado
var dialogChat = document.getElementById("dialog-chat-comunidad");
var chatComunidadNombre = document.getElementById("chat-comunidad-nombre");
var chatMensajes = document.getElementById("chat-mensajes");
var btnCerrarChat = document.getElementById("btn-cerrar-chat");

// Icono reutilizable para las tarjetas de comunidad (grupo de personas)
var ICONO_COMUNIDAD = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 5 18.5V20"/><circle cx="9.5" cy="8.5" r="3.5"/><path d="M19 20v-1.5a3.5 3.5 0 0 0-2.5-3.36"/><path d="M14 5.13a3.5 3.5 0 0 1 0 6.74"/></svg>';

// Guarda el id de la comunidad que se está editando. Si es null, el
// formulario está en modo "agregar nueva comunidad".
var idEnEdicion = null;

// ---------- Cerrar sesión ----------
btnCerrarSesion.addEventListener("click", function () {
  cerrarSesion();
  window.location.href = URL_SALIR;
});

// ---------- Catálogo "Comunidades activas" (Registro / Bienestar) ----------
function renderizarComunidades() {
  var comunidades = obtenerDatos("comunidades");
  gridComunidades.innerHTML = "";

  for (var i = 0; i < comunidades.length; i++) {
    var comunidad = comunidades[i];

    var tarjeta = document.createElement("article");
    tarjeta.className = "simple-card";
    tarjeta.innerHTML =
      '<span class="simple-card-icon" aria-hidden="true">' + ICONO_COMUNIDAD + "</span>" +
      "<h3>" + comunidad.nombre + "</h3>" +
      '<p class="simple-card-tag">' + comunidad.area + "</p>" +
      "<p>" + comunidad.miembros + " miembros · " + comunidad.descripcion + "</p>";

    gridComunidades.appendChild(tarjeta);
  }
}

// ---------- Tabla admin "Comunidades registradas" ----------
function renderizarTablaAdmin() {
  var comunidades = obtenerDatos("comunidades");
  cuerpoTabla.innerHTML = "";

  for (var i = 0; i < comunidades.length; i++) {
    var comunidad = comunidades[i];

    var fila = document.createElement("tr");
    fila.innerHTML =
      "<td>" + comunidad.nombre + "</td>" +
      "<td>" + comunidad.area + "</td>" +
      "<td>" + comunidad.miembros + "</td>" +
      '<td class="table-actions">' +
      '<button class="action-edit" type="button" data-id="' + comunidad.id + '">Editar</button>' +
      '<button class="action-delete" type="button" data-id="' + comunidad.id + '">Eliminar</button>' +
      "</td>";

    cuerpoTabla.appendChild(fila);
  }
}

// ---------- Volver al modo "agregar" ----------
function volverAModoAgregar() {
  idEnEdicion = null;
  formComunidad.reset();
  btnGuardar.textContent = "Crear comunidad";
}

// ---------- Agregar / editar comunidad ----------
limpiarErrorAlEscribir(formComunidad);

formComunidad.addEventListener("submit", function (evento) {
  evento.preventDefault();
  limpiarErroresFormulario(formComunidad);

  var campoNombre = document.getElementById("nombre-comunidad");
  var campoArea = document.getElementById("area-comunidad");
  var campoDescripcion = document.getElementById("desc-comunidad");
  var formularioValido = true;

  if (!esLargoMinimo(campoNombre.value, 3)) {
    mostrarError(campoNombre, "Ingresá un nombre de al menos 3 caracteres.");
    formularioValido = false;
  }

  if (esVacio(campoArea.value)) {
    mostrarError(campoArea, "Seleccioná un área de interés.");
    formularioValido = false;
  }

  if (esVacio(campoDescripcion.value)) {
    mostrarError(campoDescripcion, "Ingresá una descripción para la comunidad.");
    formularioValido = false;
  }

  if (!formularioValido) {
    mostrarMensaje("comunidad-feedback", "Revisá los campos marcados en rojo.", "error");
    return;
  }

  // Guardamos el texto del área seleccionada (no el valor interno del select)
  var areaSeleccionada = campoArea.options[campoArea.selectedIndex].text;

  var comunidades = obtenerDatos("comunidades");

  if (idEnEdicion === null) {
    // Modo agregar: creamos una comunidad nueva, empieza con cero miembros.
    comunidades.push({
      id: generarId("com"),
      nombre: campoNombre.value.trim(),
      area: areaSeleccionada,
      descripcion: campoDescripcion.value.trim(),
      miembros: 0
    });
    guardarDatos("comunidades", comunidades);
    renderizarComunidades();
    renderizarTablaAdmin();
    renderizarCatalogoEgresado();
    formComunidad.reset();
    mostrarMensaje("comunidad-feedback", "Comunidad creada correctamente.", "success");
  } else {
    // Modo edición: actualizamos la comunidad existente (no tocamos miembros).
    for (var i = 0; i < comunidades.length; i++) {
      if (comunidades[i].id === idEnEdicion) {
        comunidades[i].nombre = campoNombre.value.trim();
        comunidades[i].area = areaSeleccionada;
        comunidades[i].descripcion = campoDescripcion.value.trim();
      }
    }
    guardarDatos("comunidades", comunidades);
    renderizarComunidades();
    renderizarTablaAdmin();
    renderizarCatalogoEgresado();
    renderizarMisComunidades();
    volverAModoAgregar();
    mostrarMensaje("comunidad-feedback", "Comunidad actualizada correctamente.", "success");
  }
});

// ---------- Editar / eliminar (clic en botones de la tabla) ----------
cuerpoTabla.addEventListener("click", function (evento) {
  var boton = evento.target;

  if (boton.classList.contains("action-edit")) {
    var id = boton.getAttribute("data-id");
    var comunidad = buscarPorId("comunidades", id);

    if (comunidad === null) {
      return;
    }

    idEnEdicion = comunidad.id;
    document.getElementById("nombre-comunidad").value = comunidad.nombre;
    document.getElementById("desc-comunidad").value = comunidad.descripcion;

    // Buscamos la opción del select cuyo texto coincida con el área guardada.
    var campoArea = document.getElementById("area-comunidad");
    for (var i = 0; i < campoArea.options.length; i++) {
      if (campoArea.options[i].text === comunidad.area) {
        campoArea.selectedIndex = i;
      }
    }

    btnGuardar.textContent = "Guardar cambios";
    limpiarErroresFormulario(formComunidad);
  }

  if (boton.classList.contains("action-delete")) {
    var idEliminar = boton.getAttribute("data-id");
    var confirmacion = confirm("¿Seguro que querés eliminar esta comunidad?");

    if (confirmacion) {
      eliminarPorId("comunidades", idEliminar);
      renderizarComunidades();
      renderizarTablaAdmin();
      renderizarCatalogoEgresado();
      renderizarMisComunidades();

      // Si se elimina la comunidad que se estaba editando, volvemos al modo agregar.
      if (idEnEdicion === idEliminar) {
        volverAModoAgregar();
      }
    }
  }
});

// =====================================================================
// ---------- Rol Egresado: mis comunidades + catálogo con "Unirse" ----------
// =====================================================================

// Todas las membresías del egresado que tiene la sesión activa.
function obtenerMisMembresias() {
  var membresias = obtenerDatos("membresiasComunidades");
  var resultado = [];

  for (var i = 0; i < membresias.length; i++) {
    if (membresias[i].egresadoId === sesion.egresadoId) {
      resultado.push(membresias[i]);
    }
  }

  return resultado;
}

function perteneceAComunidad(comunidadId) {
  var membresias = obtenerMisMembresias();

  for (var i = 0; i < membresias.length; i++) {
    if (membresias[i].comunidadId === comunidadId) {
      return true;
    }
  }

  return false;
}

// ---------- "Comunidades a las que perteneces" ----------
function renderizarMisComunidades() {
  if (!gridMisComunidades) {
    return;
  }

  var membresias = obtenerMisMembresias();
  gridMisComunidades.innerHTML = "";

  if (membresias.length === 0) {
    gridMisComunidades.hidden = true;
    vacioMisComunidades.hidden = false;
    return;
  }

  gridMisComunidades.hidden = false;
  vacioMisComunidades.hidden = true;

  for (var i = 0; i < membresias.length; i++) {
    var comunidad = buscarPorId("comunidades", membresias[i].comunidadId);

    if (comunidad === null) {
      continue;
    }

    var tarjeta = document.createElement("article");
    tarjeta.className = "simple-card";
    tarjeta.innerHTML =
      '<span class="simple-card-icon" aria-hidden="true">' + ICONO_COMUNIDAD + "</span>" +
      "<h3>" + comunidad.nombre + "</h3>" +
      '<p class="simple-card-tag">' + comunidad.area + "</p>" +
      "<p>" + comunidad.descripcion + "</p>" +
      '<button type="button" class="btn btn-secondary btn-explorar-comunidad" data-id="' + comunidad.id + '">Explorar esta comunidad</button>';

    gridMisComunidades.appendChild(tarjeta);
  }
}

// ---------- Catálogo completo con botón "Unirse" ----------
function renderizarCatalogoEgresado() {
  if (!gridComunidadesEgresado) {
    return;
  }

  var comunidades = obtenerDatos("comunidades");
  gridComunidadesEgresado.innerHTML = "";

  for (var i = 0; i < comunidades.length; i++) {
    var comunidad = comunidades[i];
    var esMiembro = perteneceAComunidad(comunidad.id);

    var boton = esMiembro
      ? '<button type="button" class="btn btn-outline" disabled>Ya sos miembro</button>'
      : '<button type="button" class="btn btn-primary btn-unirse-comunidad" data-id="' + comunidad.id + '">Unirse</button>';

    var tarjeta = document.createElement("article");
    tarjeta.className = "simple-card";
    tarjeta.innerHTML =
      '<span class="simple-card-icon" aria-hidden="true">' + ICONO_COMUNIDAD + "</span>" +
      "<h3>" + comunidad.nombre + "</h3>" +
      '<p class="simple-card-tag">' + comunidad.area + "</p>" +
      "<p>" + comunidad.miembros + " miembros · " + comunidad.descripcion + "</p>" +
      boton;

    gridComunidadesEgresado.appendChild(tarjeta);
  }
}

// ---------- Clic en "Unirse" del catálogo de Egresado ----------
if (gridComunidadesEgresado) {
  gridComunidadesEgresado.addEventListener("click", function (evento) {
    var boton = evento.target.closest(".btn-unirse-comunidad");

    if (!boton) {
      return;
    }

    var comunidadId = boton.getAttribute("data-id");

    // Ya es miembro: no hacemos nada (el botón ni siquiera debería aparecer).
    if (perteneceAComunidad(comunidadId)) {
      return;
    }

    var membresias = obtenerDatos("membresiasComunidades");
    membresias.push({
      id: generarId("mem"),
      egresadoId: sesion.egresadoId,
      comunidadId: comunidadId
    });
    guardarDatos("membresiasComunidades", membresias);

    renderizarCatalogoEgresado();
    renderizarMisComunidades();
  });
}

// ---------- Clic en "Explorar esta comunidad" ----------
if (gridMisComunidades) {
  gridMisComunidades.addEventListener("click", function (evento) {
    var boton = evento.target.closest(".btn-explorar-comunidad");

    if (!boton) {
      return;
    }

    var comunidad = buscarPorId("comunidades", boton.getAttribute("data-id"));

    if (comunidad === null) {
      return;
    }

    abrirChatComunidad(comunidad);
  });
}

// =====================================================================
// ---------- Chat quemado por comunidad (contenido fijo por área) ----------
// =====================================================================

var mensajesPorArea = {
  "Ciberseguridad": [
    { nombre: "Diego Alfaro", hora: "9:12 a.m.", texto: "Compartiendo el taller de Pentesting Web este sábado, cupos limitados." },
    { nombre: "Valeria Mora", hora: "10:47 a.m.", texto: "Nueva vacante remota de Analista SOC en una fintech, quien esté interesado que me escriba." },
    { nombre: "Kenneth Vargas", hora: "1:05 p.m.", texto: "¿Alguien va a la charla de OWASP Top 10 el jueves? Armemos grupo." }
  ],
  "IA/Data": [
    { nombre: "Fabiola Chinchilla", hora: "8:40 a.m.", texto: "Reunión mensual del grupo de estudio de Machine Learning este viernes a las 6pm." },
    { nombre: "Andrés Salas", hora: "11:22 a.m.", texto: "Está abierta una posición de Data Analyst Jr en una startup local, aplico el link en el canal." },
    { nombre: "Melissa Rojas", hora: "2:15 p.m.", texto: "Recomiendo el paper que vimos la sesión pasada sobre modelos de lenguaje, se los dejo." }
  ],
  "Desarrollo Web": [
    { nombre: "Josué Fernández", hora: "9:05 a.m.", texto: "Workshop gratuito de React avanzado el próximo miércoles, alguien se anota conmigo." },
    { nombre: "Paola Jiménez", hora: "12:30 p.m.", texto: "Buscan Frontend Developer semi-senior remoto, buen paquete." },
    { nombre: "Luis Herrera", hora: "3:48 p.m.", texto: "Compartan sus portafolios que estoy armando una lista para un cliente que necesita freelancers." }
  ],
  "Emprendimiento": [
    { nombre: "Camila Solís", hora: "10:00 a.m.", texto: "Demo day de la incubadora CENFOTEC este mes, vengan a ver los proyectos." },
    { nombre: "Rodrigo Castro", hora: "11:50 a.m.", texto: "Busco cofundador técnico para un proyecto de fintech, hablamos por acá." },
    { nombre: "Natalia Quesada", hora: "4:20 p.m.", texto: "Taller de pitch y levantamiento de capital la próxima semana, se los recomiendo mucho." }
  ]
};

// Mensajes genéricos para comunidades cuya área no coincide con ninguna
// de las anteriores (por ejemplo, comunidades creadas con área "Otra").
var mensajesGenericos = [
  { nombre: "Equipo Bienestar", hora: "9:00 a.m.", texto: "Bienvenidos a la comunidad, compartan aquí sus dudas y recursos." },
  { nombre: "Sofía Araya", hora: "11:15 a.m.", texto: "Recuerden revisar el calendario de actividades de este mes." },
  { nombre: "Manuel Solano", hora: "2:40 p.m.", texto: "Buena información por acá, gracias por compartir." }
];

// Elige el set de mensajes según el área de la comunidad. Primero intenta
// una coincidencia exacta (las 4 comunidades sembradas) y si no, busca
// palabras clave (para comunidades creadas a mano por Bienestar).
function obtenerMensajesComunidad(comunidad) {
  if (mensajesPorArea[comunidad.area]) {
    return mensajesPorArea[comunidad.area];
  }

  var areaTexto = comunidad.area.toLowerCase();

  if (areaTexto.indexOf("ciberseguridad") !== -1) {
    return mensajesPorArea["Ciberseguridad"];
  }
  if (areaTexto.indexOf("data") !== -1 || areaTexto.indexOf("inteligencia artificial") !== -1) {
    return mensajesPorArea["IA/Data"];
  }
  if (areaTexto.indexOf("web") !== -1) {
    return mensajesPorArea["Desarrollo Web"];
  }
  if (areaTexto.indexOf("emprend") !== -1) {
    return mensajesPorArea["Emprendimiento"];
  }

  return mensajesGenericos;
}

function inicialesDe(nombre) {
  return nombre.split(" ").map(function (p) { return p.charAt(0); }).slice(0, 2).join("").toUpperCase();
}

function abrirChatComunidad(comunidad) {
  chatComunidadNombre.textContent = comunidad.nombre;

  var mensajes = obtenerMensajesComunidad(comunidad);
  chatMensajes.innerHTML = "";

  for (var i = 0; i < mensajes.length; i++) {
    var mensaje = mensajes[i];

    var fila = document.createElement("div");
    fila.className = "chat-message";
    fila.innerHTML =
      '<span class="chat-avatar">' + inicialesDe(mensaje.nombre) + "</span>" +
      '<div class="chat-message-body">' +
      '<div class="chat-message-head"><span class="chat-message-name">' + mensaje.nombre + '</span><span class="chat-message-time">' + mensaje.hora + "</span></div>" +
      '<p class="chat-message-text">' + mensaje.texto + "</p>" +
      "</div>";

    chatMensajes.appendChild(fila);
  }

  if (typeof dialogChat.showModal === "function") {
    dialogChat.showModal();
  } else {
    dialogChat.setAttribute("open", "true");
  }
}

if (btnCerrarChat) {
  btnCerrarChat.addEventListener("click", function () {
    dialogChat.close();
  });
}

// ---------- Carga inicial ----------
renderizarComunidades();
renderizarTablaAdmin();
renderizarMisComunidades();
renderizarCatalogoEgresado();
