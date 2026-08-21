function obtenerDatos(nombre) {
  let datosGuardados = localStorage.getItem(nombre);

  if (datosGuardados === null) {
    return [];
  }

  return JSON.parse(datosGuardados);
}

function guardarDatos(nombre, lista) {
  localStorage.setItem(nombre, JSON.stringify(lista));
}

function inicializarDatos(nombre, datosPorDefecto) {
  if (localStorage.getItem(nombre) === null) {
    guardarDatos(nombre, datosPorDefecto);
  }
}

function generarId(prefijo) {
  return prefijo + "-" + Date.now();
}

function buscarPorId(nombre, id) {
  let lista = obtenerDatos(nombre);

  for (let i = 0; i < lista.length; i++) {
    if (lista[i].id === id) {
      return lista[i];
    }
  }

  return null;
}

function eliminarPorId(nombre, id) {
  let lista = obtenerDatos(nombre);
  let listaNueva = [];

  for (let i = 0; i < lista.length; i++) {
    if (lista[i].id !== id) {
      listaNueva.push(lista[i]);
    }
  }

  guardarDatos(nombre, listaNueva);
}

function obtenerColorComunidad(area) {
  let colores = {
    "IA/Data": "var(--accent-blue)",
    "Ciberseguridad": "var(--accent-teal)",
    "Desarrollo Web": "var(--accent-violet)",
    "Emprendimiento": "var(--accent-pink)"
  };
  return colores[area] || "var(--accent-purple)";
}
