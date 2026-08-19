// session.js
// Maneja el inicio de sesión y qué puede ver cada rol (RF-01).
// La sesión activa se guarda en Local Storage bajo la clave "sesion".

function iniciarSesion(correo, password) {
  var usuarios = obtenerDatos("usuarios");
  var usuarioEncontrado = null;

  for (var i = 0; i < usuarios.length; i++) {
    if (usuarios[i].correo.toLowerCase() === correo.toLowerCase() && usuarios[i].password === password) {
      usuarioEncontrado = usuarios[i];
    }
  }

  if (usuarioEncontrado === null) {
    return null;
  }

  var sesion = {
    usuarioId: usuarioEncontrado.id,
    rol: usuarioEncontrado.rol,
    nombreCompleto: usuarioEncontrado.nombreCompleto,
    egresadoId: usuarioEncontrado.egresadoId || null
  };

  localStorage.setItem("sesion", JSON.stringify(sesion));
  return sesion;
}

function cerrarSesion() {
  localStorage.removeItem("sesion");
}

function obtenerSesion() {
  var sesionGuardada = localStorage.getItem("sesion");

  if (sesionGuardada === null) {
    return null;
  }

  return JSON.parse(sesionGuardada);
}

// Registra una cuenta nueva de tipo "egresado" (RF-02, autoservicio).
// Crea el egresado y el usuario, e inicia sesión automáticamente.
function registrarEgresado(nombreCompleto, identificacion, correo, telefono, password) {
  var usuarios = obtenerDatos("usuarios");

  for (var i = 0; i < usuarios.length; i++) {
    if (usuarios[i].correo.toLowerCase() === correo.toLowerCase()) {
      return { exito: false, mensaje: "Ya existe una cuenta con ese correo." };
    }
  }

  var idEgresado = generarId("eg");
  var egresados = obtenerDatos("egresados");
  egresados.push({
    id: idEgresado,
    identificacion: identificacion,
    nombreCompleto: nombreCompleto,
    correo: correo,
    telefono: telefono,
    fechaRegistro: new Date().toISOString().slice(0, 10),
    lugaresTrabajo: "",
    correoPersonal: "",
    empresaActual: "",
    puestoActual: "",
    areaProfesional: "",
    linkedin: "",
    portafolio: ""
  });
  guardarDatos("egresados", egresados);

  var idUsuario = generarId("user");
  usuarios.push({
    id: idUsuario,
    correo: correo,
    password: password,
    rol: "egresado",
    nombreCompleto: nombreCompleto,
    egresadoId: idEgresado
  });
  guardarDatos("usuarios", usuarios);

  var sesion = {
    usuarioId: idUsuario,
    rol: "egresado",
    nombreCompleto: nombreCompleto,
    egresadoId: idEgresado
  };
  localStorage.setItem("sesion", JSON.stringify(sesion));

  return { exito: true, sesion: sesion };
}

// Registra una cuenta nueva de cualquier rol (RF-01, RF-02). Los roles
// "registro" y "bienestar" necesitan el código de seguridad correcto
// (lo revisa quien llama esta función, aquí solo se guarda el usuario).
// Para "egresado" también se crea su registro en la colección egresados.
function registrarUsuario(nombreCompleto, correo, telefono, rol, password) {
  var usuarios = obtenerDatos("usuarios");

  for (var i = 0; i < usuarios.length; i++) {
    if (usuarios[i].correo.toLowerCase() === correo.toLowerCase()) {
      return { exito: false, mensaje: "Ya existe una cuenta con ese correo." };
    }
  }

  var idUsuario = generarId("user");
  var egresadoId = null;

  if (rol === "egresado") {
    egresadoId = generarId("eg");
    var egresados = obtenerDatos("egresados");
    egresados.push({
      id: egresadoId,
      identificacion: "",
      nombreCompleto: nombreCompleto,
      correo: correo,
      telefono: telefono,
      fechaRegistro: new Date().toISOString().slice(0, 10),
      lugaresTrabajo: "",
      correoPersonal: "",
      empresaActual: "",
      puestoActual: "",
      areaProfesional: "",
      linkedin: "",
      portafolio: ""
    });
    guardarDatos("egresados", egresados);
  }

  usuarios.push({
    id: idUsuario,
    correo: correo,
    password: password,
    rol: rol,
    nombreCompleto: nombreCompleto,
    egresadoId: egresadoId
  });
  guardarDatos("usuarios", usuarios);

  var sesion = { usuarioId: idUsuario, rol: rol, nombreCompleto: nombreCompleto, egresadoId: egresadoId };
  localStorage.setItem("sesion", JSON.stringify(sesion));

  return { exito: true, sesion: sesion };
}

// Se llama al inicio de cada página protegida. Si no hay sesión, manda
// al login. Si hay sesión, ajusta la página según el rol.
function protegerPagina(urlLogin) {
  var sesion = obtenerSesion();

  if (sesion === null) {
    window.location.href = urlLogin;
    return null;
  }

  mostrarSegunRol(sesion.rol);
  return sesion;
}

// Oculta todo elemento con data-role que no incluya el rol activo.
// Ejemplo en el HTML: <div data-role="bienestar">...</div>
// o con varios roles: <div data-role="registro,bienestar">...</div>
function mostrarSegunRol(rol) {
  var elementos = document.querySelectorAll("[data-role]");

  for (var i = 0; i < elementos.length; i++) {
    var rolesPermitidos = elementos[i].getAttribute("data-role").split(",");
    var permitido = false;

    for (var j = 0; j < rolesPermitidos.length; j++) {
      if (rolesPermitidos[j].trim() === rol) {
        permitido = true;
      }
    }

    elementos[i].hidden = !permitido;
  }
}
