  inicializarDatos('escuelas', [
    { id: 'esc-1', nombre: 'Escuela de Ingeniería del Software', sigla: 'SOFT', descripcion: 'Desarrollo de software, arquitectura y calidad.' },
    { id: 'esc-2', nombre: 'Escuela de Ciberseguridad', sigla: 'CYBER', descripcion: 'Seguridad de la información y ciberdefensa.' },
    { id: 'esc-3', nombre: 'Escuela de Sistemas Inteligentes', sigla: 'ISYS', descripcion: 'Inteligencia artificial y ciencia de datos.' }
  ]);

  inicializarDatos('carreras', [
    { id: 'car-1', nombre: 'Ingeniería de Software', escuelaId: 'esc-1', codigo: 'ISW-01', duracionCuatrimestres: 12 },
    { id: 'car-2', nombre: 'Ciberseguridad', escuelaId: 'esc-2', codigo: 'CYB-01', duracionCuatrimestres: 10 },
    { id: 'car-3', nombre: 'Maestría en Inteligencia Artificial', escuelaId: 'esc-3', codigo: 'MIA-01', duracionCuatrimestres: 6 }
  ]);

  inicializarDatos('egresados', [
    {
      id: 'eg-1', identificacion: '1-0234-0567', nombreCompleto: 'María Gutiérrez Solano',
      correo: 'maria.gutierrez@ucenfotec.ac.cr', telefono: '+506 8888-1234', fechaRegistro: '2022-11-28',
      lugaresTrabajo: 'Intel Costa Rica', correoPersonal: 'maria.gutierrez@gmail.com',
      empresaActual: 'Intel Costa Rica', puestoActual: 'Ingeniera de Software Sr.',
      areaProfesional: 'Ingeniería de Software', linkedin: '', portafolio: ''
    },
    {
      id: 'eg-2', identificacion: '1-0345-0678', nombreCompleto: 'Saúl López',
      correo: 'slopeza@cenfotec.ac.cr', telefono: '+506 8888-2222', fechaRegistro: '2024-03-10',
      lugaresTrabajo: '', correoPersonal: '', empresaActual: '', puestoActual: '',
      areaProfesional: 'Ingeniería de Software', linkedin: '', portafolio: ''
    },
    {
      id: 'eg-3', identificacion: '1-0456-0789', nombreCompleto: 'Esteban Rodríguez',
      correo: 'erodriguez@cenfotec.ac.cr', telefono: '+506 8888-3333', fechaRegistro: '2023-06-15',
      lugaresTrabajo: '', correoPersonal: '', empresaActual: '', puestoActual: '',
      areaProfesional: 'Diseño de Videojuegos', linkedin: '', portafolio: ''
    },
    {
      id: 'eg-4', identificacion: '1-0567-0890', nombreCompleto: 'Krystel Porras',
      correo: 'kporras@cenfotec.ac.cr', telefono: '+506 8888-4444', fechaRegistro: '2022-09-01',
      lugaresTrabajo: '', correoPersonal: '', empresaActual: '', puestoActual: '',
      areaProfesional: 'Ingeniería de Software', linkedin: '', portafolio: ''
    }
  ]);

  inicializarDatos('titulos', [
    { id: 'tit-1', egresadoId: 'eg-1', tipoPrograma: 'Bachillerato', carreraId: 'car-1', escuelaId: 'esc-1', anioGraduacion: 2022, estado: 'Vigente' },
    { id: 'tit-2', egresadoId: 'eg-1', tipoPrograma: 'Técnico', carreraId: 'car-1', escuelaId: 'esc-1', anioGraduacion: 2020, estado: 'Vigente' },
    { id: 'tit-3', egresadoId: 'eg-2', tipoPrograma: 'Bachillerato', carreraId: 'car-1', escuelaId: 'esc-1', anioGraduacion: 2024, estado: 'Vigente' },
    { id: 'tit-4', egresadoId: 'eg-4', tipoPrograma: 'Bachillerato', carreraId: 'car-1', escuelaId: 'esc-1', anioGraduacion: 2022, estado: 'Vigente' }
  ]);

  inicializarDatos('usuarios', [
    { id: 'user-registro', correo: 'registro@cenfotec.ac.cr', password: 'registro123', rol: 'registro', nombreCompleto: 'Personal de Registro' },
    { id: 'user-bienestar', correo: 'bienestar@cenfotec.ac.cr', password: 'bienestar123', rol: 'bienestar', nombreCompleto: 'Bienestar Estudiantil' },
    { id: 'user-egresado', correo: 'maria.gutierrez@ucenfotec.ac.cr', password: 'egresado123', rol: 'egresado', nombreCompleto: 'María Gutiérrez Solano', egresadoId: 'eg-1' }
  ]);

  inicializarDatos('actividades', [
    { id: 'act-1', titulo: 'SumoBot 2026', descripcion: 'Competencia robótica.', fecha: '2026-05-17', modalidad: 'Virtual', publicoObjetivo: 'Todos los egresados', duracionEstimada: '2 días' },
    { id: 'act-2', titulo: 'Taller: Introducción al Ethical Hacking', descripcion: 'Fundamentos de hacking ético con expertos de la industria.', fecha: '2026-06-10', modalidad: 'Virtual en vivo', publicoObjetivo: 'Estudiantes y egresados', duracionEstimada: '3 horas' },
    { id: 'act-3', titulo: 'CyberTech 2026', descripcion: 'Congreso de ciberseguridad más grande de Costa Rica.', fecha: '2026-07-02', modalidad: 'Presencial', publicoObjetivo: 'Todos', duracionEstimada: '2 días' },
    { id: 'act-4', titulo: 'Charla: Tendencias en IA', descripcion: 'Panel sobre el futuro de la inteligencia artificial.', fecha: '2026-04-20', modalidad: 'Virtual', publicoObjetivo: 'Todos', duracionEstimada: '1.5 horas' },
    { id: 'act-5', titulo: 'MakerFaire CENFOTEC', descripcion: 'Talleres, exposición de proyectos, Sumobot San José y más...', fecha: '2026-08-15', modalidad: 'Presencial', publicoObjetivo: 'Comunidad general', duracionEstimada: '1 día' },
    { id: 'act-6', titulo: 'Expocenfo', descripcion: 'Exposición anual de proyectos institucionales.', fecha: '2026-09-05', modalidad: 'Presencial', publicoObjetivo: 'Todos', duracionEstimada: '1 día' }
  ]);

  (function corregirActividadesConocidas() {
    let actividadesGuardadas = obtenerDatos('actividades');
    let correcciones = {
      'act-1': { titulo: 'SumoBot 2026', descripcion: 'Competencia robótica.' },
      'act-3': { titulo: 'CyberTech 2026', descripcion: 'Congreso de ciberseguridad más grande de Costa Rica.' },
      'act-5': { titulo: 'MakerFaire CENFOTEC', descripcion: 'Talleres, exposición de proyectos, Sumobot San José y más...' }
    };
    let huboCambios = false;
    for (let i = 0; i < actividadesGuardadas.length; i++) {
      let correccion = correcciones[actividadesGuardadas[i].id];
      if (correccion && (actividadesGuardadas[i].titulo !== correccion.titulo || actividadesGuardadas[i].descripcion !== correccion.descripcion)) {
        actividadesGuardadas[i].titulo = correccion.titulo;
        actividadesGuardadas[i].descripcion = correccion.descripcion;
        huboCambios = true;
      }
    }
    if (huboCambios) {
      guardarDatos('actividades', actividadesGuardadas);
    }
  })();

  inicializarDatos('propuestasActividades', [
    { id: 'prop-1', titulo: 'Conversatorio de emprendimiento tech', descripcion: 'Egresados emprendedores comparten su experiencia.', publicoObjetivo: 'Egresados', modalidad: 'Virtual', duracionEstimada: '2 horas', egresadoId: 'eg-1', estado: 'Pendiente', observaciones: '' },
    { id: 'prop-2', titulo: 'Taller de liderazgo técnico', descripcion: 'Cómo liderar equipos de desarrollo.', publicoObjetivo: 'Egresados', modalidad: 'Presencial', duracionEstimada: '3 horas', egresadoId: 'eg-2', estado: 'En revisión', observaciones: '' },
    { id: 'prop-3', titulo: 'Hackathon solidario', descripcion: 'Desarrollo de soluciones para ONG locales.', publicoObjetivo: 'Todos', modalidad: 'Híbrida', duracionEstimada: '2 días', egresadoId: 'eg-4', estado: 'Aprobada', observaciones: 'Coordinar con Bienestar la logística.' }
  ]);

  inicializarDatos('voluntariados', [
    { id: 'vol-1', tipo: 'Charlas', descripcion: 'Compartí tu experiencia profesional con estudiantes activos.' },
    { id: 'vol-2', tipo: 'Talleres', descripcion: 'Impartí un taller práctico en tu área de especialidad.' },
    { id: 'vol-3', tipo: 'Jurados de proyectos', descripcion: 'Evaluá proyectos finales de los estudiantes.' }
  ]);

  inicializarDatos('comunidades', [
    { id: 'com-1', nombre: 'IA & Data', area: 'IA/Data', descripcion: 'Comunidad de inteligencia artificial y ciencia de datos.', miembros: 128 },
    { id: 'com-2', nombre: 'Ciberseguridad CR', area: 'Ciberseguridad', descripcion: 'Profesionales de seguridad de la información.', miembros: 96 },
    { id: 'com-3', nombre: 'Desarrollo Web', area: 'Desarrollo Web', descripcion: 'Frontend, backend y todo lo intermedio.', miembros: 154 },
    { id: 'com-4', nombre: 'Emprendedores Tech', area: 'Emprendimiento', descripcion: 'Egresados construyendo sus propias empresas.', miembros: 47 }
  ]);

  inicializarDatos('membresiasComunidades', [
    { id: 'mem-1', egresadoId: 'eg-1', comunidadId: 'com-2' }
  ]);

  (function asegurarMembresiaDemo() {
    let membresiasGuardadas = obtenerDatos('membresiasComunidades');
    let yaExiste = membresiasGuardadas.some(function (m) {
      return m.egresadoId === 'eg-1' && m.comunidadId === 'com-2';
    });
    if (!yaExiste) {
      membresiasGuardadas.push({ id: 'mem-1', egresadoId: 'eg-1', comunidadId: 'com-2' });
      guardarDatos('membresiasComunidades', membresiasGuardadas);
    }
  })();

  inicializarDatos('mentores', [
    { id: 'ment-1', egresadoId: 'eg-1', areaExperiencia: 'Ingeniería de Software', especialidades: 'Arquitectura de software, backend', aniosExperiencia: 6, disponibilidad: 'Fines de semana' },
    { id: 'ment-2', egresadoId: 'eg-4', areaExperiencia: 'Ciberseguridad', especialidades: 'Pentesting, análisis forense', aniosExperiencia: 4, disponibilidad: 'Entre semana, noches' },
    { id: 'ment-3', egresadoId: 'eg-2', areaExperiencia: 'Desarrollo Web', especialidades: 'Frontend, UX', aniosExperiencia: 3, disponibilidad: 'Flexible' }
  ]);

  inicializarDatos('mentorias', [
    { id: 'men-1', mentorId: 'ment-1', egresadoId: 'eg-2', tema: 'Arquitectura de microservicios', modalidad: 'Virtual', fechaInicio: '2026-03-01', fechaFin: '2026-05-01', estado: 'Activa', observaciones: '' },
    { id: 'men-2', mentorId: 'ment-2', egresadoId: 'eg-3', tema: 'Introducción a pentesting', modalidad: 'Virtual', fechaInicio: '2026-04-10', fechaFin: '2026-06-10', estado: 'Pendiente', observaciones: '' },
    { id: 'men-3', mentorId: 'ment-3', egresadoId: 'eg-4', tema: 'Portafolio frontend', modalidad: 'Presencial', fechaInicio: '2026-01-15', fechaFin: '2026-02-15', estado: 'Finalizada', observaciones: 'Mentoría completada con éxito.' }
  ]);

  inicializarDatos('oportunidades', [
    { id: 'op-1', empresa: 'Softtek', puesto: 'Desarrollador Full Stack', descripcion: 'Buscamos desarrollador con experiencia en Node.js y React.', areaProfesional: 'Desarrollo Web', modalidad: 'Remoto', ubicacion: 'Costa Rica', fechaPublicacion: '2026-06-01', fechaVencimiento: '2026-07-15', contacto: 'empleo@softtek.com', estado: 'Publicada' },
    { id: 'op-2', empresa: 'Gamer Studios', puesto: 'Diseñador de Videojuegos', descripcion: 'Diseñador con experiencia en Unity y narrativa interactiva.', areaProfesional: 'Diseño de Videojuegos', modalidad: 'Presencial', ubicacion: 'San José', fechaPublicacion: '2026-05-20', fechaVencimiento: '2026-06-30', contacto: 'rrhh@gamerstudios.com', estado: 'Publicada' },
    { id: 'op-3', empresa: 'Intel Costa Rica', puesto: 'Ingeniero de Software Sr.', descripcion: 'Rol senior en el equipo de arquitectura de plataformas.', areaProfesional: 'Ingeniería de Software', modalidad: 'Híbrido', ubicacion: 'Belén, Heredia', fechaPublicacion: '2026-06-10', fechaVencimiento: '2026-08-01', contacto: 'careers@intel.com', estado: 'Publicada' },
    { id: 'op-4', empresa: 'Grupo Numo', puesto: 'Especialista en Ciberseguridad', descripcion: 'Monitoreo y respuesta a incidentes de seguridad.', areaProfesional: 'Ciberseguridad', modalidad: 'Remoto', ubicacion: 'Costa Rica', fechaPublicacion: '2026-04-01', fechaVencimiento: '2026-05-01', contacto: 'talento@numo.com', estado: 'Vencida' }
  ]);

  inicializarDatos('comunicados', [
    { id: 'not-1', titulo: 'CyberTech 2026: Inscripciones abiertas', contenido: 'Ya puedes inscribirte al congreso de ciberseguridad más grande de Costa Rica.', fechaPublicacion: '2026-06-01', publicoObjetivo: 'Todos' },
    { id: 'not-2', titulo: '¡Actualiza tus datos y mantente conectado!', contenido: 'Mantén tu información actualizada para recibir invitaciones, noticias y oportunidades exclusivas.', fechaPublicacion: '2026-05-15', publicoObjetivo: 'Todos' },
    { id: 'not-3', titulo: 'Nuevo convenio con Intel Costa Rica', contenido: 'La universidad firmó un convenio de prácticas y empleabilidad con Intel Costa Rica.', fechaPublicacion: '2026-04-28', publicoObjetivo: 'Escuela de Ingeniería del Software' }
  ]);

  (function corregirComunicadosConocidos() {
    let comunicadosGuardados = obtenerDatos('comunicados');
    let huboCambios = false;
    for (let i = 0; i < comunicadosGuardados.length; i++) {
      if (comunicadosGuardados[i].id === 'not-1' && comunicadosGuardados[i].titulo !== 'CyberTech 2026: Inscripciones abiertas') {
        comunicadosGuardados[i].titulo = 'CyberTech 2026: Inscripciones abiertas';
        huboCambios = true;
      }
    }
    if (huboCambios) {
      guardarDatos('comunicados', comunicadosGuardados);
    }
  })();
