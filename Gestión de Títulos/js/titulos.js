// titulos.js
// Lógica propia de la página "Gestión de Títulos Académicos" (RF-04):
// listar, crear, editar y eliminar títulos usando Local Storage.

var sesion = protegerPagina("../Inicio de Sesión/pddw-2-inicio-sesion.html");

document.getElementById("header-nombre").textContent = sesion.nombreCompleto;
var etiquetasRol = { registro: "Registro", bienestar: "Bienestar Estudiantil", egresado: "Egresado" };
document.getElementById("header-rol").textContent = etiquetasRol[sesion.rol];
var iniciales = sesion.nombreCompleto.split(" ").map(function (p) { return p.charAt(0); }).slice(0, 2).join("").toUpperCase();
document.getElementById("header-avatar").textContent = iniciales;

var URL_SALIR = "../Pública informativa/Frontend/index.html";

var btnCerrarSesion = document.getElementById("btn-cerrar-sesion");
var formTitulo = document.getElementById("form-titulo");
var campoEgresado = document.getElementById("egresado-titulo");
var listaEgresados = document.getElementById("lista-egresados");
var selectCarrera = document.getElementById("carrera-titulo");
var selectEscuela = document.getElementById("escuela-titulo");
var cuerpoTabla = document.getElementById("tabla-titulos");
var tituloForm = document.getElementById("titulo-form-titulo");
var btnGuardar = document.getElementById("btn-guardar-titulo");

// Guarda el id del título que se está editando. Si es null, el
// formulario está en modo "agregar nuevo título".
var idEnEdicion = null;

// Relaciona el nombre completo de cada egresado con su id, para poder
// buscar el id correcto cuando el usuario escribe/selecciona un nombre
// en el campo de texto con datalist.
var mapaEgresados = {};

// ---------- Cerrar sesión ----------
btnCerrarSesion.addEventListener("click", function () {
  cerrarSesion();
  window.location.href = URL_SALIR;
});

// ---------- Poblar el datalist de egresados ----------
function cargarOpcionesEgresado() {
  var egresados = obtenerDatos("egresados");
  mapaEgresados = {};
  listaEgresados.innerHTML = "";

  for (var i = 0; i < egresados.length; i++) {
    var opcion = document.createElement("option");
    opcion.value = egresados[i].nombreCompleto;
    listaEgresados.appendChild(opcion);

    mapaEgresados[egresados[i].nombreCompleto] = egresados[i].id;
  }
}

// ---------- Poblar el select de carreras ----------
function cargarOpcionesCarrera() {
  var carreras = obtenerDatos("carreras");
  selectCarrera.innerHTML = '<option value="" disabled selected>Selecciona una carrera</option>';

  for (var i = 0; i < carreras.length; i++) {
    var opcion = document.createElement("option");
    opcion.value = carreras[i].id;
    opcion.textContent = carreras[i].nombre;
    selectCarrera.appendChild(opcion);
  }
}

// ---------- Poblar el select de escuelas ----------
function cargarOpcionesEscuela() {
  var escuelas = obtenerDatos("escuelas");
  selectEscuela.innerHTML = '<option value="" disabled selected>Selecciona una escuela</option>';

  for (var i = 0; i < escuelas.length; i++) {
    var opcion = document.createElement("option");
    opcion.value = escuelas[i].id;
    opcion.textContent = escuelas[i].nombre;
    selectEscuela.appendChild(opcion);
  }
}

// ---------- Devuelve la clase del badge según el estado del título ----------
function claseEstado(estado) {
  if (estado === "Vigente") {
    return "status-badge--activa";
  }
  if (estado === "En trámite") {
    return "status-badge--pendiente";
  }
  return "status-badge--rechazada";
}

// ---------- Renderizar la tabla de títulos ----------
function renderizarTabla() {
  var titulos = obtenerDatos("titulos");
  cuerpoTabla.innerHTML = "";

  for (var i = 0; i < titulos.length; i++) {
    var titulo = titulos[i];

    var egresado = buscarPorId("egresados", titulo.egresadoId);
    var nombreEgresado = egresado === null ? "Sin egresado" : egresado.nombreCompleto;

    var carrera = buscarPorId("carreras", titulo.carreraId);
    var nombreCarrera = carrera === null ? "Sin carrera" : carrera.nombre;

    var escuela = buscarPorId("escuelas", titulo.escuelaId);
    var nombreEscuela = escuela === null ? "Sin escuela" : escuela.nombre;

    var fila = document.createElement("tr");
    fila.innerHTML =
      "<td>" + nombreEgresado + "</td>" +
      "<td>" + titulo.tipoPrograma + "</td>" +
      "<td>" + nombreCarrera + "</td>" +
      "<td>" + nombreEscuela + "</td>" +
      "<td>" + titulo.anioGraduacion + "</td>" +
      '<td><span class="status-badge ' + claseEstado(titulo.estado) + '">' + titulo.estado + "</span></td>" +
      '<td class="table-actions">' +
      '<button class="action-edit" type="button" data-id="' + titulo.id + '">Editar</button>' +
      '<button class="action-delete" type="button" data-id="' + titulo.id + '">Eliminar</button>' +
      "</td>";

    cuerpoTabla.appendChild(fila);
  }
}

