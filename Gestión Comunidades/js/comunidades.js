let sesion = protegerPagina("../Inicio de Sesión/pddw-2-inicio-sesion.html");

document.getElementById("header-nombre").textContent = sesion.nombreCompleto;
let etiquetasRol = { registro: "Registro", bienestar: "Bienestar Estudiantil", egresado: "Egresado" };
document.getElementById("header-rol").textContent = etiquetasRol[sesion.rol];
let iniciales = sesion.nombreCompleto.split(" ").map(function (p) { return p.charAt(0); }).slice(0, 2).join("").toUpperCase();
document.getElementById("header-avatar").textContent = iniciales;

let URL_SALIR = "../Pública informativa/index.html";

let btnCerrarSesion = document.getElementById("btn-cerrar-sesion");
let gridComunidades = document.getElementById("grid-comunidades");
let formComunidad = document.getElementById("form-comunidad");
let cuerpoTabla = document.getElementById("tabla-comunidades");
let btnGuardar = document.getElementById("btn-guardar-comunidad");

let gridMisComunidades = document.getElementById("mis-comunidades");
let vacioMisComunidades = document.getElementById("mis-comunidades-vacio");
let gridComunidadesEgresado = document.getElementById("grid-comunidades-egresado");

let dialogChat = document.getElementById("dialog-chat-comunidad");
let chatComunidadNombre = document.getElementById("chat-comunidad-nombre");
let chatMensajes = document.getElementById("chat-mensajes");
let btnCerrarChat = document.getElementById("btn-cerrar-chat");

let ICONO_COMUNIDAD = '<span class="material-symbols-outlined" aria-hidden="true">groups</span>';

let idEnEdicion = null;

btnCerrarSesion.addEventListener("click", function () {
  cerrarSesion();
  window.location.href = URL_SALIR;
});

function renderizarComunidades() {
  let comunidades = obtenerDatos("comunidades");
  gridComunidades.innerHTML = "";

  for (let i = 0; i < comunidades.length; i++) {
    let comunidad = comunidades[i];

    let tarjeta = document.createElement("article");
    tarjeta.className = "simple-card";
    tarjeta.style.setProperty("--card-accent", obtenerColorComunidad(comunidad.area));
    tarjeta.innerHTML =
      '<span class="simple-card-icon" aria-hidden="true">' + ICONO_COMUNIDAD + "</span>" +
      "<h3>" + comunidad.nombre + "</h3>" +
      '<p class="simple-card-tag">' + comunidad.area + "</p>" +
      "<p>" + comunidad.miembros + " miembros · " + comunidad.descripcion + "</p>";

    gridComunidades.appendChild(tarjeta);
  }
}

