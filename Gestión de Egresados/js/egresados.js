let URL_LOGIN = "../Inicio de Sesión/pddw-2-inicio-sesion.html";
let URL_LANDING = "../Pública informativa/index.html";

let sesion = protegerPagina(URL_LOGIN);

document.getElementById("header-nombre").textContent = sesion.nombreCompleto;
let etiquetasRol = { registro: "Registro", bienestar: "Bienestar Estudiantil", egresado: "Egresado" };
document.getElementById("header-rol").textContent = etiquetasRol[sesion.rol];
let iniciales = sesion.nombreCompleto.split(" ").map(function (p) { return p.charAt(0); }).slice(0, 2).join("").toUpperCase();
document.getElementById("header-avatar").textContent = iniciales;

let formEgresado = document.getElementById("form-egresado");
let campoIdentificacion = document.getElementById("identificacion");
let campoNombre = document.getElementById("nombre-egresado");
let campoCorreo = document.getElementById("correo-egresado");
let campoTelefono = document.getElementById("telefono-egresado");
let campoFecha = document.getElementById("fecha-registro");
let campoLugares = document.getElementById("lugares-trabajo");
let tituloForm = document.getElementById("titulo-form-egresado");
let botonGuardar = document.getElementById("btn-guardar-egresado");
let botonCancelar = document.getElementById("btn-cancelar-egresado");

let cuerpoTabla = document.getElementById("tabla-egresados");

let idEnEdicion = null;

function renderizarTabla() {
  cuerpoTabla.innerHTML = "";

  let egresados = obtenerDatos("egresados");

  for (let i = 0; i < egresados.length; i++) {
    let egresado = egresados[i];

    let fila = document.createElement("tr");
    fila.innerHTML =
      "<td>" + egresado.nombreCompleto + "</td>" +
      "<td>" + egresado.correo + "</td>" +
      "<td>" + egresado.identificacion + "</td>" +
      "<td>" + egresado.telefono + "</td>" +
      "<td>" + egresado.fechaRegistro + "</td>" +
      "<td class=\"table-actions\">" +
        "<button type=\"button\" class=\"action-edit\" data-id=\"" + egresado.id + "\">Editar</button>" +
        "<button type=\"button\" class=\"action-delete\" data-id=\"" + egresado.id + "\">Eliminar</button>" +
      "</td>";

    cuerpoTabla.appendChild(fila);
  }

  conectarBotonesDeLaTabla();
}

function conectarBotonesDeLaTabla() {
  let botonesEditar = document.querySelectorAll(".action-edit");
  for (let i = 0; i < botonesEditar.length; i++) {
    botonesEditar[i].addEventListener("click", function (evento) {
      cargarParaEditar(evento.target.getAttribute("data-id"));
    });
  }

  let botonesEliminar = document.querySelectorAll(".action-delete");
  for (let j = 0; j < botonesEliminar.length; j++) {
    botonesEliminar[j].addEventListener("click", function (evento) {
      eliminarEgresado(evento.target.getAttribute("data-id"));
    });
  }
}

function volverAModoAgregar() {
  idEnEdicion = null;
  tituloForm.textContent = "Registrar egresado manualmente";
  botonGuardar.textContent = "Guardar egresado";
}

function cargarParaEditar(id) {
  let egresado = buscarPorId("egresados", id);
  if (egresado === null) {
    return;
  }

  idEnEdicion = id;
  campoIdentificacion.value = egresado.identificacion;
  campoNombre.value = egresado.nombreCompleto;
  campoCorreo.value = egresado.correo;
  campoTelefono.value = egresado.telefono;
  campoFecha.value = egresado.fechaRegistro;
  campoLugares.value = egresado.lugaresTrabajo;

  tituloForm.textContent = "Editar egresado";
  botonGuardar.textContent = "Guardar cambios";

  formEgresado.scrollIntoView({ behavior: "smooth" });
}

function eliminarEgresado(id) {
  let confirmacion = confirm("¿Estás seguro de que deseas eliminar este egresado?");
  if (!confirmacion) {
    return;
  }

  let titulos = obtenerDatos("titulos");
  let tieneTitulos = false;
  for (let i = 0; i < titulos.length; i++) {
    if (titulos[i].egresadoId === id) {
      tieneTitulos = true;
    }
  }

  if (tieneTitulos) {
    alert("No se puede eliminar este egresado porque tiene títulos registrados.");
    return;
  }

  eliminarPorId("egresados", id);
  renderizarTabla();
}

botonCancelar.addEventListener("click", function () {
  volverAModoAgregar();
});

limpiarErrorAlEscribir(formEgresado);

