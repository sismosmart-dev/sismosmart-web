import { makeExtraPages } from "@/lib/page-content/extra-pages/shared";

export const esExtraPages = makeExtraPages({
  technology: {
    eyebrow: "Tecnología",
    metaTitle: "Tecnología: cómo mide SismoSmart",
    metaDescription:
      "Resumen técnico previo al lanzamiento: objetivos de diseño para sensores, registro de eventos y análisis; detección y rendimiento siguen sujetos a validación piloto.",
    title: "Qué hay dentro del dispositivo y cómo te llega el dato",
    description:
      "SismoSmart es un sistema de medición previo al lanzamiento. Esta página describe los objetivos de diseño actuales para detección, registro de eventos e informes, y los separa de las capacidades que aún necesitan evidencia piloto.",
    sections: [
      ["Acelerómetro MEMS", "El diseño actual apunta a un sensor MEMS de clase ADXL355, muestreo triaxial a 250 Hz y un objetivo de ruido documentado. La selección final y las afirmaciones de rendimiento requieren una lista de materiales (BOM) congelada y pruebas de banco."],
      ["Detección STA/LTA", "El método STA/LTA compara niveles de señal en ventanas de tiempo cortas y largas para señalar posibles eventos. Estamos evaluando este enfoque para SismoSmart. Las ventanas, los umbrales y la tasa de detecciones erróneas u omitidas deben verificarse con datos piloto."],
      ["Sirena", "Nuestro objetivo es una sirena en el propio dispositivo que suene como máximo 1 segundo después de que la sacudida supere el umbral, sin necesitar internet ni teléfono. El objetivo de volumen es de al menos 85 dB(A) a 3 metros. La sirena suena cuando la sacudida ya ha empezado; no es una alerta sísmica temprana. El retardo, el volumen y la tasa de falsas alarmas aún no se han medido."],
      ["Registro continuo en el dispositivo", "Nuestro objetivo es registrar sin interrupción al menos 120 días, a 250 muestras por segundo, en una tarjeta de 32 GB dentro del dispositivo. Cuando la tarjeta se llene, se borrarán los datos continuos más antiguos y los eventos se conservarán en un área protegida aparte. Si se pierde la conexión, los eventos quedarán en cola y se enviarán cuando vuelva. Las pruebas de capacidad, de corte eléctrico y de envío aún no se han hecho."],
      ["Confirmación en la nube", "La correlación entre varios dispositivos es un objetivo de diseño. La ventana de disparo, la regla de confirmación y cualquier efecto sobre falsas alarmas deben demostrarse con datos piloto etiquetados."],
      ["Seguimiento de salud estructural", "Los cambios en características de vibración medidas pueden aportar evidencia adicional a un ingeniero. El método sigue en validación y no diagnostica daños ni determina si un edificio es seguro."],
      ["Informe para el ingeniero", "El informe previsto puede resumir movimiento medido con magnitudes estándar de ingeniería. Campos, incertidumbre e interpretación siguen sujetos a validación piloto y revisión profesional."],
      ["Conectividad", "El diseño actual apunta a Ethernet y Wi-Fi: el dispositivo usará Ethernet cuando haya un cable conectado y Wi-Fi cuando no lo haya. La primera configuración se hará por Bluetooth desde el teléfono. La conectividad celular o LoRa pertenece a la hoja de ruta y no se presenta como capacidad desplegada."],
      ["Energía", "El diseño de hardware apunta a alimentación USB-C y a una batería que mantenga el dispositivo en marcha 24 horas durante un corte de luz. La duración real y el comportamiento de envío durante cortes requieren pruebas de banco y piloto."],
      ["Certificación", "La certificación está planificada, no completada. CE/RED, BTK, RoHS, WEEE, FCC u otras aprobaciones solo se afirmarán cuando exista documentación para el modelo y mercado correspondientes."],
    ],
  },
  pilotProgram: {
    eyebrow: "Programa piloto",
    metaTitle: "Solicitud del programa piloto",
    metaDescription:
      "Solicitudes piloto para apartamentos, campus, fábricas y edificios de investigación. Alcance, número de dispositivos, duración y condiciones se acuerdan caso por caso.",
    title: "Queremos ver el dispositivo primero en tu edificio.",
    description:
      "El producto aún no está en venta amplia. Lo que buscamos en esta etapa son pocos sitios serios y gente que nos diga qué no funciona. Si encajas en uno de los cuatro grupos de abajo, el formulario al pie es la entrada.",
    sections: [
      ["Apartamentos", "Un piloto podría comenzar con un punto de medición y valorar sensores en otras plantas según el edificio y la finalidad de las mediciones. Acordaríamos la ubicación y la instalación con la administración."],
      ["Campus y fábricas", "Queremos probar las mediciones fijas en varios edificios. El panel compartido, la conexión y el número de dispositivos por edificio se evaluarán durante el piloto."],
      ["Pilotos municipales", "Queremos estudiar qué información podrían aportar las mediciones de edificios a escala de barrio. La recogida, precisión de ubicación, acceso y uso compartido de datos se definirán antes del trabajo de campo."],
      ["Socios de investigación", "Departamentos universitarios de ingeniería sísmica. Los datos crudos podrían abrirse al análisis académico a cambio de comentarios y de la opción de una publicación conjunta, pero solo con un acuerdo de confidencialidad y uso de datos. Ese flujo todavía no existe."],
      ["Lo que ofrecemos", "El alcance piloto se acuerda caso por caso. Número de dispositivos, duración, propiedad, soporte y condiciones comerciales se fijan en el acuerdo y no se prometen en esta página."],
      ["Lo que pedimos a cambio", "Pediríamos que coordines el acceso y la instalación con la administración o el personal del edificio. Las sesiones de seguimiento ayudarían a mejorar el piloto. Cualquier estudio de caso o intercambio de datos necesitaría un acuerdo aparte."],
      ["De la solicitud a la instalación", "Las solicitudes se revisan junto con las condiciones del edificio, acceso, red, privacidad y seguridad. Plazos, contrato, envío e instalación dependen del piloto seleccionado y se confirman directamente."],
    ],
  },
  investors: {
    eyebrow: "Inversores",
    metaTitle: "Inversores: resumen de la ronda semilla",
    metaDescription:
      "Resumen cualitativo para inversores antes del lanzamiento. Financiación, precios, hoja de ruta y supuestos comerciales actuales se comparten directamente porque pueden cambiar.",
    title: "Después de un terremoto suele faltar información sobre el movimiento de los edificios.",
    description:
      "Tras un terremoto importante, la inspección de edificios puede llevar tiempo. Los residentes y responsables necesitan información fiable mientras los especialistas evalúan las estructuras. SismoSmart estudia cómo los registros de sensores fijos podrían apoyar esas evaluaciones y ayudar a priorizarlas.",
    sections: [
      ["Problema", "Los grandes terremotos pueden generar colas de inspección. SismoSmart investiga si los datos fijos de movimiento del edificio pueden aportar evidencia adicional para priorizar; no sustituye la inspección ni decide la seguridad."],
      ["Por qué ahora", "Los sensores MEMS y el hardware conectado hacen más práctico el monitoreo fijo de menor coste. La economía de componentes y el rendimiento final siguen siendo supuestos hasta congelar el diseño."],
      ["Mercado", "El foco comercial inicial es Türkiye. La expansión posterior depende de demanda validada, certificación, fabricación y socios locales; esta página no publica una cifra de mercado no auditada como hecho actual."],
      ["Producto", "Variantes de hardware, precios, suscripciones y economía unitaria siguen siendo supuestos de planificación. Las condiciones actuales y el modelo financiero se comparten directamente con inversores cualificados."],
      ["Equipo", "El proyecto combina producto y software con aportes de ingeniería civil y sísmica. La composición del equipo y las relaciones de asesoría pueden cambiar; el material de diligencia actual se comparte directamente."],
      ["Competencia", "El panorama incluye alertas oficiales, alertas móviles, instrumentación profesional y otros productos de monitoreo. La hipótesis de SismoSmart es medición fija del edificio y evidencia posterior al evento; la diferenciación requiere validación."],
      ["Hoja de ruta", "La secuencia activa es validación piloto, refinamiento de hardware y software, revisión de evidencia, preparación de certificación y fabricación, y lanzamiento solo cuando se cumplan esos hitos. No hay un trimestre comprometido."],
      ["Ronda semilla", "Importe, autonomía de caja, asignación y supuestos de ayudas o créditos son datos de planificación fechados. Las condiciones actuales de financiación se comparten directamente y no deben inferirse de una cifra pública antigua."],
      ["A quién buscamos", "Inversores ángel y fondos semilla que hayan visto antes una startup de hardware. Los socios con acceso a la regulación, la fabricación y las redes de seguros en Türkiye valen más para nosotros que el dinero rápido. Compartimos la documentación técnica detallada y el modelo financiero bajo acuerdo de confidencialidad."],
    ],
  },
  faq: {
    eyebrow: "FAQ",
    metaTitle: "Preguntas frecuentes",
    metaDescription:
      "Respuestas directas sobre alertas, seguridad del edificio, datos, privacidad, instalación y fechas de lanzamiento.",
    title: "Preguntas frecuentes",
    description:
      "Los productos de terremotos se prometen de más con facilidad. Nosotros intentamos dejar los límites del dispositivo a la vista. Si tu pregunta no está respondida aquí, escribe a info@sismosmart.com.",
    sections: [
      ["¿Este dispositivo me avisará antes del terremoto?", "No. SismoSmart no es un servicio de alerta temprana y no promete aviso previo. Diseñamos la sirena para que suene solo cuando la sacudida ya ha llegado al dispositivo y ha superado un umbral. Para emergencias, sigue las alertas oficiales."],
      ["¿Un solo dispositivo puede decirme si mi edificio es seguro?", "No puede. Quien declara un edificio seguro o inseguro es un ingeniero, no un aparato. Lo que hace el dispositivo es dejarle a ese ingeniero algo sólido con lo que trabajar."],
      ["¿Qué datos recogen?", "En el sitio web actual tratamos los datos que envías en formularios de contacto y solicitudes piloto, las direcciones del boletín, las preferencias de cookies y, solo si aceptas, datos de analítica. La política de privacidad indica las herramientas y los proveedores. En futuros pilotos podríamos registrar movimiento, condiciones ambientales y estado del dispositivo. Explicaremos el alcance y la conservación antes de recoger esos datos."],
      ["¿Se expone mi ubicación exacta?", "Actualmente este sitio web no recoge la ubicación de dispositivos. Si un futuro piloto necesita datos de ubicación, explicaremos su precisión y las condiciones de uso antes de recogerlos."],
      ["¿Pueden los investigadores acceder a mis datos?", "Solo una vez anonimizados y solo bajo un acuerdo separado contigo. Ese flujo todavía no existe; está en la hoja de ruta."],
      ["¿En qué se diferencia de las alertas de Google?", "El sistema de alertas sísmicas de Android de Google utiliza datos de acelerómetros de muchos teléfonos para detectar terremotos y enviar avisos. SismoSmart, en cambio, busca registrar el movimiento en un punto fijo de un edificio concreto. Cumplen funciones diferentes."],
      ["¿Qué pasa cuando se cae internet?", "Diseñamos el dispositivo para que ni la sirena ni el registro necesiten internet. Durante un corte, el registro debería continuar en la tarjeta del dispositivo y los eventos pendientes deberían enviarse cuando vuelva la conexión. Este comportamiento se confirmará en los pilotos."],
      ["¿Y si se corta la luz?", "El objetivo es que el dispositivo funcione 24 horas con su batería y siga registrando. Esa duración aún no se ha medido; se confirmará con pruebas de banco y piloto. Si también se cae internet, los registros no podrán enviarse hasta que vuelva la conexión."],
      ["¿Es difícil instalarlo?", "Buscamos una instalación sencilla. Las instrucciones de fijación, alimentación, conexión y emparejamiento se concretarán tras las pruebas piloto."],
      ["¿Cuántos debería tener un edificio?", "No hay un número universal validado. La colocación depende del edificio, del objetivo de medición y de la revisión de ingeniería; los esquemas con varios dispositivos se evalúan caso por caso."],
      ["¿Qué significan PGA, PGV y MMI?", "PGA, PGV y la intensidad Modified Mercalli son conceptos estándar. Un futuro informe de SismoSmart solo usará magnitudes medidas o derivadas cuando método e incertidumbre estén validados."],
      ["¿Qué dice la frecuencia natural?", "Un edificio tiene características de vibración medibles, incluidas frecuencias naturales. Los cambios pueden aportar evidencia a un ingeniero, pero no diagnostican daños ni seguridad por sí solos."],
      ["¿En qué dirección debe ir el dispositivo?", "La orientación del sensor influye en cómo se interpretan los ejes de medida. Las instrucciones finales de montaje se definirán tras validar el hardware y el método de medición en los pilotos."],
      ["¿El dispositivo graba sonido?", "SismoSmart se está diseñando para medir movimiento con un acelerómetro, no para grabar conversaciones ni sonido ambiental. Los componentes definitivos se confirmarán al validar el hardware."],
      ["¿Mis datos salen de Türkiye?", "La residencia de datos del piloto aún no es definitiva. Antes de recoger datos del dispositivo, cada acuerdo indicará lugares de tratamiento, transferencias, conservación y base jurídica aplicable."],
      ["¿Cuándo sale a la venta?", "No hay una fecha pública firme de venta. SismoSmart sigue en pre-lanzamiento; evidencia piloto, madurez del hardware, certificación y fabricación determinarán el calendario."],
    ],
  },
  security: {
    eyebrow: "Seguridad",
    metaTitle: "Seguridad",
    metaDescription:
      "Cómo manejamos la seguridad del sitio, el consentimiento, los datos del dispositivo, el transporte cifrado y la privacidad durante la fase piloto.",
    title: "El dato que nunca recoges es el dato que no puedes filtrar.",
    description:
      "Esa es nuestra regla básica. Ahora mismo lo único en producción es el sitio web, pero el lado del dispositivo lo construimos con la misma regla.",
    sections: [
      ["Mínimo dato por defecto", "El sitio web en vivo recoge actualmente solo los datos descritos en Privacidad. La telemetría futura del dispositivo sigue siendo un área de diseño de producto y política que se documentará antes del piloto."],
      ["Consentimiento antes de la analítica", "La analítica web se carga solo después de que des tu consentimiento. Puedes revertir esa elección cuando quieras desde el enlace del pie de página."],
      ["Transporte cifrado", "El sitio web usa actualmente HTTPS y cabeceras de seguridad. El cifrado del dispositivo y el ciclo de vida de claves son objetivos de diseño hasta que el protocolo implementado sea revisado y validado."],
      ["Ningún secreto llega al navegador", "Las claves privadas y los tokens de servicio nunca aparecen en el código que llega al navegador. Se quedan en una configuración protegida del lado del servidor."],
      ["Reporte de vulnerabilidades", "Si encuentras un problema de seguridad en el sitio o en materiales previos al lanzamiento, escribe a info@sismosmart.com. Agradecemos a quienes divulgan de forma responsable."],
      ["Plan de seguridad del dispositivo", "Firmware firmado, almacenamiento cifrado, claves por dispositivo y actualizaciones con rollback son objetivos de seguridad, no capacidades desplegadas. Solo se publicarán como actuales con evidencia de implementación y revisión."],
    ],
  },
});