// ---------- Volver al modo "agregar" ----------
function volverAModoAgregar() {
  idEnEdicion = null;
  formTitulo.reset();
  tituloForm.textContent = "Registrar título académico";
  btnGuardar.textContent = "Guardar título";
}

// ---------- Agregar / editar título ----------
limpiarErrorAlEscribir(formTitulo);

formTitulo.addEventListener("submit", function (evento) {
  evento.preventDefault();
  limpiarErroresFormulario(formTitulo);

  var campoTipo = document.getElementById("tipo-programa");
  var campoAnio = document.getElementById("anio-graduacion");
  var campoEstado = document.getElementById("estado-titulo");
  var formularioValido = true;

  var nombreEgresado = campoEgresado.value.trim();
  var idEgresado = mapaEgresados[nombreEgresado];

  if (esVacio(campoEgresado.value) || idEgresado === undefined) {
    mostrarError(campoEgresado, "Seleccioná un egresado válido de la lista.");
    formularioValido = false;
  }

  if (esVacio(campoTipo.value)) {
    mostrarError(campoTipo, "Seleccioná un tipo de programa.");
    formularioValido = false;
  }

  if (esVacio(selectCarrera.value)) {
    mostrarError(selectCarrera, "Seleccioná una carrera.");
    formularioValido = false;
  }

  if (esVacio(selectEscuela.value)) {
    mostrarError(selectEscuela, "Seleccioná una escuela.");
    formularioValido = false;
  }

  var anioActual = new Date().getFullYear();
  if (!esNumeroValido(campoAnio.value) || Number(campoAnio.value) < 1980 || Number(campoAnio.value) > anioActual) {
    mostrarError(campoAnio, "Ingresá un año de graduación válido entre 1980 y " + anioActual + ".");
    formularioValido = false;
  }

  if (esVacio(campoEstado.value)) {
    mostrarError(campoEstado, "Seleccioná un estado.");
    formularioValido = false;
  }

  if (!formularioValido) {
    return;
  }

  var titulos = obtenerDatos("titulos");

  if (idEnEdicion === null) {
    // Modo agregar: creamos un título nuevo.
    titulos.push({
      id: generarId("tit"),
      egresadoId: idEgresado,
      tipoPrograma: campoTipo.value,
      carreraId: selectCarrera.value,
      escuelaId: selectEscuela.value,
      anioGraduacion: Number(campoAnio.value),
      estado: campoEstado.value
    });
    guardarDatos("titulos", titulos);
    renderizarTabla();
    formTitulo.reset();
    mostrarMensaje("titulo-feedback", "Título registrado correctamente.", "success");
  } else {
    // Modo edición: actualizamos el título existente.
    for (var i = 0; i < titulos.length; i++) {
      if (titulos[i].id === idEnEdicion) {
        titulos[i].egresadoId = idEgresado;
        titulos[i].tipoPrograma = campoTipo.value;
        titulos[i].carreraId = selectCarrera.value;
        titulos[i].escuelaId = selectEscuela.value;
        titulos[i].anioGraduacion = Number(campoAnio.value);
        titulos[i].estado = campoEstado.value;
      }
    }
    guardarDatos("titulos", titulos);
    renderizarTabla();
    volverAModoAgregar();
    mostrarMensaje("titulo-feedback", "Título actualizado correctamente.", "success");
  }
});

// ---------- Editar / eliminar (clic en botones de la tabla) ----------
cuerpoTabla.addEventListener("click", function (evento) {
  var boton = evento.target;

  if (boton.classList.contains("action-edit")) {
    var id = boton.getAttribute("data-id");
    var titulo = buscarPorId("titulos", id);

    if (titulo === null) {
      return;
    }

    var egresado = buscarPorId("egresados", titulo.egresadoId);

    idEnEdicion = titulo.id;
    campoEgresado.value = egresado === null ? "" : egresado.nombreCompleto;
    document.getElementById("tipo-programa").value = titulo.tipoPrograma;
    selectCarrera.value = titulo.carreraId;
    selectEscuela.value = titulo.escuelaId;
    document.getElementById("anio-graduacion").value = titulo.anioGraduacion;
    document.getElementById("estado-titulo").value = titulo.estado;

    tituloForm.textContent = "Editar título académico";
    btnGuardar.textContent = "Guardar cambios";
    limpiarErroresFormulario(formTitulo);
  }

  if (boton.classList.contains("action-delete")) {
    var idEliminar = boton.getAttribute("data-id");
    var confirmacion = confirm("¿Seguro que querés eliminar este título?");

    if (confirmacion) {
      eliminarPorId("titulos", idEliminar);
      renderizarTabla();

      // Si se elimina el título que se estaba editando, volvemos al modo agregar.
      if (idEnEdicion === idEliminar) {
        volverAModoAgregar();
      }
    }
  }
});

// ---------- Carga inicial ----------
cargarOpcionesEgresado();
cargarOpcionesCarrera();
cargarOpcionesEscuela();
renderizarTabla();
