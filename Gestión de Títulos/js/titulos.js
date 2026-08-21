let sesion = protegerPagina("../Inicio de Sesión/pddw-2-inicio-sesion.html");

document.getElementById("header-nombre").textContent = sesion.nombreCompleto;
let etiquetasRol = { registro: "Registro", bienestar: "Bienestar Estudiantil", egresado: "Egresado" };
document.getElementById("header-rol").textContent = etiquetasRol[sesion.rol];
let iniciales = sesion.nombreCompleto.split(" ").map(function (p) { return p.charAt(0); }).slice(0, 2).join("").toUpperCase();
document.getElementById("header-avatar").textContent = iniciales;

let URL_SALIR = "../Pública informativa/index.html";

let btnCerrarSesion = document.getElementById("btn-cerrar-sesion");
let formTitulo = document.getElementById("form-titulo");
let campoEgresado = document.getElementById("egresado-titulo");
let listaEgresados = document.getElementById("lista-egresados");
let selectCarrera = document.getElementById("carrera-titulo");
let selectEscuela = document.getElementById("escuela-titulo");
let cuerpoTabla = document.getElementById("tabla-titulos");
let tituloForm = document.getElementById("titulo-form-titulo");
let btnGuardar = document.getElementById("btn-guardar-titulo");

let idEnEdicion = null;

let mapaEgresados = {};

btnCerrarSesion.addEventListener("click", function () {
  cerrarSesion();
  window.location.href = URL_SALIR;
});

function cargarOpcionesEgresado() {
  let egresados = obtenerDatos("egresados");
  mapaEgresados = {};
  listaEgresados.innerHTML = "";

  for (let i = 0; i < egresados.length; i++) {
    let opcion = document.createElement("option");
    opcion.value = egresados[i].nombreCompleto;
    listaEgresados.appendChild(opcion);

    mapaEgresados[egresados[i].nombreCompleto] = egresados[i].id;
  }
}

function cargarOpcionesCarrera() {
  let carreras = obtenerDatos("carreras");
  selectCarrera.innerHTML = '<option value="" disabled selected>Selecciona una carrera</option>';

  for (let i = 0; i < carreras.length; i++) {
    let opcion = document.createElement("option");
    opcion.value = carreras[i].id;
    opcion.textContent = carreras[i].nombre;
    selectCarrera.appendChild(opcion);
  }
}

function cargarOpcionesEscuela() {
  let escuelas = obtenerDatos("escuelas");
  selectEscuela.innerHTML = '<option value="" disabled selected>Selecciona una escuela</option>';

  for (let i = 0; i < escuelas.length; i++) {
    let opcion = document.createElement("option");
    opcion.value = escuelas[i].id;
    opcion.textContent = escuelas[i].nombre;
    selectEscuela.appendChild(opcion);
  }
}

function claseEstado(estado) {
  if (estado === "Vigente") {
    return "status-badge--activa";
  }
  if (estado === "En trámite") {
    return "status-badge--pendiente";
  }
  return "status-badge--rechazada";
}

function renderizarTabla() {
  let titulos = obtenerDatos("titulos");
  cuerpoTabla.innerHTML = "";

  for (let i = 0; i < titulos.length; i++) {
    let titulo = titulos[i];

    let egresado = buscarPorId("egresados", titulo.egresadoId);
    let nombreEgresado = egresado === null ? "Sin egresado" : egresado.nombreCompleto;

    let carrera = buscarPorId("carreras", titulo.carreraId);
    let nombreCarrera = carrera === null ? "Sin carrera" : carrera.nombre;

    let escuela = buscarPorId("escuelas", titulo.escuelaId);
    let nombreEscuela = escuela === null ? "Sin escuela" : escuela.nombre;

    let fila = document.createElement("tr");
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

function volverAModoAgregar() {
  idEnEdicion = null;
  formTitulo.reset();
  tituloForm.textContent = "Registrar título académico";
  btnGuardar.textContent = "Guardar título";
}

limpiarErrorAlEscribir(formTitulo);

formTitulo.addEventListener("submit", function (evento) {
  evento.preventDefault();
  limpiarErroresFormulario(formTitulo);

  let campoTipo = document.getElementById("tipo-programa");
  let campoAnio = document.getElementById("anio-graduacion");
  let campoEstado = document.getElementById("estado-titulo");
  let formularioValido = true;

  let nombreEgresado = campoEgresado.value.trim();
  let idEgresado = mapaEgresados[nombreEgresado];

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

  let anioActual = new Date().getFullYear();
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

  let titulos = obtenerDatos("titulos");

  if (idEnEdicion === null) {
    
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
    
    for (let i = 0; i < titulos.length; i++) {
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

cuerpoTabla.addEventListener("click", function (evento) {
  let boton = evento.target;

  if (boton.classList.contains("action-edit")) {
    let id = boton.getAttribute("data-id");
    let titulo = buscarPorId("titulos", id);

    if (titulo === null) {
      return;
    }

    let egresado = buscarPorId("egresados", titulo.egresadoId);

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
    let idEliminar = boton.getAttribute("data-id");
    let confirmacion = confirm("¿Seguro que querés eliminar este título?");

    if (confirmacion) {
      eliminarPorId("titulos", idEliminar);
      renderizarTabla();

      if (idEnEdicion === idEliminar) {
        volverAModoAgregar();
      }
    }
  }
});

cargarOpcionesEgresado();
cargarOpcionesCarrera();
cargarOpcionesEscuela();
renderizarTabla();
