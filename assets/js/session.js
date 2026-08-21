function iniciarSesion(correo, password) {
  let usuarios = obtenerDatos("usuarios");
  let usuarioEncontrado = null;

  for (let i = 0; i < usuarios.length; i++) {
    if (usuarios[i].correo.toLowerCase() === correo.toLowerCase() && usuarios[i].password === password) {
      usuarioEncontrado = usuarios[i];
    }
  }

  if (usuarioEncontrado === null) {
    return null;
  }

  let sesion = {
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
  let sesionGuardada = localStorage.getItem("sesion");

  if (sesionGuardada === null) {
    return null;
  }

  return JSON.parse(sesionGuardada);
}

function registrarUsuario(nombreCompleto, correo, telefono, rol, password) {
  let usuarios = obtenerDatos("usuarios");

  for (let i = 0; i < usuarios.length; i++) {
    if (usuarios[i].correo.toLowerCase() === correo.toLowerCase()) {
      return { exito: false, mensaje: "Ya existe una cuenta con ese correo." };
    }
  }

  let idUsuario = generarId("user");
  let egresadoId = null;

  if (rol === "egresado") {
    egresadoId = generarId("eg");
    let egresados = obtenerDatos("egresados");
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

  let sesion = { usuarioId: idUsuario, rol: rol, nombreCompleto: nombreCompleto, egresadoId: egresadoId };
  localStorage.setItem("sesion", JSON.stringify(sesion));

  return { exito: true, sesion: sesion };
}

function protegerPagina(urlLogin) {
  let sesion = obtenerSesion();

  if (sesion === null) {
    window.location.href = urlLogin;
    return null;
  }

  mostrarSegunRol(sesion.rol);
  return sesion;
}

function mostrarSegunRol(rol) {
  let elementos = document.querySelectorAll("[data-role]");

  for (let i = 0; i < elementos.length; i++) {
    let rolesPermitidos = elementos[i].getAttribute("data-role").split(",");
    let permitido = false;

    for (let j = 0; j < rolesPermitidos.length; j++) {
      if (rolesPermitidos[j].trim() === rol) {
        permitido = true;
      }
    }

    elementos[i].hidden = !permitido;
  }
}
