let URL_INICIO = "../Inicio/Frontend/index.html";
let CODIGO_SEGURIDAD_VALIDO = "1234";

let formRegistro = document.getElementById("form-registro");
let campoRol = document.getElementById("reg-rol");
let avisoCodigo = document.getElementById("aviso-codigo");
let campoCodigoWrap = document.getElementById("campo-codigo");
let campoCodigo = document.getElementById("reg-codigo");

if (obtenerSesion() !== null) {
  window.location.href = URL_INICIO;
}

function rolNecesitaCodigo(rol) {
  return rol === "registro" || rol === "bienestar";
}

campoRol.addEventListener("change", function () {
  let necesitaCodigo = rolNecesitaCodigo(campoRol.value);
  avisoCodigo.hidden = campoRol.value === "";
  campoCodigoWrap.hidden = !necesitaCodigo;
  if (!necesitaCodigo) {
    campoCodigo.value = "";
    limpiarError(campoCodigo);
  }
});

limpiarErrorAlEscribir(formRegistro);

formRegistro.addEventListener("submit", function (evento) {
  evento.preventDefault();
  limpiarErroresFormulario(formRegistro);

  let campoNombre = document.getElementById("reg-nombre");
  let campoApellidos = document.getElementById("reg-apellidos");
  let campoCorreo = document.getElementById("reg-correo");
  let campoTelefono = document.getElementById("reg-telefono");
  let campoPassword = document.getElementById("reg-password");
  let campoPassword2 = document.getElementById("reg-password2");
  let campoTerminos = document.getElementById("reg-terminos");
  let campoPrivacidad = document.getElementById("reg-privacidad");
  let formularioValido = true;

  if (esVacio(campoNombre.value) || !esLargoMinimo(campoNombre.value, 2)) {
    mostrarError(campoNombre, "Ingresá tu nombre.");
    formularioValido = false;
  }

  if (esVacio(campoApellidos.value) || !esLargoMinimo(campoApellidos.value, 2)) {
    mostrarError(campoApellidos, "Ingresá tus apellidos.");
    formularioValido = false;
  }

  if (esVacio(campoCorreo.value)) {
    mostrarError(campoCorreo, "Ingresá tu correo electrónico.");
    formularioValido = false;
  } else if (!esCorreoValido(campoCorreo.value)) {
    mostrarError(campoCorreo, "Ingresá un correo electrónico válido.");
    formularioValido = false;
  }

  if (!esVacio(campoTelefono.value) && !esTelefonoValido(campoTelefono.value)) {
    mostrarError(campoTelefono, "Ingresá un teléfono válido (mínimo 8 dígitos).");
    formularioValido = false;
  }

  if (esVacio(campoRol.value)) {
    mostrarError(campoRol, "Seleccioná un rol.");
    formularioValido = false;
  }

  if (rolNecesitaCodigo(campoRol.value)) {
    if (campoCodigo.value.trim() !== CODIGO_SEGURIDAD_VALIDO) {
      mostrarError(campoCodigo, "El código de seguridad no es correcto.");
      formularioValido = false;
    }
  }

  if (esVacio(campoPassword.value) || !esLargoMinimo(campoPassword.value, 6)) {
    mostrarError(campoPassword, "La contraseña debe tener al menos 6 caracteres.");
    formularioValido = false;
  }

  if (campoPassword2.value !== campoPassword.value) {
    mostrarError(campoPassword2, "Las contraseñas no coinciden.");
    formularioValido = false;
  }

  if (!campoTerminos.checked || !campoPrivacidad.checked) {
    mostrarMensaje("registro-error", "Tenés que aceptar los términos y el aviso de privacidad para continuar.", "error");
    formularioValido = false;
  }

  if (!formularioValido) {
    return;
  }

  let nombreCompleto = campoNombre.value.trim() + " " + campoApellidos.value.trim();
  let resultado = registrarUsuario(nombreCompleto, campoCorreo.value.trim(), campoTelefono.value.trim(), campoRol.value, campoPassword.value);

  if (!resultado.exito) {
    mostrarMensaje("registro-error", resultado.mensaje, "error");
    return;
  }

  mostrarMensaje("registro-error", "¡Cuenta creada! Redirigiendo…", "success");
  window.location.href = URL_INICIO;
});
