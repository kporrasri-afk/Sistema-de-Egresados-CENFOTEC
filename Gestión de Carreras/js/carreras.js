// carreras.js
// Lógica propia de la página "Gestión de Carreras" (RF-05): listar,
// crear, editar y eliminar carreras académicas usando Local Storage.

var sesion = protegerPagina("../Inicio de Sesión/pddw-2-inicio-sesion.html");

document.getElementById("header-nombre").textContent = sesion.nombreCompleto;
var etiquetasRol = { registro: "Registro", bienestar: "Bienestar Estudiantil", egresado: "Egresado" };
document.getElementById("header-rol").textContent = etiquetasRol[sesion.rol];
var iniciales = sesion.nombreCompleto.split(" ").map(function (p) { return p.charAt(0); }).slice(0, 2).join("").toUpperCase();
document.getElementById("header-avatar").textContent = iniciales;

var URL_SALIR = "../Pública informativa/Frontend/index.html";

var btnCerrarSesion = document.getElementById("btn-cerrar-sesion");
var formCarrera = document.getElementById("form-carrera");
var selectEscuela = document.getElementById("escuela-carrera");
var cuerpoTabla = document.getElementById("tabla-carreras");
var tituloForm = document.getElementById("titulo-form-carrera");
var btnGuardar = document.getElementById("btn-guardar-carrera");

// Guarda el id de la carrera que se está editando. Si es null, el
// formulario está en modo "agregar nueva carrera".
var idEnEdicion = null;

// ---------- Cerrar sesión ----------
btnCerrarSesion.addEventListener("click", function () {
  cerrarSesion();
  window.location.href = URL_SALIR;
});

// ---------- Poblar el select de escuelas ----------
function cargarOpcionesEscuela() {
  var escuelas = obtenerDatos("escuelas");

  // Quitamos las opciones viejas, dejando solo el placeholder.
  selectEscuela.innerHTML = '<option value="">Selecciona una escuela</option>';

  for (var i = 0; i < escuelas.length; i++) {
    var opcion = document.createElement("option");
    opcion.value = escuelas[i].id;
    opcion.textContent = escuelas[i].nombre;
    selectEscuela.appendChild(opcion);
  }
}

// ---------- Renderizar la tabla de carreras ----------
function renderizarTabla() {
  var carreras = obtenerDatos("carreras");
  cuerpoTabla.innerHTML = "";

  for (var i = 0; i < carreras.length; i++) {
    var carrera = carreras[i];
    var escuela = buscarPorId("escuelas", carrera.escuelaId);
    var nombreEscuela = escuela === null ? "Sin escuela" : escuela.nombre;

    var fila = document.createElement("tr");
    fila.innerHTML =
      "<td>" + carrera.nombre + "</td>" +
      "<td>" + nombreEscuela + "</td>" +
      "<td>" + carrera.codigo + "</td>" +
      "<td>" + carrera.duracionCuatrimestres + " cuatrimestres</td>" +
      '<td class="table-actions">' +
      '<button class="action-edit" type="button" data-id="' + carrera.id + '">Editar</button>' +
      '<button class="action-delete" type="button" data-id="' + carrera.id + '">Eliminar</button>' +
      "</td>";

    cuerpoTabla.appendChild(fila);
  }
}

// ---------- Volver al modo "agregar" ----------
function volverAModoAgregar() {
  idEnEdicion = null;
  formCarrera.reset();
  tituloForm.textContent = "Agregar nueva carrera";
  btnGuardar.textContent = "Guardar carrera";
}

// ---------- Agregar / editar carrera ----------
limpiarErrorAlEscribir(formCarrera);

formCarrera.addEventListener("submit", function (evento) {
  evento.preventDefault();
  limpiarErroresFormulario(formCarrera);

  var campoNombre = document.getElementById("nombre-carrera");
  var campoEscuela = document.getElementById("escuela-carrera");
  var campoCodigo = document.getElementById("codigo-carrera");
  var campoDuracion = document.getElementById("duracion-carrera");
  var formularioValido = true;

  if (esVacio(campoNombre.value)) {
    mostrarError(campoNombre, "Ingresá el nombre de la carrera.");
    formularioValido = false;
  }

  if (esVacio(campoEscuela.value)) {
    mostrarError(campoEscuela, "Seleccioná una escuela.");
    formularioValido = false;
  }

  if (esVacio(campoCodigo.value)) {
    mostrarError(campoCodigo, "Ingresá el código de la carrera.");
    formularioValido = false;
  }

  if (!esNumeroValido(campoDuracion.value) || Number(campoDuracion.value) <= 0) {
    mostrarError(campoDuracion, "Ingresá una duración válida, mayor que 0.");
    formularioValido = false;
  }

  if (!formularioValido) {
    return;
  }

  var carreras = obtenerDatos("carreras");

  if (idEnEdicion === null) {
    // Modo agregar: creamos una carrera nueva.
    carreras.push({
      id: generarId("car"),
      nombre: campoNombre.value.trim(),
      escuelaId: campoEscuela.value,
      codigo: campoCodigo.value.trim(),
      duracionCuatrimestres: Number(campoDuracion.value)
    });
    guardarDatos("carreras", carreras);
    renderizarTabla();
    formCarrera.reset();
    mostrarMensaje("carrera-feedback", "Carrera agregada correctamente.", "success");
  } else {
    // Modo edición: actualizamos la carrera existente.
    for (var i = 0; i < carreras.length; i++) {
      if (carreras[i].id === idEnEdicion) {
        carreras[i].nombre = campoNombre.value.trim();
        carreras[i].escuelaId = campoEscuela.value;
        carreras[i].codigo = campoCodigo.value.trim();
        carreras[i].duracionCuatrimestres = Number(campoDuracion.value);
      }
    }
    guardarDatos("carreras", carreras);
    renderizarTabla();
    volverAModoAgregar();
    mostrarMensaje("carrera-feedback", "Carrera actualizada correctamente.", "success");
  }
});

// ---------- Editar / eliminar (clic en botones de la tabla) ----------
cuerpoTabla.addEventListener("click", function (evento) {
  var boton = evento.target;

  if (boton.classList.contains("action-edit")) {
    var id = boton.getAttribute("data-id");
    var carrera = buscarPorId("carreras", id);

    if (carrera === null) {
      return;
    }

    idEnEdicion = carrera.id;
    document.getElementById("nombre-carrera").value = carrera.nombre;
    document.getElementById("escuela-carrera").value = carrera.escuelaId;
    document.getElementById("codigo-carrera").value = carrera.codigo;
    document.getElementById("duracion-carrera").value = carrera.duracionCuatrimestres;

    tituloForm.textContent = "Editar carrera";
    btnGuardar.textContent = "Guardar cambios";
    limpiarErroresFormulario(formCarrera);
  }

  if (boton.classList.contains("action-delete")) {
    var idEliminar = boton.getAttribute("data-id");
    var confirmacion = confirm("¿Seguro que querés eliminar esta carrera?");

    if (confirmacion) {
      eliminarPorId("carreras", idEliminar);
      renderizarTabla();

      // Si se elimina la carrera que se estaba editando, volvemos al modo agregar.
      if (idEnEdicion === idEliminar) {
        volverAModoAgregar();
      }
    }
  }
});

// ---------- Carga inicial ----------
cargarOpcionesEscuela();
renderizarTabla();
