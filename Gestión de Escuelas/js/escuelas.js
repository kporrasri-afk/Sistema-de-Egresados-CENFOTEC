let sesion = protegerPagina("../Inicio de Sesión/pddw-2-inicio-sesion.html");

document.getElementById("header-nombre").textContent = sesion.nombreCompleto;
let etiquetasRol = { registro: "Registro", bienestar: "Bienestar Estudiantil", egresado: "Egresado" };
document.getElementById("header-rol").textContent = etiquetasRol[sesion.rol];
let iniciales = sesion.nombreCompleto.split(" ").map(function (p) { return p.charAt(0); }).slice(0, 2).join("").toUpperCase();
document.getElementById("header-avatar").textContent = iniciales;

let formEscuela = document.getElementById("form-escuela");
let campoNombre = document.getElementById("nombre-escuela");
let campoSigla = document.getElementById("sigla-escuela");
let campoDescripcion = document.getElementById("descripcion-escuela");
let tituloForm = document.getElementById("titulo-form-escuela");
let botonGuardar = document.getElementById("btn-guardar-escuela");
let cuerpoTabla = document.getElementById("cuerpo-tabla-escuelas");
let botonCerrarSesion = document.getElementById("btn-cerrar-sesion");

let idEnEdicion = null;

if (botonCerrarSesion) {
  botonCerrarSesion.addEventListener("click", function () {
    cerrarSesion();
    window.location.href = "../Pública informativa/index.html";
  });
}

limpiarErrorAlEscribir(formEscuela);
renderizarTabla();

function renderizarTabla() {
  let escuelas = obtenerDatos("escuelas");
  let carreras = obtenerDatos("carreras");

  cuerpoTabla.innerHTML = "";

  for (let i = 0; i < escuelas.length; i++) {
    let escuela = escuelas[i];
    let totalCarreras = contarCarrerasDeEscuela(carreras, escuela.id);

    let fila = document.createElement("tr");

    let celdaNombre = document.createElement("td");
    celdaNombre.textContent = escuela.nombre;

    let celdaSigla = document.createElement("td");
    let etiqueta = document.createElement("span");
    etiqueta.className = "school-tag " + obtenerClaseTag(escuela.sigla);
    etiqueta.textContent = escuela.sigla;
    celdaSigla.appendChild(etiqueta);

    let celdaCarreras = document.createElement("td");
    celdaCarreras.textContent = totalCarreras;

    let celdaAcciones = document.createElement("td");
    celdaAcciones.className = "table-actions";

    let botonEditar = document.createElement("button");
    botonEditar.type = "button";
    botonEditar.className = "action-edit";
    botonEditar.textContent = "Editar";
    botonEditar.setAttribute("data-id", escuela.id);
    botonEditar.addEventListener("click", function (evento) {
      let id = evento.target.getAttribute("data-id");
      cargarEscuelaEnFormulario(id);
    });

    let botonEliminar = document.createElement("button");
    botonEliminar.type = "button";
    botonEliminar.className = "action-delete";
    botonEliminar.textContent = "Eliminar";
    botonEliminar.setAttribute("data-id", escuela.id);
    botonEliminar.addEventListener("click", function (evento) {
      let id = evento.target.getAttribute("data-id");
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

function contarCarrerasDeEscuela(carreras, escuelaId) {
  let total = 0;
  for (let i = 0; i < carreras.length; i++) {
    if (carreras[i].escuelaId === escuelaId) {
      total = total + 1;
    }
  }
  return total;
}

function obtenerClaseTag(sigla) {
  let siglaMayus = sigla.toUpperCase();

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

formEscuela.addEventListener("submit", function (evento) {
  evento.preventDefault();
  limpiarErroresFormulario(formEscuela);

  let nombre = campoNombre.value;
  let sigla = campoSigla.value;
  let descripcion = campoDescripcion.value;
  let esValido = true;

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

  let escuelas = obtenerDatos("escuelas");

  if (idEnEdicion === null) {
    
    let escuelaNueva = {
      id: generarId("esc"),
      nombre: nombre.trim(),
      sigla: sigla.trim(),
      descripcion: descripcion.trim()
    };
    escuelas.push(escuelaNueva);
    guardarDatos("escuelas", escuelas);
    mostrarMensaje("escuela-feedback", "Escuela agregada correctamente.", "success");
  } else {
    
    for (let i = 0; i < escuelas.length; i++) {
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

formEscuela.addEventListener("reset", function () {
  salirModoEdicion();
  limpiarErroresFormulario(formEscuela);
});

function cargarEscuelaEnFormulario(id) {
  let escuela = buscarPorId("escuelas", id);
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

function salirModoEdicion() {
  idEnEdicion = null;
  tituloForm.textContent = "Agregar nueva escuela";
  botonGuardar.textContent = "Guardar escuela";
}

function eliminarEscuela(id) {
  let confirmar = confirm("¿Eliminar esta escuela?");
  if (!confirmar) {
    return;
  }

  let carreras = obtenerDatos("carreras");
  let tieneCarreras = false;

  for (let i = 0; i < carreras.length; i++) {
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
