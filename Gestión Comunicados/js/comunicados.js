// comunicados.js
// Lógica propia de la página "Gestión de Comunicados": listar, crear,
// editar y eliminar comunicados institucionales usando Local Storage.
// Cualquier rol puede consultar la tabla, pero solo Bienestar puede
// redactar, editar o eliminar comunicados.

var sesion = protegerPagina("../Inicio de Sesión/pddw-2-inicio-sesion.html");

document.getElementById("header-nombre").textContent = sesion.nombreCompleto;
var etiquetasRol = { registro: "Registro", bienestar: "Bienestar Estudiantil", egresado: "Egresado" };
document.getElementById("header-rol").textContent = etiquetasRol[sesion.rol];
var iniciales = sesion.nombreCompleto.split(" ").map(function (p) { return p.charAt(0); }).slice(0, 2).join("").toUpperCase();
document.getElementById("header-avatar").textContent = iniciales;

var URL_SALIR = "../Pública informativa/Frontend/index.html";

var btnCerrarSesion = document.getElementById("btn-cerrar-sesion");
var formComunicado = document.getElementById("form-comunicado");
var cuerpoTabla = document.getElementById("tabla-comunicados");
var btnGuardar = document.getElementById("btn-guardar-comunicado");

var campoTitulo = document.getElementById("titulo-comunicado");
var campoContenido = document.getElementById("contenido-comunicado");
var campoFecha = document.getElementById("fecha-comunicado");
var campoPublico = document.getElementById("publico-comunicado");

// Guarda el id del comunicado que se está editando. Si es null, el
// formulario está en modo "agregar nuevo comunicado".
var idEnEdicion = null;

// ---------- Cerrar sesión ----------
btnCerrarSesion.addEventListener("click", function () {
  cerrarSesion();
  window.location.href = URL_SALIR;
});

// ---------- Renderizar la tabla de comunicados ----------
function renderizarTabla() {
  var comunicados = obtenerDatos("comunicados");
  cuerpoTabla.innerHTML = "";

  for (var i = 0; i < comunicados.length; i++) {
    var comunicado = comunicados[i];

    // Recortamos el contenido para que la celda no quede muy ancha.
    var contenidoCorto = comunicado.contenido;
    if (contenidoCorto.length > 80) {
      contenidoCorto = contenidoCorto.substring(0, 80) + "...";
    }

    var fila = document.createElement("tr");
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

  // Los botones de la tabla se acaban de crear, hay que aplicar de
  // nuevo el filtro por rol para que solo Bienestar los vea.
  mostrarSegunRol(sesion.rol);

  mostrarDestacado();
}

// ---------- Panel de comunicado destacado (columna derecha) ----------
function mostrarDestacado() {
  var comunicados = obtenerDatos("comunicados");
  var panel = document.getElementById("panel-destacado");

  if (comunicados.length === 0) {
    panel.style.display = "none";
    return;
  }

  var destacado = comunicados[0];
  document.getElementById("destacado-titulo").textContent = destacado.titulo;
  document.getElementById("destacado-fecha").textContent = destacado.fechaPublicacion;
  document.getElementById("destacado-publico").textContent = destacado.publicoObjetivo;
  document.getElementById("destacado-contenido").textContent = destacado.contenido;
}

// ---------- Volver al modo "agregar" ----------
function volverAModoAgregar() {
  idEnEdicion = null;
  formComunicado.reset();
  btnGuardar.textContent = "Publicar comunicado";
}

// ---------- Agregar / editar comunicado ----------
limpiarErrorAlEscribir(formComunicado);

formComunicado.addEventListener("submit", function (evento) {
  evento.preventDefault();
  limpiarErroresFormulario(formComunicado);

  var formularioValido = true;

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

  var comunicados = obtenerDatos("comunicados");

  if (idEnEdicion === null) {
    // Modo agregar: creamos un comunicado nuevo.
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
    // Modo edición: actualizamos el comunicado existente.
    for (var i = 0; i < comunicados.length; i++) {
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

// ---------- Editar / eliminar (clic en botones de la tabla) ----------
cuerpoTabla.addEventListener("click", function (evento) {
  var boton = evento.target;

  if (boton.classList.contains("action-edit")) {
    var id = boton.getAttribute("data-id");
    var comunicado = buscarPorId("comunicados", id);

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
    var idEliminar = boton.getAttribute("data-id");
    var confirmacion = confirm("¿Seguro que querés eliminar este comunicado?");

    if (confirmacion) {
      eliminarPorId("comunicados", idEliminar);
      renderizarTabla();

      // Si se elimina el comunicado que se estaba editando, volvemos al modo agregar.
      if (idEnEdicion === idEliminar) {
        volverAModoAgregar();
      }
    }
  }
});

// ---------- Carga inicial ----------
renderizarTabla();
