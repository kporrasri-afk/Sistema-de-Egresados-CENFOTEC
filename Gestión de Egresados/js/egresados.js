// egresados.js
// Logica de la pagina "Gestion de Egresados": protege la pagina, registra
// egresados manualmente (RF-02), permite editar/eliminar egresados ya
// guardados, y permite importar egresados desde un archivo CSV (RF-03).

var URL_LOGIN = "../Inicio de Sesión/pddw-2-inicio-sesion.html";
var URL_LANDING = "../Pública informativa/Frontend/index.html";

var sesion = protegerPagina(URL_LOGIN);

document.getElementById("header-nombre").textContent = sesion.nombreCompleto;
var etiquetasRol = { registro: "Registro", bienestar: "Bienestar Estudiantil", egresado: "Egresado" };
document.getElementById("header-rol").textContent = etiquetasRol[sesion.rol];
var iniciales = sesion.nombreCompleto.split(" ").map(function (p) { return p.charAt(0); }).slice(0, 2).join("").toUpperCase();
document.getElementById("header-avatar").textContent = iniciales;

// ---------- Elementos del formulario de registro manual ----------
var formEgresado = document.getElementById("form-egresado");
var campoIdentificacion = document.getElementById("identificacion");
var campoNombre = document.getElementById("nombre-egresado");
var campoCorreo = document.getElementById("correo-egresado");
var campoTelefono = document.getElementById("telefono-egresado");
var campoFecha = document.getElementById("fecha-registro");
var campoLugares = document.getElementById("lugares-trabajo");
var tituloForm = document.getElementById("titulo-form-egresado");
var botonGuardar = document.getElementById("btn-guardar-egresado");
var botonCancelar = document.getElementById("btn-cancelar-egresado");

var cuerpoTabla = document.getElementById("tabla-egresados");

var idEnEdicion = null; // null = modo agregar; con valor = modo editar

// ---------- Mostrar la tabla con los egresados guardados ----------
function renderizarTabla() {
  cuerpoTabla.innerHTML = "";

  var egresados = obtenerDatos("egresados");

  for (var i = 0; i < egresados.length; i++) {
    var egresado = egresados[i];

    var fila = document.createElement("tr");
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

// Conecta los botones "Editar" y "Eliminar" de cada fila (se vuelve a
// llamar despues de cada renderizarTabla porque las filas son nuevas).
function conectarBotonesDeLaTabla() {
  var botonesEditar = document.querySelectorAll(".action-edit");
  for (var i = 0; i < botonesEditar.length; i++) {
    botonesEditar[i].addEventListener("click", function (evento) {
      cargarParaEditar(evento.target.getAttribute("data-id"));
    });
  }

  var botonesEliminar = document.querySelectorAll(".action-delete");
  for (var j = 0; j < botonesEliminar.length; j++) {
    botonesEliminar[j].addEventListener("click", function (evento) {
      eliminarEgresado(evento.target.getAttribute("data-id"));
    });
  }
}

// ---------- Volver el formulario al modo "agregar" ----------
function volverAModoAgregar() {
  idEnEdicion = null;
  tituloForm.textContent = "Registrar egresado manualmente";
  botonGuardar.textContent = "Guardar egresado";
}

// ---------- Cargar los datos de un egresado para editarlo ----------
function cargarParaEditar(id) {
  var egresado = buscarPorId("egresados", id);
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

// ---------- Eliminar un egresado ----------
function eliminarEgresado(id) {
  var confirmacion = confirm("¿Estás seguro de que deseas eliminar este egresado?");
  if (!confirmacion) {
    return;
  }

  // No se puede eliminar un egresado que ya tiene titulos registrados.
  var titulos = obtenerDatos("titulos");
  var tieneTitulos = false;
  for (var i = 0; i < titulos.length; i++) {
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

// Si se cancela el formulario, tambien se sale del modo edicion.
botonCancelar.addEventListener("click", function () {
  volverAModoAgregar();
});

// ---------- Formulario: registrar / editar egresado ----------
limpiarErrorAlEscribir(formEgresado);

formEgresado.addEventListener("submit", function (evento) {
  evento.preventDefault();
  limpiarErroresFormulario(formEgresado);

  var egresados = obtenerDatos("egresados");
  var formularioValido = true;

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
    // El correo no puede repetirse (salvo que sea el mismo egresado que se está editando)
    for (var i = 0; i < egresados.length; i++) {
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
    // Modo agregar: crea un egresado nuevo con el perfil profesional vacío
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
    // Modo editar: actualiza el egresado existente
    for (var j = 0; j < egresados.length; j++) {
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

// ---------- Formulario: importar egresados por CSV (RF-03) ----------
var formCsv = document.getElementById("form-csv");
var campoArchivoCsv = document.getElementById("archivo-csv");

formCsv.addEventListener("submit", function (evento) {
  evento.preventDefault();

  var archivo = campoArchivoCsv.files[0];
  if (!archivo) {
    mostrarMensaje("csv-feedback", "Seleccioná un archivo CSV para importar.", "error");
    return;
  }

  var lector = new FileReader();

  lector.onload = function () {
    procesarCsv(lector.result);
  };

  lector.readAsText(archivo);
});

// El archivo CSV debe traer, en este orden fijo y sin encabezado con
// otros nombres: identificacion,nombreCompleto,correo,telefono,fechaRegistro
function procesarCsv(textoArchivo) {
  var lineas = textoArchivo.split("\n");
  var egresados = obtenerDatos("egresados");
  var correosDelArchivo = []; // para detectar duplicados dentro del mismo CSV

  var totalImportados = 0;
  var totalInvalidas = 0;
  var totalDuplicadas = 0;

  // Se empieza en 1 para saltar la línea de encabezado
  for (var i = 1; i < lineas.length; i++) {
    var linea = lineas[i].trim();

    if (esVacio(linea)) {
      continue;
    }

    var columnas = linea.split(",");

    if (columnas.length < 5) {
      totalInvalidas++;
      continue;
    }

    var identificacion = columnas[0].trim();
    var nombreCompleto = columnas[1].trim();
    var correo = columnas[2].trim();
    var telefono = columnas[3].trim();
    var fechaRegistro = columnas[4].trim();

    if (esVacio(identificacion) || esVacio(nombreCompleto) || esVacio(correo) || esVacio(telefono) || esVacio(fechaRegistro)) {
      totalInvalidas++;
      continue;
    }

    var correoRepetido = false;

    // Ya está guardado en Local Storage
    for (var j = 0; j < egresados.length; j++) {
      if (egresados[j].correo.toLowerCase() === correo.toLowerCase()) {
        correoRepetido = true;
      }
    }

    // Repetido dentro del mismo archivo
    for (var k = 0; k < correosDelArchivo.length; k++) {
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

// ---------- Mostrar la tabla al cargar la página ----------
renderizarTabla();

// ---------- Cerrar sesión ----------
document.getElementById("btn-cerrar-sesion").addEventListener("click", function () {
  cerrarSesion();
  window.location.href = URL_LANDING;
});
