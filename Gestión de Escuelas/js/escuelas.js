// escuelas.js
// Lógica de la página "Gestión de Escuelas Académicas" (RF-06).
// Permite agregar, editar, eliminar y listar escuelas usando Local Storage.

var sesion = protegerPagina("../Inicio de Sesión/pddw-2-inicio-sesion.html");

document.getElementById("header-nombre").textContent = sesion.nombreCompleto;
var etiquetasRol = { registro: "Registro", bienestar: "Bienestar Estudiantil", egresado: "Egresado" };
document.getElementById("header-rol").textContent = etiquetasRol[sesion.rol];
var iniciales = sesion.nombreCompleto.split(" ").map(function (p) { return p.charAt(0); }).slice(0, 2).join("").toUpperCase();
document.getElementById("header-avatar").textContent = iniciales;

var formEscuela = document.getElementById("form-escuela");
var campoNombre = document.getElementById("nombre-escuela");
var campoSigla = document.getElementById("sigla-escuela");
var campoDescripcion = document.getElementById("descripcion-escuela");
var tituloForm = document.getElementById("titulo-form-escuela");
var botonGuardar = document.getElementById("btn-guardar-escuela");
var cuerpoTabla = document.getElementById("cuerpo-tabla-escuelas");
var botonCerrarSesion = document.getElementById("btn-cerrar-sesion");

// Guarda el id de la escuela que se está editando. Si es null, el
// formulario está en modo "agregar".
var idEnEdicion = null;

// Botón "Cerrar sesión" del header
if (botonCerrarSesion) {
  botonCerrarSesion.addEventListener("click", function () {
    cerrarSesion();
    window.location.href = "../Pública informativa/Frontend/index.html";
  });
}

limpiarErrorAlEscribir(formEscuela);
renderizarTabla();

// Vuelve a dibujar la tabla completa a partir de Local Storage
function renderizarTabla() {
  var escuelas = obtenerDatos("escuelas");
  var carreras = obtenerDatos("carreras");

  cuerpoTabla.innerHTML = "";

  for (var i = 0; i < escuelas.length; i++) {
    var escuela = escuelas[i];
    var totalCarreras = contarCarrerasDeEscuela(carreras, escuela.id);

    var fila = document.createElement("tr");

    var celdaNombre = document.createElement("td");
    celdaNombre.textContent = escuela.nombre;

    var celdaSigla = document.createElement("td");
    var etiqueta = document.createElement("span");
    etiqueta.className = "school-tag " + obtenerClaseTag(escuela.sigla);
    etiqueta.textContent = escuela.sigla;
    celdaSigla.appendChild(etiqueta);

    var celdaCarreras = document.createElement("td");
    celdaCarreras.textContent = totalCarreras;

    var celdaAcciones = document.createElement("td");
    celdaAcciones.className = "table-actions";

    var botonEditar = document.createElement("button");
    botonEditar.type = "button";
    botonEditar.className = "action-edit";
    botonEditar.textContent = "Editar";
    botonEditar.setAttribute("data-id", escuela.id);
    botonEditar.addEventListener("click", function (evento) {
      var id = evento.target.getAttribute("data-id");
      cargarEscuelaEnFormulario(id);
    });

    var botonEliminar = document.createElement("button");
    botonEliminar.type = "button";
    botonEliminar.className = "action-delete";
    botonEliminar.textContent = "Eliminar";
    botonEliminar.setAttribute("data-id", escuela.id);
    botonEliminar.addEventListener("click", function (evento) {
      var id = evento.target.getAttribute("data-id");
      eliminarEscuela(id);
    });

    celdaAcciones.appendChild(botonEditar);
    celdaAcciones.appendChild(botonEliminar);

    fila.appendChild(celdaNombre);
    fila.appendChild(celdaSigla);
    fila.appendChild(celdaCarreras);
    fila.appendChild(celdaAcciones);

    cuerpoTabla.appendChild(fila);
  }
}

// Cuenta cuántas carreras de la lista pertenecen a una escuela
function contarCarrerasDeEscuela(carreras, escuelaId) {
  var total = 0;
  for (var i = 0; i < carreras.length; i++) {
    if (carreras[i].escuelaId === escuelaId) {
      total = total + 1;
    }
  }
  return total;
}

