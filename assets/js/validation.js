// validation.js
// Funciones sencillas para validar campos de formularios y mostrar
// los mensajes de error debajo de cada campo.

function esVacio(valor) {
  return valor.trim() === "";
}

function esCorreoValido(correo) {
  var patron = /\S+@\S+\.\S+/;
  return patron.test(correo.trim());
}

function esTelefonoValido(telefono) {
  return telefono.trim().length >= 8;
}

function esNumeroValido(valor) {
  return valor !== "" && !isNaN(valor);
}

function esLargoMinimo(valor, minimo) {
  return valor.trim().length >= minimo;
}

// Muestra un mensaje de error debajo del campo (dentro de su .form-field)
function mostrarError(campo, mensaje) {
  var contenedor = campo.closest(".form-field");
  if (!contenedor) {
    contenedor = campo.parentElement;
  }

  contenedor.classList.add("has-error");

  var errorExistente = contenedor.querySelector(".field-error");
  if (errorExistente) {
    errorExistente.remove();
  }

  var mensajeError = document.createElement("span");
  mensajeError.className = "field-error";
  mensajeError.textContent = mensaje;
  contenedor.appendChild(mensajeError);
}

// Quita el mensaje de error de un campo
function limpiarError(campo) {
  var contenedor = campo.closest(".form-field");
  if (!contenedor) {
    contenedor = campo.parentElement;
  }

  contenedor.classList.remove("has-error");

  var errorExistente = contenedor.querySelector(".field-error");
  if (errorExistente) {
    errorExistente.remove();
  }
}

// Quita todos los mensajes de error de un formulario
function limpiarErroresFormulario(form) {
  var camposConError = form.querySelectorAll(".has-error");
  for (var i = 0; i < camposConError.length; i++) {
    camposConError[i].classList.remove("has-error");
  }

  var mensajesError = form.querySelectorAll(".field-error");
  for (var i = 0; i < mensajesError.length; i++) {
    mensajesError[i].remove();
  }
}

// Hace que el mensaje de error de un campo desaparezca apenas el
// usuario empieza a corregirlo.
function limpiarErrorAlEscribir(form) {
  form.addEventListener("input", function (evento) {
    limpiarError(evento.target);
  });
  form.addEventListener("change", function (evento) {
    limpiarError(evento.target);
  });
}

// Muestra un mensaje general de éxito o error arriba del formulario
// (necesita un elemento con esa id y la clase "form-feedback" en el HTML).
function mostrarMensaje(idElemento, mensaje, tipo) {
  var elemento = document.getElementById(idElemento);
  elemento.textContent = mensaje;
  elemento.classList.remove("form-feedback--success", "form-feedback--error");
  elemento.classList.add("is-visible", "form-feedback--" + tipo);
}