function renderizarTablaAdmin() {
  let comunidades = obtenerDatos("comunidades");
  cuerpoTabla.innerHTML = "";

  for (let i = 0; i < comunidades.length; i++) {
    let comunidad = comunidades[i];

    let fila = document.createElement("tr");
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

function volverAModoAgregar() {
  idEnEdicion = null;
  formComunidad.reset();
  btnGuardar.textContent = "Crear comunidad";
}

limpiarErrorAlEscribir(formComunidad);

formComunidad.addEventListener("submit", function (evento) {
  evento.preventDefault();
  limpiarErroresFormulario(formComunidad);

  let campoNombre = document.getElementById("nombre-comunidad");
  let campoArea = document.getElementById("area-comunidad");
  let campoDescripcion = document.getElementById("desc-comunidad");
  let formularioValido = true;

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

  let areaSeleccionada = campoArea.options[campoArea.selectedIndex].text;

  let comunidades = obtenerDatos("comunidades");

  if (idEnEdicion === null) {
    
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
    
    for (let i = 0; i < comunidades.length; i++) {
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

cuerpoTabla.addEventListener("click", function (evento) {
  let boton = evento.target;

  if (boton.classList.contains("action-edit")) {
    let id = boton.getAttribute("data-id");
    let comunidad = buscarPorId("comunidades", id);

    if (comunidad === null) {
      return;
    }

    idEnEdicion = comunidad.id;
    document.getElementById("nombre-comunidad").value = comunidad.nombre;
    document.getElementById("desc-comunidad").value = comunidad.descripcion;

    let campoArea = document.getElementById("area-comunidad");
    for (let i = 0; i < campoArea.options.length; i++) {
      if (campoArea.options[i].text === comunidad.area) {
        campoArea.selectedIndex = i;
      }
    }

    btnGuardar.textContent = "Guardar cambios";
    limpiarErroresFormulario(formComunidad);
  }

  if (boton.classList.contains("action-delete")) {
    let idEliminar = boton.getAttribute("data-id");
    let confirmacion = confirm("¿Seguro que querés eliminar esta comunidad?");

    if (confirmacion) {
      eliminarPorId("comunidades", idEliminar);
      renderizarComunidades();
      renderizarTablaAdmin();
      renderizarCatalogoEgresado();
      renderizarMisComunidades();

      if (idEnEdicion === idEliminar) {
        volverAModoAgregar();
      }
    }
  }
});

function obtenerMisMembresias() {
  let membresias = obtenerDatos("membresiasComunidades");
  let resultado = [];

  for (let i = 0; i < membresias.length; i++) {
    if (membresias[i].egresadoId === sesion.egresadoId) {
      resultado.push(membresias[i]);
    }
  }

  return resultado;
}

function perteneceAComunidad(comunidadId) {
  let membresias = obtenerMisMembresias();

  for (let i = 0; i < membresias.length; i++) {
    if (membresias[i].comunidadId === comunidadId) {
      return true;
    }
  }

  return false;
}

function renderizarMisComunidades() {
  if (!gridMisComunidades) {
    return;
  }

  let membresias = obtenerMisMembresias();
  gridMisComunidades.innerHTML = "";

  if (membresias.length === 0) {
    gridMisComunidades.hidden = true;
    vacioMisComunidades.hidden = false;
    return;
  }

  gridMisComunidades.hidden = false;
  vacioMisComunidades.hidden = true;

  for (let i = 0; i < membresias.length; i++) {
    let comunidad = buscarPorId("comunidades", membresias[i].comunidadId);

    if (comunidad === null) {
      continue;
    }

    let tarjeta = document.createElement("article");
    tarjeta.className = "simple-card";
    tarjeta.style.setProperty("--card-accent", obtenerColorComunidad(comunidad.area));
    tarjeta.innerHTML =
      '<span class="simple-card-icon" aria-hidden="true">' + ICONO_COMUNIDAD + "</span>" +
      "<h3>" + comunidad.nombre + "</h3>" +
      '<p class="simple-card-tag">' + comunidad.area + "</p>" +
      "<p>" + comunidad.descripcion + "</p>" +
      '<button type="button" class="btn btn-secondary btn-explorar-comunidad" data-id="' + comunidad.id + '">Explorar esta comunidad</button>';

    gridMisComunidades.appendChild(tarjeta);
  }
}

function renderizarCatalogoEgresado() {
  if (!gridComunidadesEgresado) {
    return;
  }

  let comunidades = obtenerDatos("comunidades");
  gridComunidadesEgresado.innerHTML = "";

  for (let i = 0; i < comunidades.length; i++) {
    let comunidad = comunidades[i];
    let esMiembro = perteneceAComunidad(comunidad.id);

    let boton = esMiembro
      ? '<button type="button" class="btn btn-outline" disabled>Ya sos miembro</button>'
      : '<button type="button" class="btn btn-primary btn-unirse-comunidad" data-id="' + comunidad.id + '">Unirse</button>';

    let tarjeta = document.createElement("article");
    tarjeta.className = "simple-card";
    tarjeta.style.setProperty("--card-accent", obtenerColorComunidad(comunidad.area));
    tarjeta.innerHTML =
      '<span class="simple-card-icon" aria-hidden="true">' + ICONO_COMUNIDAD + "</span>" +
      "<h3>" + comunidad.nombre + "</h3>" +
      '<p class="simple-card-tag">' + comunidad.area + "</p>" +
      "<p>" + comunidad.miembros + " miembros · " + comunidad.descripcion + "</p>" +
      boton;

    gridComunidadesEgresado.appendChild(tarjeta);
  }
}

if (gridComunidadesEgresado) {
  gridComunidadesEgresado.addEventListener("click", function (evento) {
    let boton = evento.target.closest(".btn-unirse-comunidad");

    if (!boton) {
      return;
    }

    let comunidadId = boton.getAttribute("data-id");

    if (perteneceAComunidad(comunidadId)) {
      return;
    }

    let membresias = obtenerDatos("membresiasComunidades");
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

if (gridMisComunidades) {
  gridMisComunidades.addEventListener("click", function (evento) {
    let boton = evento.target.closest(".btn-explorar-comunidad");

    if (!boton) {
      return;
    }

    let comunidad = buscarPorId("comunidades", boton.getAttribute("data-id"));

    if (comunidad === null) {
      return;
    }

    abrirChatComunidad(comunidad);
  });
}

let mensajesPorArea = {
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

let mensajesGenericos = [
  { nombre: "Equipo Bienestar", hora: "9:00 a.m.", texto: "Bienvenidos a la comunidad, compartan aquí sus dudas y recursos." },
  { nombre: "Sofía Araya", hora: "11:15 a.m.", texto: "Recuerden revisar el calendario de actividades de este mes." },
  { nombre: "Manuel Solano", hora: "2:40 p.m.", texto: "Buena información por acá, gracias por compartir." }
];

function obtenerMensajesComunidad(comunidad) {
  if (mensajesPorArea[comunidad.area]) {
    return mensajesPorArea[comunidad.area];
  }

  let areaTexto = comunidad.area.toLowerCase();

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

  let mensajes = obtenerMensajesComunidad(comunidad);
  chatMensajes.innerHTML = "";

  for (let i = 0; i < mensajes.length; i++) {
    let mensaje = mensajes[i];

    let fila = document.createElement("div");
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

renderizarComunidades();
renderizarTablaAdmin();
renderizarMisComunidades();
renderizarCatalogoEgresado();
