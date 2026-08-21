let sesion = protegerPagina("../Inicio de Sesión/pddw-2-inicio-sesion.html");

document.getElementById("header-nombre").textContent = sesion.nombreCompleto;
let etiquetasRol = { registro: "Registro", bienestar: "Bienestar Estudiantil", egresado: "Egresado" };
document.getElementById("header-rol").textContent = etiquetasRol[sesion.rol];
let iniciales = sesion.nombreCompleto.split(" ").map(function (p) { return p.charAt(0); }).slice(0, 2).join("").toUpperCase();
document.getElementById("header-avatar").textContent = iniciales;

let URL_SALIR = "../Pública informativa/index.html";

let btnCerrarSesion = document.getElementById("btn-cerrar-sesion");
let formComunicado = document.getElementById("form-comunicado");
let cuerpoTabla = document.getElementById("tabla-comunicados");
let btnGuardar = document.getElementById("btn-guardar-comunicado");

let campoTitulo = document.getElementById("titulo-comunicado");
let campoContenido = document.getElementById("contenido-comunicado");
let campoFecha = document.getElementById("fecha-comunicado");
let campoPublico = document.getElementById("publico-comunicado");

let idEnEdicion = null;

btnCerrarSesion.addEventListener("click", function () {
  cerrarSesion();
  window.location.href = URL_SALIR;
});

function renderizarTabla() {
  let comunicados = obtenerDatos("comunicados");
  cuerpoTabla.innerHTML = "";

  for (let i = 0; i < comunicados.length; i++) {
    let comunicado = comunicados[i];

    let contenidoCorto = comunicado.contenido;
    if (contenidoCorto.length > 80) {
      contenidoCorto = contenidoCorto.substring(0, 80) + "...";
    }

    let fila = document.createElement("tr");
    fila.innerHTML =
      "<td>" + comunicado.titulo + "</td>" +
      "<td>" + contenidoCorto + "</td>" +
      "<td>" + comunicado.fechaPublicacion + "</td>" +
      "<td>" + comunicado.publicoObjetivo + "</td>" +
      '<td class="table-actions">' +
      '<button class="action-edit" type="button" data-role="bienestar" data-id="' + comunicado.id + '">Editar</button>' +
      '<button class="action-delete" type="button" data-role="bienestar" data-id="' + comunicado.id + '">Eliminar</button>' +
      "</td>";

    cuerpoTabla.appendChild(fila);
  }

  mostrarSegunRol(sesion.rol);

  mostrarDestacado();
}

function mostrarDestacado() {
  let comunicados = obtenerDatos("comunicados");
  let panel = document.getElementById("panel-destacado");

  if (comunicados.length === 0) {
    panel.style.display = "none";
    return;
  }

  let destacado = comunicados[0];
  document.getElementById("destacado-titulo").textContent = destacado.titulo;
  document.getElementById("destacado-fecha").textContent = destacado.fechaPublicacion;
  document.getElementById("destacado-publico").textContent = destacado.publicoObjetivo;
  document.getElementById("destacado-contenido").textContent = destacado.contenido;
}

function volverAModoAgregar() {
  idEnEdicion = null;
  formComunicado.reset();
  btnGuardar.textContent = "Publicar comunicado";
}

limpiarErrorAlEscribir(formComunicado);

formComunicado.addEventListener("submit", function (evento) {
  evento.preventDefault();
  limpiarErroresFormulario(formComunicado);

  let formularioValido = true;

  if (esVacio(campoTitulo.value) || !esLargoMinimo(campoTitulo.value, 5)) {
    mostrarError(campoTitulo, "Ingresá un título de al menos 5 caracteres.");
    formularioValido = false;
  }

  if (esVacio(campoContenido.value) || !esLargoMinimo(campoContenido.value, 10)) {
    mostrarError(campoContenido, "Ingresá un contenido de al menos 10 caracteres.");
    formularioValido = false;
  }

  if (esVacio(campoFecha.value)) {
    mostrarError(campoFecha, "Seleccioná la fecha de publicación.");
    formularioValido = false;
  }

  if (esVacio(campoPublico.value)) {
    mostrarError(campoPublico, "Seleccioná el público objetivo.");
    formularioValido = false;
  }

  if (!formularioValido) {
    return;
  }

  let comunicados = obtenerDatos("comunicados");

  if (idEnEdicion === null) {
    
    comunicados.push({
      id: generarId("not"),
      titulo: campoTitulo.value.trim(),
      contenido: campoContenido.value.trim(),
      fechaPublicacion: campoFecha.value,
      publicoObjetivo: campoPublico.value
    });
    guardarDatos("comunicados", comunicados);
    renderizarTabla();
    formComunicado.reset();
    mostrarMensaje("comunicado-feedback", "Comunicado publicado correctamente.", "success");
  } else {
    
    for (let i = 0; i < comunicados.length; i++) {
      if (comunicados[i].id === idEnEdicion) {
        comunicados[i].titulo = campoTitulo.value.trim();
        comunicados[i].contenido = campoContenido.value.trim();
        comunicados[i].fechaPublicacion = campoFecha.value;
        comunicados[i].publicoObjetivo = campoPublico.value;
      }
    }
    guardarDatos("comunicados", comunicados);
    renderizarTabla();
    volverAModoAgregar();
    mostrarMensaje("comunicado-feedback", "Comunicado actualizado correctamente.", "success");
  }
});

cuerpoTabla.addEventListener("click", function (evento) {
  let boton = evento.target;

  if (boton.classList.contains("action-edit")) {
    let id = boton.getAttribute("data-id");
    let comunicado = buscarPorId("comunicados", id);

    if (comunicado === null) {
      return;
    }

    idEnEdicion = comunicado.id;
    campoTitulo.value = comunicado.titulo;
    campoContenido.value = comunicado.contenido;
    campoFecha.value = comunicado.fechaPublicacion;
    campoPublico.value = comunicado.publicoObjetivo;

    btnGuardar.textContent = "Guardar cambios";
    limpiarErroresFormulario(formComunicado);
    formComunicado.scrollIntoView({ behavior: "smooth" });
  }

  if (boton.classList.contains("action-delete")) {
    let idEliminar = boton.getAttribute("data-id");
    let confirmacion = confirm("¿Seguro que querés eliminar este comunicado?");

    if (confirmacion) {
      eliminarPorId("comunicados", idEliminar);
      renderizarTabla();

      if (idEnEdicion === idEliminar) {
        volverAModoAgregar();
      }
    }
  }
});

renderizarTabla();
