let URL_INICIO = "../Inicio/Frontend/index.html";

let formLogin = document.getElementById("form-login");
let campoCorreo = document.getElementById("correo");
let campoPassword = document.getElementById("password");

if (obtenerSesion() !== null) {
  window.location.href = URL_INICIO;
}

limpiarErrorAlEscribir(formLogin);

formLogin.addEventListener("submit", function (evento) {
  evento.preventDefault();
  limpiarErroresFormulario(formLogin);

  let formularioValido = true;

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

  let sesion = iniciarSesion(campoCorreo.value.trim(), campoPassword.value);

  if (sesion === null) {
    mostrarMensaje("login-error", "Correo o contraseña incorrectos. Probá con una de las cuentas de prueba de abajo.", "error");
    return;
  }

  mostrarMensaje("login-error", "Sesión iniciada, redirigiendo…", "success");
  window.location.href = URL_INICIO;
});

let botonesUsarCuenta = document.querySelectorAll(".btn-usar-cuenta");
for (let i = 0; i < botonesUsarCuenta.length; i++) {
  botonesUsarCuenta[i].addEventListener("click", function (evento) {
    let boton = evento.target;
    campoCorreo.value = boton.getAttribute("data-correo");
    campoPassword.value = boton.getAttribute("data-password");
    limpiarErroresFormulario(formLogin);
    campoCorreo.scrollIntoView({ behavior: "smooth", block: "center" });
  });
}
