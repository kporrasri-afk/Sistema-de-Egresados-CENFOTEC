// login.js
// Logica de la pagina de inicio de sesion: valida el formulario, llama
// iniciarSesion() (de session.js) y llena los campos si el usuario hace
// clic en una de las cuentas de prueba.

var URL_INICIO = "../Inicio/Frontend/index.html";

var formLogin = document.getElementById("form-login");
var campoCorreo = document.getElementById("correo");
var campoPassword = document.getElementById("password");

// Si ya hay sesión activa, no tiene sentido ver el login de nuevo.
if (obtenerSesion() !== null) {
  window.location.href = URL_INICIO;
}

limpiarErrorAlEscribir(formLogin);

formLogin.addEventListener("submit", function (evento) {
  evento.preventDefault();
  limpiarErroresFormulario(formLogin);

  var formularioValido = true;

  if (esVacio(campoCorreo.value)) {
    mostrarError(campoCorreo, "Ingresá tu correo electrónico.");
    formularioValido = false;
  } else if (!esCorreoValido(campoCorreo.value)) {
    mostrarError(campoCorreo, "Ingresá un correo electrónico válido.");
    formularioValido = false;
  }

  if (esVacio(campoPassword.value)) {
    mostrarError(campoPassword, "Ingresá tu contraseña.");
    formularioValido = false;
  }

  if (!formularioValido) {
    return;
  }

  var sesion = iniciarSesion(campoCorreo.value.trim(), campoPassword.value);

  if (sesion === null) {
    mostrarMensaje("login-error", "Correo o contraseña incorrectos. Probá con una de las cuentas de prueba de abajo.", "error");
    return;
  }

  mostrarMensaje("login-error", "Sesión iniciada, redirigiendo…", "success");
  window.location.href = URL_INICIO;
});

// ---------- Botones "Usar cuenta" ----------
var botonesUsarCuenta = document.querySelectorAll(".btn-usar-cuenta");
for (var i = 0; i < botonesUsarCuenta.length; i++) {
  botonesUsarCuenta[i].addEventListener("click", function (evento) {
    var boton = evento.target;
    campoCorreo.value = boton.getAttribute("data-correo");
    campoPassword.value = boton.getAttribute("data-password");
    limpiarErroresFormulario(formLogin);
    campoCorreo.scrollIntoView({ behavior: "smooth", block: "center" });
  });
}
