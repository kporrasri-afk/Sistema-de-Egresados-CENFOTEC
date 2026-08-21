let sesion = protegerPagina("../Inicio de Sesión/pddw-2-inicio-sesion.html");

document.getElementById("header-nombre").textContent = sesion.nombreCompleto;
let etiquetasRol = { registro: "Registro", bienestar: "Bienestar Estudiantil", egresado: "Egresado" };
document.getElementById("header-rol").textContent = etiquetasRol[sesion.rol];
let iniciales = sesion.nombreCompleto.split(" ").map(function (p) { return p.charAt(0); }).slice(0, 2).join("").toUpperCase();
document.getElementById("header-avatar").textContent = iniciales;

let URL_SALIR = "../Pública informativa/index.html";

let btnCerrarSesion = document.getElementById("btn-cerrar-sesion");
let formCarrera = document.getElementById("form-carrera");
let selectEscuela = document.getElementById("escuela-carrera");
let cuerpoTabla = document.getElementById("tabla-carreras");
let tituloForm = document.getElementById("titulo-form-carrera");
let btnGuardar = document.getElementById("btn-guardar-carrera");

let idEnEdicion = null;

btnCerrarSesion.addEventListener("click", function () {
  cerrarSesion();
  window.location.href = URL_SALIR;
});

function cargarOpcionesEscuela() {
  let escuelas = obtenerDatos("escuelas");

  selectEscuela.innerHTML = '<option value="">Selecciona una escuela</option>';

  for (let i = 0; i < escuelas.length; i++) {
    let opcion = document.createElement("option");
    opcion.value = escuelas[i].id;
    opcion.textContent = escuelas[i].nombre;
    selectEscuela.appendChild(opcion);
  }
}

function renderizarTabla() {
  let carreras = obtenerDatos("carreras");
  cuerpoTabla.innerHTML = "";

  for (let i = 0; i < carreras.length; i++) {
    let carrera = carreras[i];
    let escuela = buscarPorId("escuelas", carrera.escuelaId);
    let nombreEscuela = escuela === null ? "Sin escuela" : escuela.nombre;

    let fila = document.createElement("tr");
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

function volverAModoAgregar() {
  idEnEdicion = null;
  formCarrera.reset();
  tituloForm.textContent = "Agregar nueva carrera";
  btnGuardar.textContent = "Guardar carrera";
}

limpiarErrorAlEscribir(formCarrera);

formCarrera.addEventListener("submit", function (evento) {
  evento.preventDefault();
  limpiarErroresFormulario(formCarrera);

  let campoNombre = document.getElementById("nombre-carrera");
  let campoEscuela = document.getElementById("escuela-carrera");
  let campoCodigo = document.getElementById("codigo-carrera");
  let campoDuracion = document.getElementById("duracion-carrera");
  let formularioValido = true;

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

  let carreras = obtenerDatos("carreras");

  if (idEnEdicion === null) {
    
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
    
    for (let i = 0; i < carreras.length; i++) {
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

cuerpoTabla.addEventListener("click", function (evento) {
  let boton = evento.target;

  if (boton.classList.contains("action-edit")) {
    let id = boton.getAttribute("data-id");
    let carrera = buscarPorId("carreras", id);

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
    let idEliminar = boton.getAttribute("data-id");
    let confirmacion = confirm("¿Seguro que querés eliminar esta carrera?");

    if (confirmacion) {
      eliminarPorId("carreras", idEliminar);
      renderizarTabla();

      if (idEnEdicion === idEliminar) {
        volverAModoAgregar();
      }
    }
  }
});

cargarOpcionesEscuela();
renderizarTabla();
