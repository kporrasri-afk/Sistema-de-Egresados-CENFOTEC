function esVacio(valor) {
  return valor.trim() === "";
}

function esCorreoValido(correo) {
  let patron = /\S+@\S+\.\S+/;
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

function mostrarError(campo, mensaje) {
  let contenedor = campo.closest(".form-field");
  if (!contenedor) {
    contenedor = campo.parentElement;
  }

  contenedor.classList.add("has-error");

  let errorExistente = contenedor.querySelector(".field-error");
  if (errorExistente) {
    errorExistente.remove();
  }

  let mensajeError = document.createElement("span");
  mensajeError.className = "field-error";
  mensajeError.textContent = mensaje;
  contenedor.appendChild(mensajeError);
}

function limpiarError(campo) {
  let contenedor = campo.closest(".form-field");
  if (!contenedor) {
    contenedor = campo.parentElement;
  }

  contenedor.classList.remove("has-error");

  let errorExistente = contenedor.querySelector(".field-error");
  if (errorExistente) {
    errorExistente.remove();
  }
}

function limpiarErroresFormulario(form) {
  let camposConError = form.querySelectorAll(".has-error");
  for (let i = 0; i < camposConError.length; i++) {
    camposConError[i].classList.remove("has-error");
  }

  let mensajesError = form.querySelectorAll(".field-error");
  for (let i = 0; i < mensajesError.length; i++) {
    mensajesError[i].remove();
  }
}

function limpiarErrorAlEscribir(form) {
  form.addEventListener("input", function (evento) {
    limpiarError(evento.target);
  });
  form.addEventListener("change", function (evento) {
    limpiarError(evento.target);
  });
}

function mostrarMensaje(idElemento, mensaje, tipo) {
  let elemento = document.getElementById(idElemento);
  elemento.textContent = mensaje;
  elemento.classList.remove("form-feedback--success", "form-feedback--error");
  elemento.classList.add("is-visible", "form-feedback--" + tipo);
}
