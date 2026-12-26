import type { SiteCopy } from "@/lib/site";

export const ptCopy: SiteCopy = {
  accessibility: { skipToContent: "Ir para o conteúdo" },
  meta: {
    title: "Monitoramento sísmico para seu prédio",
    description:
      "SismoSmart é um monitor sísmico de edifícios em pré-lançamento, projetado para registrar movimento durante um tremor e fornecer dados para revisão posterior por profissionais qualificados.",
  },
  navigation: {
    eyebrow: "Monitoramento sísmico para prédios",
    primaryCta: "Inscrição piloto",
    links: [
      { label: "Tecnologia", href: "/technology" },
      { label: "Produto", href: "/product" },
      { label: "Piloto", href: "/pilot-program" },
      { label: "FAQ", href: "/faq" },
    ],
  },
  hero: {
    badge: "Startup de hardware em fase inicial",
    title: "Estamos desenvolvendo um dispositivo que mede como seu prédio se move em um terremoto.",
    description:
      "SismoSmart é um dispositivo de parede em pré-lançamento, projetado para medir e registrar o movimento do prédio. Detecção, notificações, conectividade e desempenho ainda dependem de validação piloto.",
    primaryCta: "Inscrever no piloto",
    secondaryCta: "Resumo para investidores",
    tertiaryCta: "Ver a tecnologia",
    primaryHref: "/pilot-program",
    secondaryHref: "/investors",
    tertiaryHref: "/technology",
    stats: [
      { label: "Montagem", value: "Fixo na parede" },
      { label: "Detecção", value: "No dispositivo" },
      { label: "Meta de amostragem", value: "250 Hz, 3 eixos" },
      { label: "Meta de energia", value: "24 h com bateria" },
    ],
    deviceEyebrow: "O dispositivo SismoSmart",
    deviceTitle: "Dispositivo previsto de 100 × 100 mm, montado na parede e alimentado pela tomada",
    deviceDescription: "O projeto prevê montagem na parede, alimentação pela tomada, pareamento pelo app e conexão à internet por Ethernet ou Wi-Fi. O registro autônomo de vibrações e os recursos abaixo ainda precisam de validação piloto.",
    deviceSpecs: ["Medição em três eixos", "Sirene que funciona sem internet", "Meta de pelo menos 120 dias de gravação contínua", "Criptografia dos dados do dispositivo"],
    meterTopLabel: "Detecção",
    meterTopValue: "Validação pendente",
    meterBottomLabel: "Dados",
    meterBottomValue: "Criptografia prevista",
    imageAlt: "Dispositivo SismoSmart de monitoramento sísmico com LED de status",
  },
  trust: {
    eyebrow: "Onde estamos",
    title: "Há coisas que este dispositivo não faz.",
    description:
      "SismoSmart ainda está em fase piloto. O que ele faz é registrar o que acontece dentro do seu prédio e transformar isso num dado que você possa revisar depois. Não competimos com os sistemas oficiais de alerta nem com a inspeção estrutural que vem depois do terremoto. Os dois continuam no lugar deles. Nós cobrimos o vão que sobra entre eles.",
    items: [
      { label: "Fase", value: "Piloto" },
      { label: "Tarefa principal", value: "Registrar movimento" },
      { label: "Decisão estrutural", value: "Fica com o engenheiro" },
    ],
  },
  howItWorks: {
    eyebrow: "Como funciona",
    title: "Como planejamos a instalação e o registro",
    description:
      "A calibração piloto busca aprender o perfil de vibração normal do prédio e testar se movimentos incomuns podem ser separados do ruído cotidiano. Falsos positivos e eventos perdidos continuam possíveis.",
    steps: [
      { title: "Instale na parede", description: "Planejamos instalar o dispositivo em um ponto interno estável, escolhido de acordo com o prédio e o objetivo da medição. O local e a fixação serão definidos nos pilotos." },
      { title: "Pareie pelo app", description: "O pareamento será feito por Bluetooth. Projetamos o dispositivo para se conectar por cabo Ethernet ou, sem cabo, por Wi-Fi. O uso do aplicativo e a confiabilidade da conexão ainda precisam de testes." },
      { title: "Ele aprende o prédio", description: "A calibração piloto busca montar uma linha de base a partir das vibrações do dia a dia, como tráfego e vento. O método ainda precisa de evidência de campo antes de ser descrito como confiável." },
      { title: "Notifica quando o tremor começa", description: "Quando o tremor passar de um limiar definido, o dispositivo deverá tocar a própria sirene e, se houver conexão, enviar uma notificação ao celular. O atraso da sirene e os alarmes falsos serão medidos em testes de laboratório e de campo." },
      { title: "Registra o evento", description: "Nossa meta é gravar continuamente pelo menos 120 dias em um cartão dentro do dispositivo. Os eventos serão guardados primeiro no dispositivo e enviados para a nuvem quando houver conexão. O fluxo completo precisa ser validado em piloto antes de ser tratado como capacidade implantada." },
      { title: "Mais dispositivos, melhor resultado", description: "Vários dispositivos podem fornecer evidência útil sobre o movimento relativo entre andares e a correlação de eventos. A precisão e o efeito sobre falsos alarmes ainda precisam de validação piloto." },
    ],
  },
  features: {
    eyebrow: "O que faz",
    title: "O que estamos desenvolvendo",
    description:
      "Nossa prioridade é registrar como um prédio se move durante um tremor. Notificações, acompanhamento de longo prazo e relatórios ainda são objetivos a avaliar nos pilotos.",
    items: [
      { accent: "01", title: "Detecção de tremores", description: "O projeto atual mira um sensor MEMS classe ADXL355 e amostragem de três eixos a 250 Hz. Alegações de detecção e desempenho exigem evidência de bancada e piloto." },
      { accent: "02", title: "Sirene e notificações no aplicativo", description: "Nossa meta é que a sirene toque no máximo 1 segundo depois de o limiar ser ultrapassado. Ela não dependerá da internet nem do celular, enquanto as notificações precisarão de conexão. A SismoSmart não é serviço de emergência nem sistema oficial de alerta; siga os alertas oficiais." },
      { accent: "03", title: "Acompanhamento de vibrações do prédio", description: "Uma mudança nas características de vibração medidas pode dar evidência adicional a um engenheiro. Não é diagnóstico e não determina se um prédio é seguro." },
      { accent: "04", title: "Relatórios após eventos", description: "O relatório pós-evento planejado busca resumir o movimento medido para revisão qualificada. Os campos do relatório e sua interpretação continuam sujeitos à validação piloto." },
      { accent: "05", title: "Medições ambientais", description: "A medição ambiental é uma meta de projeto para ajudar a separar efeitos sazonais de outras mudanças. Por si só, ela não identifica danos." },
      { accent: "06", title: "Comparação entre dispositivos", description: "A correlação entre vários dispositivos é uma meta de projeto. O efeito sobre tempo de confirmação e falsos alarmes ainda não foi demonstrado em piloto." },
    ],
  },
  demo: {
    eyebrow: "Fluxo de dados",
    title: "Fluxo de dados previsto do dispositivo ao celular",
    description: "A medição local e a transferência segura quando houver conexão são metas de projeto. A segurança do dispositivo, os relatórios e as tendências de longo prazo ainda precisam de validação piloto.",
    previewLabel: "Registro do prédio",
    networkLabel: "Rede do bairro",
    sensorLabel: "Dispositivo",
    sensorValue: "Status de exemplo",
    eventLabel: "Último evento",
    eventValue: "Registro de exemplo",
    bullets: [
      "O projeto atual mira um sensor classe ADXL355, amostragem de três eixos a 250 Hz e uma meta de ruído documentada; o desempenho final exige BOM congelada e testes de bancada.",
      "Os requisitos de acesso e tratamento dos dados do dispositivo, incluindo eventuais informações pessoais necessárias, ainda não estão definidos e devem ser estabelecidos antes da coleta de dados piloto.",
      "O projeto busca fornecer registros de movimento para análise por engenheiros qualificados, não para decisões de segurança.",
    ],
    cta: "Ver a tecnologia",
    ctaHref: "/technology",
  },
  proof: {
    eyebrow: "Caminho piloto",
    title: "Queremos testar primeiro em alguns prédios de verdade.",
    description:
      "Antes de escalar o produto, queremos vê-lo em campo. O retorno dos primeiros pilotos vai definir como fica o dispositivo final. Por enquanto conversamos com três grupos.",
    cards: [
      { title: "Apartamentos", description: "Quantidade de dispositivos, duração, propriedade e condições comerciais são acordadas caso a caso. Esta página não promete hardware gratuito nem prazo fixo.", highlight: "Condições acordadas" },
      { title: "Campi e fábricas", description: "Queremos avaliar medições fixas em vários prédios. O painel compartilhado e a quantidade de dispositivos por prédio ainda não estão definidos.", highlight: "Corporativo" },
      { title: "Universidades", description: "Acesso de pesquisa exigiria termos explícitos, controles de privacidade e acordo separado de compartilhamento de dados. Não é o fluxo padrão.", highlight: "Colaboração acadêmica" },
    ],
  },
  faq: {
    eyebrow: "FAQ",
    title: "Perguntas frequentes",
    description: "Se sua pergunta está aqui, a resposta também. Se não estiver, escreva para info@sismosmart.com que respondemos. A lista completa fica na página de FAQ.",
    items: [
      { title: "O dispositivo avisa antes de um terremoto?", description: "Não. A SismoSmart não é um serviço de alerta precoce e não promete aviso antecipado. Projetamos a sirene para tocar só depois que o tremor chegar ao dispositivo e passar de um limiar. Para emergências, siga os alertas oficiais." },
      { title: "Qual a diferença para os alertas do Google?", description: "O sistema de alertas de terremoto do Android, do Google, usa dados de acelerômetros de muitos celulares para ajudar a detectar tremores e enviar avisos. O SismoSmart busca registrar movimentos em um ponto fixo de um prédio específico. São funções diferentes." },
      { title: "Um dispositivo diz se meu prédio é seguro?", description: "Não diz. Quem declara um prédio seguro ou inseguro é um engenheiro, não um aparelho. O que o dispositivo faz é deixar para esse engenheiro algo concreto com que trabalhar." },
      { title: "A instalação é difícil?", description: "Queremos uma instalação simples. As orientações de fixação, energia, conexão e pareamento serão definidas após os testes piloto." },
      { title: "E se faltar energia ou internet?", description: "Projetamos o dispositivo para continuar funcionando e gravando com bateria por 24 horas quando faltar energia, e para guardar os registros no próprio dispositivo quando a internet cair. As 24 horas são uma meta: a duração real e o envio após a volta da conexão serão confirmados com testes de hardware e piloto." },
      { title: "Quando entra à venda?", description: "Ainda não há uma data pública firme de venda. A SismoSmart segue em pré-lançamento; evidência piloto, prontidão do hardware, certificação e fabricação definirão o calendário." },
    ],
  },
  newsletter: {
    eyebrow: "Fale conosco",
    title: "Vamos conversar antes do lançamento.",
    description:
      "Se você é um síndico que quer um piloto, um investidor ou alguém de uma organização parceira, conte rapidamente o que procura. A gente direciona para a pessoa certa.",
    inputLabel: "Email",
    placeholder: "voce@empresa.com",
    button: "Enviar",
    consent: "Aceito receber emails sobre lançamento, pilotos e notícias para investidores da SismoSmart.",
    note: "Usamos seu email só para isso.",
    loading: "Enviando...",
    success: "Sua mensagem chegou. Retornamos em breve.",
    error: "Algo deu errado. Tente novamente.",
    missingEndpoint: "O formulário ainda não está conectado. Você pode escrever para info@sismosmart.com.",
    rateLimited:
      "Tentativas demais. Tente de novo daqui a alguns minutos.",
  },
  footer: {
    legal: "SismoSmart. Todos os direitos reservados.",
  },
};