// Decide el color del "chip" de la sigla. Las escuelas nuevas que no
// sean SOFT/CYBER/ISYS usan un color genérico.
function obtenerClaseTag(sigla) {
  var siglaMayus = sigla.toUpperCase();

  if (siglaMayus === "SOFT") {
    return "school-tag--soft";
  }
  if (siglaMayus === "CYBER") {
    return "school-tag--cyber";
  }
  if (siglaMayus === "ISYS") {
    return "school-tag--isys";
  }
  return "school-tag--otro";
}

// Envío del formulario: agrega una escuela nueva o guarda cambios
formEscuela.addEventListener("submit", function (evento) {
  evento.preventDefault();
  limpiarErroresFormulario(formEscuela);

  var nombre = campoNombre.value;
  var sigla = campoSigla.value;
  var descripcion = campoDescripcion.value;
  var esValido = true;

  if (esVacio(nombre)) {
    mostrarError(campoNombre, "El nombre de la escuela es obligatorio.");
    esValido = false;
  }

  if (esVacio(sigla)) {
    mostrarError(campoSigla, "La sigla es obligatoria.");
    esValido = false;
  }

  if (!esValido) {
    mostrarMensaje("escuela-feedback", "Revisá los campos marcados en rojo.", "error");
    return;
  }

  var escuelas = obtenerDatos("escuelas");

  if (idEnEdicion === null) {
    // Modo agregar: se crea un registro nuevo
    var escuelaNueva = {
      id: generarId("esc"),
      nombre: nombre.trim(),
      sigla: sigla.trim(),
      descripcion: descripcion.trim()
    };
    escuelas.push(escuelaNueva);
    guardarDatos("escuelas", escuelas);
    mostrarMensaje("escuela-feedback", "Escuela agregada correctamente.", "success");
  } else {
    // Modo edición: se actualiza el registro existente
    for (var i = 0; i < escuelas.length; i++) {
      if (escuelas[i].id === idEnEdicion) {
        escuelas[i].nombre = nombre.trim();
        escuelas[i].sigla = sigla.trim();
        escuelas[i].descripcion = descripcion.trim();
      }
    }
    guardarDatos("escuelas", escuelas);
    mostrarMensaje("escuela-feedback", "Cambios guardados correctamente.", "success");
    salirModoEdicion();
  }

  formEscuela.reset();
  renderizarTabla();
});

// El botón "Cancelar" también saca al formulario del modo edición
formEscuela.addEventListener("reset", function () {
  salirModoEdicion();
  limpiarErroresFormulario(formEscuela);
});

// Carga los datos de una escuela en el formulario para editarla
function cargarEscuelaEnFormulario(id) {
  var escuela = buscarPorId("escuelas", id);
  if (escuela === null) {
    return;
  }

  campoNombre.value = escuela.nombre;
  campoSigla.value = escuela.sigla;
  campoDescripcion.value = escuela.descripcion;

  idEnEdicion = escuela.id;
  tituloForm.textContent = "Editar escuela";
  botonGuardar.textContent = "Guardar cambios";

  limpiarErroresFormulario(formEscuela);
}

// Regresa el formulario al modo "agregar nueva escuela"
function salirModoEdicion() {
  idEnEdicion = null;
  tituloForm.textContent = "Agregar nueva escuela";
  botonGuardar.textContent = "Guardar escuela";
}

// Elimina una escuela, siempre que no tenga carreras asociadas
function eliminarEscuela(id) {
  var confirmar = confirm("¿Eliminar esta escuela?");
  if (!confirmar) {
    return;
  }

  var carreras = obtenerDatos("carreras");
  var tieneCarreras = false;

  for (var i = 0; i < carreras.length; i++) {
    if (carreras[i].escuelaId === id) {
      tieneCarreras = true;
    }
  }

  if (tieneCarreras) {
    alert("No se puede eliminar esta escuela porque tiene carreras asociadas.");
    return;
  }

  eliminarPorId("escuelas", id);

  if (idEnEdicion === id) {
    formEscuela.reset();
  }

  renderizarTabla();
}
