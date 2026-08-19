// storage.js
// Funciones para guardar y leer información en Local Storage.
// Cada "colección" (egresados, carreras, usuarios, etc.) se guarda
// como una lista bajo su propio nombre.

function obtenerDatos(nombre) {
  var datosGuardados = localStorage.getItem(nombre);

  if (datosGuardados === null) {
    return [];
  }

  return JSON.parse(datosGuardados);
}

function guardarDatos(nombre, lista) {
  localStorage.setItem(nombre, JSON.stringify(lista));
}

// Solo guarda los datos por defecto si todavía no existe nada guardado.
// Así no borramos lo que el usuario ya haya creado/editado.
function inicializarDatos(nombre, datosPorDefecto) {
  if (localStorage.getItem(nombre) === null) {
    guardarDatos(nombre, datosPorDefecto);
  }
}

function generarId(prefijo) {
  return prefijo + "-" + Date.now();
}

function buscarPorId(nombre, id) {
  var lista = obtenerDatos(nombre);

  for (var i = 0; i < lista.length; i++) {
    if (lista[i].id === id) {
      return lista[i];
    }
  }

  return null;
}

function eliminarPorId(nombre, id) {
  var lista = obtenerDatos(nombre);
  var listaNueva = [];

  for (var i = 0; i < lista.length; i++) {
    if (lista[i].id !== id) {
      listaNueva.push(lista[i]);
    }
  }

  guardarDatos(nombre, listaNueva);
}