formEgresado.addEventListener("submit", function (evento) {
  evento.preventDefault();
  limpiarErroresFormulario(formEgresado);

  let egresados = obtenerDatos("egresados");
  let formularioValido = true;

  if (esVacio(campoIdentificacion.value)) {
    mostrarError(campoIdentificacion, "Ingresá la identificación del egresado.");
    formularioValido = false;
  }

  if (esVacio(campoNombre.value) || !esLargoMinimo(campoNombre.value, 3)) {
    mostrarError(campoNombre, "Ingresá el nombre completo (mínimo 3 caracteres).");
    formularioValido = false;
  }

  if (esVacio(campoCorreo.value)) {
    mostrarError(campoCorreo, "Ingresá el correo electrónico.");
    formularioValido = false;
  } else if (!esCorreoValido(campoCorreo.value)) {
    mostrarError(campoCorreo, "Ingresá un correo electrónico válido.");
    formularioValido = false;
  } else {
    
    for (let i = 0; i < egresados.length; i++) {
      if (egresados[i].correo.toLowerCase() === campoCorreo.value.trim().toLowerCase() && egresados[i].id !== idEnEdicion) {
        mostrarError(campoCorreo, "Ya existe un egresado con ese correo.");
        formularioValido = false;
      }
    }
  }

  if (esVacio(campoTelefono.value) || !esTelefonoValido(campoTelefono.value)) {
    mostrarError(campoTelefono, "Ingresá un teléfono válido (mínimo 8 dígitos).");
    formularioValido = false;
  }

  if (esVacio(campoFecha.value)) {
    mostrarError(campoFecha, "Seleccioná la fecha de registro.");
    formularioValido = false;
  }

  if (!formularioValido) {
    return;
  }

  if (idEnEdicion === null) {
    
    egresados.push({
      id: generarId("eg"),
      identificacion: campoIdentificacion.value.trim(),
      nombreCompleto: campoNombre.value.trim(),
      correo: campoCorreo.value.trim(),
      telefono: campoTelefono.value.trim(),
      fechaRegistro: campoFecha.value,
      lugaresTrabajo: campoLugares.value.trim(),
      correoPersonal: "",
      empresaActual: "",
      puestoActual: "",
      areaProfesional: "",
      linkedin: "",
      portafolio: ""
    });
    guardarDatos("egresados", egresados);
    mostrarMensaje("egresados-feedback", "Egresado registrado correctamente.", "success");
  } else {
    
    for (let j = 0; j < egresados.length; j++) {
      if (egresados[j].id === idEnEdicion) {
        egresados[j].identificacion = campoIdentificacion.value.trim();
        egresados[j].nombreCompleto = campoNombre.value.trim();
        egresados[j].correo = campoCorreo.value.trim();
        egresados[j].telefono = campoTelefono.value.trim();
        egresados[j].fechaRegistro = campoFecha.value;
        egresados[j].lugaresTrabajo = campoLugares.value.trim();
      }
    }
    guardarDatos("egresados", egresados);
    mostrarMensaje("egresados-feedback", "Egresado actualizado correctamente.", "success");
    volverAModoAgregar();
  }

  formEgresado.reset();
  renderizarTabla();
});

let formCsv = document.getElementById("form-csv");
let campoArchivoCsv = document.getElementById("archivo-csv");

formCsv.addEventListener("submit", function (evento) {
  evento.preventDefault();

  let archivo = campoArchivoCsv.files[0];
  if (!archivo) {
    mostrarMensaje("csv-feedback", "Seleccioná un archivo CSV para importar.", "error");
    return;
  }

  let lector = new FileReader();

  lector.onload = function () {
    procesarCsv(lector.result);
  };

  lector.readAsText(archivo);
});

function procesarCsv(textoArchivo) {
  let lineas = textoArchivo.split("\n");
  let egresados = obtenerDatos("egresados");
  let correosDelArchivo = [];

  let totalImportados = 0;
  let totalInvalidas = 0;
  let totalDuplicadas = 0;

  for (let i = 1; i < lineas.length; i++) {
    let linea = lineas[i].trim();

    if (esVacio(linea)) {
      continue;
    }

    let columnas = linea.split(",");

    if (columnas.length < 5) {
      totalInvalidas++;
      continue;
    }

    let identificacion = columnas[0].trim();
    let nombreCompleto = columnas[1].trim();
    let correo = columnas[2].trim();
    let telefono = columnas[3].trim();
    let fechaRegistro = columnas[4].trim();

    if (esVacio(identificacion) || esVacio(nombreCompleto) || esVacio(correo) || esVacio(telefono) || esVacio(fechaRegistro)) {
      totalInvalidas++;
      continue;
    }

    let correoRepetido = false;

    for (let j = 0; j < egresados.length; j++) {
      if (egresados[j].correo.toLowerCase() === correo.toLowerCase()) {
        correoRepetido = true;
      }
    }

    for (let k = 0; k < correosDelArchivo.length; k++) {
      if (correosDelArchivo[k].toLowerCase() === correo.toLowerCase()) {
        correoRepetido = true;
      }
    }

    if (correoRepetido) {
      totalDuplicadas++;
      continue;
    }

    egresados.push({
      id: generarId("eg"),
      identificacion: identificacion,
      nombreCompleto: nombreCompleto,
      correo: correo,
      telefono: telefono,
      fechaRegistro: fechaRegistro,
      lugaresTrabajo: "",
      correoPersonal: "",
      empresaActual: "",
      puestoActual: "",
      areaProfesional: "",
      linkedin: "",
      portafolio: ""
    });

    correosDelArchivo.push(correo);
    totalImportados++;
  }

  guardarDatos("egresados", egresados);
  renderizarTabla();
  formCsv.reset();

  mostrarMensaje("csv-feedback", "Importación completa: " + totalImportados + " agregados, " + totalInvalidas + " inválidas, " + totalDuplicadas + " duplicadas.", "success");
  alert("Importación completa.\nAgregados: " + totalImportados + "\nInválidas: " + totalInvalidas + "\nDuplicadas: " + totalDuplicadas);
}

renderizarTabla();

document.getElementById("btn-cerrar-sesion").addEventListener("click", function () {
  cerrarSesion();
  window.location.href = URL_LANDING;
});
