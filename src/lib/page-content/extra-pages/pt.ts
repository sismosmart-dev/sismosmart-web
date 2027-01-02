import { makeExtraPages } from "@/lib/page-content/extra-pages/shared";

export const ptExtraPages = makeExtraPages({
  technology: {
    eyebrow: "Tecnologia",
    metaTitle: "Tecnologia: como o SismoSmart mede",
    metaDescription:
      "Resumo técnico de pré-lançamento sobre metas de projeto para sensores, registro de eventos e análise; detecção e desempenho seguem sujeitos à validação piloto.",
    title: "O que tem dentro do dispositivo e como o dado chega até você",
    description:
      "O SismoSmart é um sistema de medição em pré-lançamento. Esta página descreve as metas de projeto atuais para detecção, registro de eventos e relatórios, e as separa de capacidades que ainda precisam de evidência piloto.",
    sections: [
      ["Acelerômetro MEMS", "O projeto atual mira um sensor MEMS classe ADXL355, amostragem de três eixos a 250 Hz e uma meta de ruído documentada. Seleção final e alegações de desempenho exigem lista de materiais (BOM) congelada e evidência de bancada."],
      ["Detecção STA/LTA", "O método STA/LTA compara níveis de sinal em intervalos curtos e longos para sinalizar possíveis eventos. Estamos avaliando essa abordagem no SismoSmart. Intervalos, limiares e taxas de detecções falsas ou perdidas precisam ser confirmados com dados dos pilotos."],
      ["Sirene", "Nossa meta é uma sirene no próprio dispositivo que toque no máximo 1 segundo depois que o tremor passar do limiar, sem precisar de internet nem de celular. A meta de volume é de pelo menos 85 dB(A) a 3 metros. A sirene toca depois que o tremor já começou; não é um alerta precoce de terremoto. Atraso, volume e taxa de alarmes falsos ainda não foram medidos."],
      ["Gravação contínua no dispositivo", "Nossa meta é gravar sem interrupção pelo menos 120 dias, a 250 amostras por segundo, em um cartão de 32 GB dentro do dispositivo. Quando o cartão encher, os dados contínuos mais antigos serão apagados e os eventos ficarão em uma área protegida separada. Se a conexão cair, os eventos entrarão em uma fila e serão enviados quando ela voltar. Os testes de capacidade, de queda de energia e de envio ainda não foram feitos."],
      ["Confirmação na nuvem", "Correlação entre vários dispositivos é uma meta de projeto. Janela de disparo, regra de confirmação e efeito sobre falsos alarmes precisam ser demonstrados com dados piloto rotulados."],
      ["Acompanhamento de saúde estrutural", "Mudanças em características de vibração medidas podem dar evidência adicional a engenheiros. O método está em validação e não diagnostica dano nem determina se um prédio é seguro."],
      ["Relatório para o engenheiro", "O relatório planejado pode resumir movimento medido com grandezas padrão de engenharia. Campos, incerteza e interpretação continuam sujeitos a validação piloto e revisão profissional."],
      ["Conectividade", "O projeto atual mira Ethernet e Wi-Fi: o dispositivo usará Ethernet quando houver um cabo conectado e Wi-Fi quando não houver. A primeira configuração será feita pelo celular, por Bluetooth. Conexão celular ou LoRa fica no roteiro e não é apresentada como capacidade já implantada."],
      ["Energia", "O projeto de hardware mira alimentação USB-C e uma bateria que mantenha o dispositivo funcionando por 24 horas durante uma queda de energia. Duração real e comportamento de envio durante a queda exigem evidência de bancada e piloto."],
      ["Certificação", "A certificação é planejada, não concluída. CE/RED, BTK, RoHS, WEEE, FCC ou outras aprovações só serão afirmadas quando houver documentação para o modelo e mercado relevantes."],
    ],
  },
  pilotProgram: {
    eyebrow: "Programa piloto",
    metaTitle: "Inscrição no programa piloto",
    metaDescription:
      "Inscrições para piloto em apartamentos, campi, fábricas e prédios de pesquisa. Escopo, quantidade de dispositivos, duração e condições comerciais são definidos caso a caso.",
    title: "Queremos ver o dispositivo primeiro no seu prédio.",
    description:
      "O produto ainda não está em venda ampla. O que buscamos nesta fase são poucos locais sérios e gente disposta a dizer o que não funciona. Se você se encaixa em um dos quatro grupos abaixo, o formulário no fim é a porta de entrada.",
    sections: [
      ["Apartamentos", "Um piloto pode começar com um ponto de medição e avaliar outros andares conforme o prédio e o objetivo. O local e a instalação seriam combinados com a administração."],
      ["Campi e fábricas", "Queremos testar medições fixas em vários prédios. O painel compartilhado, a rede e a quantidade de dispositivos por prédio serão avaliados durante o piloto."],
      ["Pilotos municipais", "Queremos estudar o que medições de movimentos de prédios podem mostrar em escala de bairro. Coleta, precisão da localização, acesso e compartilhamento de dados serão definidos antes de qualquer trabalho de campo."],
      ["Parceiros de pesquisa", "Departamentos universitários de engenharia sísmica. Os dados brutos poderiam ser abertos à análise acadêmica em troca de comentários e da chance de uma publicação conjunta, mas só com acordo de confidencialidade e de compartilhamento de dados. Esse fluxo ainda não existe."],
      ["O que oferecemos", "O escopo do piloto é definido caso a caso. Quantidade, duração, propriedade, suporte e condições comerciais ficam no acordo do piloto e não são prometidos nesta página."],
      ["O que pedimos em troca", "Pediríamos que você coordenasse o acesso e a instalação com a administração ou equipe do prédio. Conversas de acompanhamento podem ajudar a aprimorar o piloto. Qualquer estudo de caso ou compartilhamento de dados exigirá acordo separado."],
      ["Da inscrição à instalação", "As inscrições são avaliadas com as condições do prédio, acesso, rede, privacidade e segurança. Prazos, contrato, envio e instalação dependem do piloto selecionado e são confirmados diretamente."],
    ],
  },
  investors: {
    eyebrow: "Investidores",
    metaTitle: "Investidores: resumo da rodada inicial",
    metaDescription:
      "Resumo qualitativo para investidores em pré-lançamento. Financiamento, preços, roteiro e premissas comerciais atuais são compartilhados diretamente porque podem mudar.",
    title: "Depois de um terremoto, muitas vezes faltam dados sobre o movimento dos prédios.",
    description:
      "Após um grande terremoto, a inspeção dos prédios pode levar tempo. Moradores e responsáveis precisam de informações confiáveis enquanto profissionais avaliam as estruturas. O SismoSmart estuda como registros de sensores fixos poderiam apoiar essas análises e ajudar a priorizar inspeções.",
    sections: [
      ["Problema", "Grandes terremotos podem criar filas de inspeção. A SismoSmart investiga se dados fixos de movimento do prédio podem dar evidência adicional para priorização; não substitui inspeção nem decide segurança."],
      ["Por que agora", "Sensores MEMS modernos e hardware conectado tornam monitoramento fixo de menor custo mais prático. Economia de componentes e desempenho final seguem como premissas até o projeto ser congelado."],
      ["Mercado", "O foco comercial inicial é a Turquia. Expansão posterior depende de demanda validada, certificação, fabricação e parceiros locais; esta página não publica tamanho de mercado não auditado como fato atual."],
      ["Produto", "Variantes de hardware, preços, assinatura e unit economics ainda são premissas de planejamento. Termos atuais e modelo financeiro são compartilhados diretamente com investidores qualificados."],
      ["Equipe", "O projeto combina produto/software com contribuição de engenharia civil e sísmica. Composição da equipe e relações de assessoria podem mudar; material atual de diligência é compartilhado diretamente."],
      ["Concorrência", "O cenário inclui alertas oficiais, alertas móveis, instrumentação profissional e outros produtos de monitoramento. A hipótese da SismoSmart é medição fixa do prédio e evidência pós-evento; a diferenciação ainda exige validação."],
      ["Roteiro", "A sequência ativa é validação piloto, refinamento de hardware/software, revisão de evidência, preparação para certificação e fabricação, e lançamento só quando esses gates forem atendidos. Não há trimestre prometido."],
      ["A rodada", "Valor de captação, fôlego de caixa, alocação e premissas de subsídios ou créditos são inputs de planejamento com data. Termos atuais são compartilhados diretamente e não devem ser inferidos de uma cifra pública antiga."],
      ["O que buscamos", "Investidores anjo e fundos de estágio inicial que já tenham visto uma startup de hardware. Parceiros com acesso à regulação, à manufatura e às redes de seguro na Turquia valem mais para nós do que dinheiro rápido. A documentação técnica detalhada e o modelo financeiro compartilhamos sob acordo de confidencialidade."],
    ],
  },
  faq: {
    eyebrow: "FAQ",
    metaTitle: "Perguntas frequentes",
    metaDescription:
      "Respostas diretas sobre alerta de terremoto, segurança do prédio, dados, privacidade, instalação e prazos de lançamento.",
    title: "Perguntas frequentes",
    description:
      "Produtos de terremoto prometem demais com facilidade. Nós tentamos manter os limites do dispositivo à vista. Se a sua pergunta não estiver respondida aqui, escreva para info@sismosmart.com.",
    sections: [
      ["Esse dispositivo vai me avisar antes do terremoto?", "Não. A SismoSmart não é um serviço de alerta precoce e não promete aviso antecipado. Projetamos a sirene para tocar só depois que o tremor chegar ao dispositivo e passar de um limiar. Para emergências, siga os alertas oficiais."],
      ["Um dispositivo pode dizer se meu prédio é seguro?", "Não pode. Quem declara um prédio seguro ou inseguro é um engenheiro, não um aparelho. O que o dispositivo faz é deixar para esse engenheiro algo concreto com que trabalhar."],
      ["Quais dados vocês coletam?", "No site atual, tratamos os dados enviados pelos formulários de contato e de interesse em pilotos, os endereços do boletim, as preferências de cookies e, somente se você aceitar, dados de análise. A política de privacidade lista as ferramentas e os provedores. Futuras medições piloto poderão incluir movimento, condições ambientais e estado do dispositivo. O escopo e a retenção serão informados antes da coleta."],
      ["Minha localização exata fica exposta?", "Atualmente este site não coleta a localização de dispositivos. Se um futuro piloto precisar desses dados, explicaremos a precisão e as regras de uso e compartilhamento antes da coleta."],
      ["Pesquisadores podem acessar meus dados?", "Só depois de anonimizados e só com um acordo separado com você. Esse fluxo ainda não existe; está no roteiro."],
      ["Qual a diferença para os alertas do Google?", "O sistema de alertas de terremoto do Android, do Google, usa dados de acelerômetros de muitos celulares para ajudar a detectar tremores e enviar avisos. O SismoSmart busca registrar movimentos em um ponto fixo de um prédio específico. São funções diferentes."],
      ["O que acontece quando cai a internet?", "Projetamos o dispositivo para que nem a sirene nem a gravação precisem de internet. Durante a queda, a gravação deve continuar no cartão do dispositivo e os eventos pendentes devem ser enviados quando a conexão voltar. Esse comportamento será confirmado nos pilotos."],
      ["E se cair a luz?", "A meta é que o dispositivo funcione 24 horas com a bateria e continue gravando. Essa duração ainda não foi medida e será confirmada em testes de bancada e piloto. Se a internet também cair, os registros só poderão ser enviados quando a conexão voltar."],
      ["Instalar é difícil?", "Queremos uma instalação simples. As orientações de fixação, energia, conexão e pareamento serão definidas após os testes piloto."],
      ["Quantos um prédio deveria ter?", "Não existe quantidade universal validada. A colocação depende do prédio, objetivo de medição e revisão de engenharia; arranjos com vários dispositivos são avaliados caso a caso."],
      ["O que significam PGA, PGV e MMI?", "PGA, PGV e intensidade Modified Mercalli são conceitos padrão. Um futuro relatório da SismoSmart só usará grandezas medidas ou derivadas após validação do método e da incerteza."],
      ["O que a frequência natural diz?", "Um prédio tem características de vibração mensuráveis, incluindo frequências naturais. Mudanças podem fornecer evidência adicional a um engenheiro, mas não diagnosticam dano nem segurança por si só."],
      ["Para qual lado o dispositivo deve apontar?", "A orientação do sensor importa para interpretar corretamente os eixos medidos. As instruções finais de instalação serão definidas após a validação do hardware e do método de medição nos pilotos."],
      ["O dispositivo grava som?", "O SismoSmart está sendo projetado para medir movimentos com um acelerômetro, não para gravar conversas ou sons ambientes. Os componentes finais serão confirmados na validação do hardware."],
      ["Meus dados saem da Turquia?", "A residência dos dados do piloto ainda não é definitiva. Antes da coleta, cada acordo indicará locais de tratamento, transferências, retenção e a base jurídica aplicável."],
      ["Quando entra à venda?", "Ainda não há data pública firme de venda. A SismoSmart segue em pré-lançamento; evidência piloto, prontidão do hardware, certificação e fabricação definirão o calendário."],
    ],
  },
  security: {
    eyebrow: "Segurança",
    metaTitle: "Segurança",
    metaDescription:
      "Como lidamos com a segurança do site, o consentimento, os dados do dispositivo, o transporte criptografado e a privacidade durante a fase piloto.",
    title: "O dado que você nunca coleta é o dado que não vaza.",
    description:
      "Essa é a nossa regra básica. No momento a única coisa no ar é o site, mas o lado do dispositivo estamos construindo com a mesma regra.",
    sections: [
      ["Pouco dado por padrão", "O site ao vivo atualmente coleta apenas os dados descritos em Privacidade. A telemetria futura do dispositivo ainda é uma área de projeto de produto e política que será documentada antes do piloto."],
      ["Consentimento antes da analítica", "A analítica web só carrega depois que você consente. Você pode desfazer essa escolha quando quiser pelo link no rodapé."],
      ["Transporte criptografado", "O site atualmente usa HTTPS e cabeçalhos de segurança. Criptografia do dispositivo e ciclo de vida de chaves são metas de projeto até o protocolo implementado ser revisado e validado."],
      ["Nenhum segredo chega ao navegador", "Chaves privadas e tokens de serviço nunca aparecem no código que vai para o navegador. Eles ficam em uma configuração protegida no lado do servidor."],
      ["Relato de vulnerabilidades", "Se encontrar um problema de segurança no site ou em materiais pré-lançamento, escreva para info@sismosmart.com. Somos gratos a quem divulga de forma responsável."],
      ["Plano de segurança do dispositivo", "Firmware assinado, armazenamento criptografado, chaves por dispositivo e atualização com rollback são metas de segurança, não capacidades implantadas. Só serão publicados como atuais após evidência de implementação e revisão."],
    ],
  },
});
