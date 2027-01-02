import type { SiteCopy } from "@/lib/site";

export const esCopy: SiteCopy = {
  accessibility: { skipToContent: "Ir al contenido" },
  meta: {
    title: "Monitoreo sísmico para tu edificio",
    description:
      "SismoSmart es un monitor sísmico de edificio previo al lanzamiento, diseñado para registrar movimiento durante una sacudida y aportar datos para la revisión posterior de profesionales cualificados.",
  },
  navigation: {
    eyebrow: "Monitoreo sísmico para edificios",
    primaryCta: "Solicitud piloto",
    links: [
      { label: "Tecnología", href: "/technology" },
      { label: "Producto", href: "/product" },
      { label: "Piloto", href: "/pilot-program" },
      { label: "FAQ", href: "/faq" },
    ],
  },
  hero: {
    badge: "Startup de hardware en etapa temprana",
    title: "Estamos desarrollando un dispositivo que mide cómo se mueve tu edificio en un terremoto.",
    description:
      "SismoSmart es un dispositivo de pared previo al lanzamiento, diseñado para medir y registrar el movimiento del edificio. La detección, las notificaciones, la conectividad y el rendimiento siguen sujetos a validación piloto.",
    primaryCta: "Solicitar piloto",
    secondaryCta: "Resumen para inversores",
    tertiaryCta: "Ver la tecnología",
    primaryHref: "/pilot-program",
    secondaryHref: "/investors",
    tertiaryHref: "/technology",
    stats: [
      { label: "Montaje", value: "Fijo en pared" },
      { label: "Detección", value: "En el dispositivo" },
      { label: "Objetivo de muestreo", value: "250 Hz, 3 ejes" },
      { label: "Objetivo de energía", value: "24 h con batería" },
    ],
    deviceEyebrow: "El dispositivo SismoSmart",
    deviceTitle: "Dispositivo previsto de 100 × 100 mm, fijado a la pared y alimentado desde el enchufe",
    deviceDescription: "El diseño contempla el montaje en pared, la alimentación eléctrica, el emparejamiento con la app y la conexión a internet por Ethernet o Wi-Fi. El registro autónomo de vibraciones y las funciones siguientes aún requieren validación piloto.",
    deviceSpecs: [
      "Medición en tres ejes",
      "Sirena que funciona sin internet",
      "Objetivo: al menos 120 días de registro continuo",
      "Cifrado de los datos del dispositivo",
    ],
    meterTopLabel: "Detección",
    meterTopValue: "Validación pendiente",
    meterBottomLabel: "Datos",
    meterBottomValue: "Cifrado previsto",
    imageAlt: "Dispositivo SismoSmart de monitoreo sísmico con LED de estado",
  },
  trust: {
    eyebrow: "Dónde estamos",
    title: "Hay cosas que este dispositivo no puede hacer.",
    description:
      "SismoSmart sigue en fase piloto. Lo que hace es registrar lo que pasa dentro de tu edificio y convertirlo en datos que puedas revisar después. No competimos con los sistemas oficiales de alerta ni con la inspección estructural posterior al terremoto. Ambos siguen en su sitio. Nosotros cubrimos el hueco que queda entre ellos.",
    items: [
      { label: "Etapa", value: "Piloto" },
      { label: "Trabajo principal", value: "Registrar movimiento" },
      { label: "Decisión estructural", value: "La tiene el ingeniero" },
    ],
  },
  howItWorks: {
    eyebrow: "Cómo funciona",
    title: "Cómo prevemos la instalación y el registro",
    description:
      "La calibración piloto busca aprender el perfil de vibración normal del edificio y probar si el movimiento inusual puede separarse del ruido cotidiano. Siguen siendo posibles falsos positivos y eventos no detectados.",
    steps: [
      { title: "Móntalo en una pared", description: "Prevemos colocar el dispositivo en un punto interior estable, elegido según el edificio y el objetivo de medición. La ubicación y el método de fijación se concretarán en los pilotos." },
      { title: "Empareja desde la app", description: "El emparejamiento se hará por Bluetooth. Diseñamos el dispositivo para que se conecte por cable Ethernet o, si no hay cable, por Wi-Fi. Todavía debemos probar la aplicación y la fiabilidad de la conexión." },
      { title: "Aprende el edificio", description: "La calibración piloto busca construir una línea base con vibraciones cotidianas, como el tráfico y el viento. El método aún necesita evidencia de campo antes de poder describirse como fiable." },
      { title: "Notifica cuando empieza la sacudida", description: "Cuando la sacudida supere un umbral, el dispositivo debería hacer sonar su propia sirena y, si hay conexión, enviar una notificación al teléfono. El retardo de la sirena y las falsas alarmas se medirán en pruebas de laboratorio y de campo." },
      { title: "Registra el evento", description: "Nuestro objetivo es registrar de forma continua al menos 120 días en una tarjeta dentro del dispositivo. Los eventos se guardarán primero en el dispositivo y se enviarán a la nube cuando haya conexión. El flujo completo debe validarse en piloto antes de tratarlo como capacidad desplegada." },
      { title: "Más dispositivos, mejor resultado", description: "Varios equipos pueden aportar evidencia útil sobre el movimiento relativo entre pisos y la correlación de eventos. La precisión y el efecto sobre las falsas alarmas siguen necesitando validación piloto." },
    ],
  },
  features: {
    eyebrow: "Qué hace",
    title: "Funciones que estamos desarrollando",
    description:
      "Nuestra prioridad es registrar cómo se mueve un edificio durante una sacudida. Las notificaciones, el seguimiento a largo plazo y los informes siguen siendo objetivos que evaluaremos en los pilotos.",
    items: [
      { accent: "01", title: "Detección de sacudidas", description: "El diseño actual apunta a un sensor MEMS de clase ADXL355 y muestreo triaxial a 250 Hz. Las afirmaciones de detección y rendimiento requieren evidencia de banco y de piloto." },
      { accent: "02", title: "Sirena y notificaciones en la aplicación", description: "Nuestro objetivo es que la sirena suene como máximo 1 segundo después de superarse el umbral. No dependerá de internet ni del teléfono, mientras que las notificaciones necesitarán conexión. SismoSmart no es un servicio de emergencia ni un sistema oficial de alerta; sigue siempre las alertas oficiales." },
      { accent: "03", title: "Seguimiento de vibraciones del edificio", description: "Un cambio en las características de vibración medidas puede aportar evidencia adicional a un ingeniero. No es un diagnóstico ni determina si un edificio es seguro." },
      { accent: "04", title: "Informes posteriores al evento", description: "El informe posterior al evento que se planea busca resumir el movimiento medido para una revisión cualificada. Los campos del informe y su interpretación siguen sujetos a validación piloto." },
      { accent: "05", title: "Mediciones ambientales", description: "La medición ambiental es un objetivo de diseño para ayudar a separar efectos estacionales de otros cambios. Por sí sola no identifica daños." },
      { accent: "06", title: "Comparación entre dispositivos", description: "La correlación entre varios dispositivos es un objetivo de diseño. Su efecto sobre la confirmación y las falsas alarmas aún no está establecido con evidencia piloto." },
    ],
  },
  demo: {
    eyebrow: "Flujo de datos",
    title: "Flujo de datos previsto del dispositivo al teléfono",
    description: "La medición local y la transferencia segura cuando haya conexión son objetivos de diseño. La seguridad del dispositivo, los informes y las tendencias a largo plazo aún requieren validación piloto.",
    previewLabel: "Registro del edificio",
    networkLabel: "Red de barrio",
    sensorLabel: "Dispositivo",
    sensorValue: "Estado de ejemplo",
    eventLabel: "Último evento",
    eventValue: "Registro de ejemplo",
    bullets: [
      "El diseño actual apunta a un sensor de clase ADXL355, muestreo triaxial a 250 Hz y un objetivo de ruido documentado; el rendimiento final requiere una lista de materiales (BOM) congelada y pruebas de banco.",
      "Los requisitos de acceso y tratamiento de los datos del dispositivo, incluida cualquier información personal necesaria, aún no son definitivos y deben definirse antes de recoger datos piloto.",
      "El diseño busca proporcionar registros de movimiento para la revisión por ingenieros cualificados, no para tomar decisiones de seguridad.",
    ],
    cta: "Ver la tecnología",
    ctaHref: "/technology",
  },
  proof: {
    eyebrow: "Camino piloto",
    title: "Queremos probarlo primero en unos pocos edificios reales.",
    description:
      "Antes de escalar el producto queremos verlo en campo. El feedback de los primeros pilotos decidirá cómo queda el dispositivo final. Por ahora hablamos con tres grupos.",
    cards: [
      { title: "Apartamentos", description: "El número de dispositivos, la duración, la propiedad y las condiciones comerciales se acuerdan caso por caso. Esta página no promete hardware gratuito ni un plazo fijo.", highlight: "Condiciones por acuerdo" },
      { title: "Campus y fábricas", description: "Queremos evaluar mediciones fijas en varios edificios. El panel común y la cantidad de dispositivos por edificio aún no están definidos.", highlight: "Empresarial" },
      { title: "Universidades", description: "El acceso para investigación requeriría condiciones explícitas, controles de privacidad y un acuerdo de intercambio de datos. No es el flujo predeterminado.", highlight: "Colaboración académica" },
    ],
  },
  faq: {
    eyebrow: "FAQ",
    title: "Preguntas frecuentes",
    description: "Si tu pregunta está aquí, la respuesta también. Si no, escribe a info@sismosmart.com y te respondemos. La lista completa está en la página de FAQ.",
    items: [
      { title: "¿Me avisará antes de un terremoto?", description: "No. SismoSmart no es un servicio de alerta temprana y no promete aviso previo. Diseñamos la sirena para que suene solo cuando la sacudida ya ha llegado al dispositivo y ha superado un umbral. Para emergencias, sigue las alertas oficiales." },
      { title: "¿En qué se diferencia de las alertas de Google?", description: "El sistema de alertas sísmicas de Android de Google utiliza datos de acelerómetros de muchos teléfonos para detectar terremotos y enviar avisos. SismoSmart, en cambio, busca registrar el movimiento en un punto fijo de un edificio concreto. Cumplen funciones diferentes." },
      { title: "¿Un dispositivo dice si mi edificio es seguro?", description: "No puede. Quien declara un edificio seguro o inseguro es un ingeniero, no un aparato. Lo que hace el dispositivo es dejarle a ese ingeniero algo sólido con lo que trabajar." },
      { title: "¿Es difícil instalarlo?", description: "Buscamos una instalación sencilla. Las instrucciones de fijación, alimentación, conexión y emparejamiento se concretarán tras las pruebas piloto." },
      { title: "¿Qué pasa si se corta la luz o internet?", description: "Diseñamos el dispositivo para que siga funcionando y registrando con batería durante 24 horas si se corta la luz, y para que guarde los registros en el propio dispositivo si se cae internet. Las 24 horas son un objetivo: la duración real y el envío al recuperar la conexión se confirmarán con pruebas de hardware y piloto." },
      { title: "¿Cuándo sale a la venta?", description: "No hay una fecha pública firme de venta. SismoSmart sigue antes del lanzamiento; la evidencia piloto, la preparación del hardware, la certificación y la fabricación determinarán el calendario." },
    ],
  },
  newsletter: {
    eyebrow: "Contáctanos",
    title: "Hablemos antes del lanzamiento.",
    description:
      "Si eres una administración de edificio que quiere un piloto, un inversor o alguien de una organización socia, cuéntanos brevemente qué buscas. Te ponemos con la persona correcta.",
    inputLabel: "Email",
    placeholder: "tu@empresa.com",
    button: "Enviar",
    consent: "Acepto recibir emails sobre lanzamiento, pilotos e inversores de SismoSmart.",
    note: "Usamos tu email solo para este propósito.",
    loading: "Enviando...",
    success: "Tu mensaje nos llegó. Te respondemos pronto.",
    error: "Algo salió mal. Inténtalo de nuevo.",
    missingEndpoint: "El formulario aún no está conectado. Puedes escribir a info@sismosmart.com.",
    rateLimited:
      "Demasiados intentos. Inténtalo de nuevo en unos minutos.",
  },
  footer: {
    legal: "SismoSmart. Todos los derechos reservados.",
  },
};
