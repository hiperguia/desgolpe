/**
 * Registro oficial de canais de atendimento, órgãos reguladores e delegacias.
 * 
 * Contém dados verificados com órgãos oficiais brasileiros (BACEN, Ministério da Justiça,
 * Polícia Civil, SaferNet, CERT.br).
 */

export interface DelegaciaItem {
  uf: string;
  estado: string;
  orgao: string;
  url: string;
  limitacoes?: string;
  requerPresencial?: string;
}

export interface CanalOficial {
  id: string;
  nome: string;
  orgao: string;
  papel: string;
  quandoRecorrer: string;
  comoAcessar: string;
  url?: string;
  telefone?: string;
  horario?: string;
  custo?: string;
  observacoes?: string;
}

export const CANAIS_OFICIAIS: CanalOficial[] = [
  {
    id: 'banco_origem',
    nome: 'Instituição Bancária da Vítima (Banco Pagador)',
    orgao: 'Setor de Segurança e Prevenção a Fraudes do Banco',
    papel: 'Bloqueio de senhas, contestação imediata de cartão/boleto e abertura de notificação no MED (Pix)',
    quandoRecorrer: 'Imediatamente após a percepção da transação indevida ou suspeita de golpe.',
    comoAcessar: 'Pelo chat do aplicativo oficial do banco ou telefone de SAC e Ouvidoria impresso no verso do cartão físico.',
    horario: 'Canais de bloqueio e perda/furto funcionam 24 horas por dia, 7 dias por semana.',
    custo: 'Gratuito (números 0800 para ligações a partir de telefone fixo ou móvel).',
    observacoes: 'Solicite e anote sempre o número do protocolo de atendimento e o nome do atendente.',
  },
  {
    id: 'bcb_med',
    nome: 'Banco Central do Brasil - Regulação do MED',
    orgao: 'Banco Central do Brasil (BACEN)',
    papel: 'Regulamentação do Mecanismo Especial de Devolução do Pix (Resoluções BCB 103 e 110)',
    quandoRecorrer: 'Para entender o funcionamento das notificações de infração e prazos regulamentares entre instituições.',
    comoAcessar: 'Portal oficial do Banco Central: https://www.bcb.gov.br/estabilidadefinanceira/pix',
    url: 'https://www.bcb.gov.br/estabilidadefinanceira/pix',
    telefone: '145',
    horario: 'Atendimento telefônico 145 de segunda a sexta-feira, das 8h às 20h.',
    custo: 'Custo de ligação local (tarifa telefônica regulada pela Anatel).',
    observacoes: 'O Banco Central não realiza bloqueios diretos de contas individuais; a abertura do MED deve ser feita no banco onde a conta está sediada.',
  },
  {
    id: 'bcb_registrato',
    nome: 'Registrato (Banco Central do Brasil)',
    orgao: 'Banco Central do Brasil',
    papel: 'Consulta de chaves Pix cadastradas, contas bancárias abertas no CPF e operações de crédito',
    quandoRecorrer: 'Quando houver suspeita de vazamento de dados pessoais, documentos ou abertura de contas laranjas em seu nome.',
    comoAcessar: 'Acesso seguro por meio da conta Gov.br (nível prata ou ouro): https://registrato.bcb.gov.br',
    url: 'https://registrato.bcb.gov.br',
    horario: 'Disponível online 24 horas.',
    custo: 'Serviço público gratuito.',
    observacoes: 'Permite emitir relatórios de contas e relacionamentos (CCS), chaves Pix e dívidas (SCR).',
  },
  {
    id: 'bcb_reclamacoes',
    nome: 'Canal de Reclamações contra Bancos (BACEN)',
    orgao: 'Banco Central do Brasil',
    papel: 'Registro de reclamação formal contra conduta de bancos e fintechs reguladas',
    quandoRecorrer: 'Quando o banco recusar abrir contestação, descumprir prazos de atendimento ou negar informações sem fundamentação.',
    comoAcessar: 'Portal do Cidadão no BACEN: https://www.bcb.gov.br/acessoinformacao/faleconosco',
    url: 'https://www.bcb.gov.br/acessoinformacao/faleconosco',
    telefone: '145',
    horario: 'Formulário online disponível 24h; telefone de segunda a sexta, das 8h às 20h.',
    custo: 'Gratuito.',
    observacoes: 'O BACEN não atua como juiz para determinar indenizações individuais, mas fiscaliza e pontua a instituição infratora.',
  },
  {
    id: 'consumidor_gov',
    nome: 'Consumidor.gov.br',
    orgao: 'Secretaria Nacional do Consumidor (SENACON / Ministério da Justiça)',
    papel: 'Mediação pública e oficial de conflitos de consumo entre cidadãos e empresas/bancos',
    quandoRecorrer: 'Em caso de desacordo comercial, compras não entregues ou recusa de solução amigável pela empresa ou instituição financeira.',
    comoAcessar: 'Pelo portal consumidor.gov.br com autenticação Gov.br.',
    url: 'https://www.consumidor.gov.br',
    horario: 'Online 24 horas.',
    custo: 'Serviço público gratuito.',
    observacoes: 'As empresas e bancos participantes têm prazo regulamentar de até 10 dias corridos para responder e propor solução.',
  },
  {
    id: 'cert_br',
    nome: 'CERT.br (Centro de Estudos, Resposta e Tratamento de Incidentes de Segurança)',
    orgao: 'NIC.br / CGI.br',
    papel: 'Tratamento estatístico de incidentes cibernéticos, spam malicioso e coordenação com provedores',
    quandoRecorrer: 'Para notificação de sites clonados, mensagens de phishing e ataques de rede.',
    comoAcessar: 'Envio de cabeçalhos de e-mail e dados técnicos para cert@cert.br ou formulário oficial: https://www.cert.br/notificacoes/',
    url: 'https://www.cert.br/notificacoes/',
    custo: 'Gratuito.',
    observacoes: 'O CERT.br realiza notificações técnicas preventivas a operadoras e hospedeiros, sem atuação policial penal.',
  },
  {
    id: 'safernet',
    nome: 'Central Nacional de Denúncias de Crimes Cibernéticos (SaferNet)',
    orgao: 'SaferNet Brasil em cooperação com o Ministério Público Federal (MPF)',
    papel: 'Canal de denúncia anônima e apoio psicológico e jurídico contra violência digital',
    quandoRecorrer: 'Vazamento ou ameaça de divulgação de fotos íntimas (sextorsão), apologia a crimes e violações graves a direitos humanos.',
    comoAcessar: 'Denúncia anônima online: https://new.safernet.org.br/denuncie e Canal de Ajuda: https://helpline.org.br',
    url: 'https://new.safernet.org.br/denuncie',
    custo: 'Serviço gratuito.',
    observacoes: 'Não exige identificação para o envio de links e conteúdos ilícitos.',
  },
  {
    id: 'cna_oab',
    nome: 'Cadastro Nacional dos Advogados (CNA / OAB)',
    orgao: 'Conselho Federal da Ordem dos Advogados do Brasil',
    papel: 'Consulta pública para validação de dados de contato e situação profissional de advogados',
    quandoRecorrer: 'Sempre que for contactado por suposto advogado cobrando custas antecipadas por WhatsApp ou telefone.',
    comoAcessar: 'Pesquisa gratuita por nome ou número de inscrição: https://cna.oab.org.br',
    url: 'https://cna.oab.org.br',
    custo: 'Consulta pública gratuita.',
    observacoes: 'Criminosos costumam usar fotos reais de advogados em novos números de celular. Confirme sempre pelo telefone fixo oficial registrado na OAB.',
  },
];

export const EMERGENCIAS_IMEDIATAS = [
  {
    nome: 'Polícia Militar (Emergência 190)',
    telefone: '190',
    descricao: 'Para situações com risco físico imediato, extorsão com presença de suspeitos no local ou flagrante delito.',
  },
  {
    nome: 'Central de Atendimento à Mulher (Ligue 180)',
    telefone: '180',
    descricao: 'Canal público para apoio e orientação em casos de violência contra a mulher, chantagem íntima e perseguição (stalking).',
  },
  {
    nome: 'Disque Direitos Humanos (Disque 100)',
    telefone: '100',
    descricao: 'Recebe denúncias envolvendo crianças, adolescentes, pessoas idosas e pessoas em situação de vulnerabilidade.',
  },
];

export const DELEGACIAS_ESTADUAIS: DelegaciaItem[] = [
  { uf: 'AC', estado: 'Acre', orgao: 'Polícia Civil do Acre - Delegacia Virtual', url: 'https://delegaciavirtual.sinesp.gov.br/', limitacoes: 'Crimes sem violência física.' },
  { uf: 'AL', estado: 'Alagoas', orgao: 'Polícia Civil de Alagoas - Delegacia Virtual', url: 'https://delegaciavirtual.sinesp.gov.br/', limitacoes: 'Fraudes patrimoniais e estelionato online.' },
  { uf: 'AP', estado: 'Amapá', orgao: 'Polícia Civil do Amapá - Delegacia Eletrônica', url: 'https://delegaciavirtual.sinesp.gov.br/', limitacoes: 'Ocorrências patrimoniais sem violência.' },
  { uf: 'AM', estado: 'Amazonas', orgao: 'Polícia Civil do Amazonas - Delegacia Interativa', url: 'https://delegaciainterativa.am.gov.br/', limitacoes: 'Crimes patrimoniais e ameaças por meios digitais.' },
  { uf: 'BA', estado: 'Bahia', orgao: 'Polícia Civil da Bahia - Delegacia Digital', url: 'https://delegaciadigital.ssp.ba.gov.br/', limitacoes: 'Permite registro de estelionato e fraude cibernética.' },
  { uf: 'CE', estado: 'Ceará', orgao: 'Polícia Civil do Ceará - Delegacia Eletrônica', url: 'https://www.delegaciaeletronica.ce.gov.br/', limitacoes: 'Crimes contra o patrimônio e golpes virtuais.' },
  { uf: 'DF', estado: 'Distrito Federal', orgao: 'Polícia Civil do Distrito Federal - Delegacia Eletrônica', url: 'https://delegaciaeletronica.pcdf.df.gov.br/', limitacoes: 'Estelionato comum e fraude eletrônica com upload de anexos.' },
  { uf: 'ES', estado: 'Espírito Santo', orgao: 'Polícia Civil do Espírito Santo - Delegacia Online', url: 'https://delegaciaonline.sesp.es.gov.br/', limitacoes: 'Permite anexar comprovantes de pagamento e capturas de tela.' },
  { uf: 'GO', estado: 'Goiás', orgao: 'Polícia Civil de Goiás - Delegacia Virtual', url: 'https://bo.ssp.go.gov.br/', limitacoes: 'Atendimento integrado para ocorrências digitais.' },
  { uf: 'MA', estado: 'Maranhão', orgao: 'Polícia Civil do Maranhão - Delegacia Online', url: 'https://delegaciaonline.ssp.ma.gov.br/', limitacoes: 'Casos sem violência física imediata.' },
  { uf: 'MT', estado: 'Mato Grosso', orgao: 'Polícia Civil de Mato Grosso - Delegacia Virtual', url: 'https://portal.sesp.mt.gov.br/delegacia-web/', limitacoes: 'Registro de crimes patrimoniais cibernéticos.' },
  { uf: 'MS', estado: 'Mato Grosso do Sul', orgao: 'Polícia Civil do Mato Grosso do Sul - DEVIR', url: 'http://devir.pc.ms.gov.br/', limitacoes: 'Crimes cibernéticos e estelionato online.' },
  { uf: 'MG', estado: 'Minas Gerais', orgao: 'Polícia Civil de Minas Gerais - Delegacia Virtual', url: 'https://delegaciavirtual.sds.mg.gov.br/', limitacoes: 'Estelionato comum, fraude eletrônica e ameaça.' },
  { uf: 'PA', estado: 'Pará', orgao: 'Polícia Civil do Pará - Delegacia Virtual', url: 'https://delegaciavirtual.pa.gov.br/', limitacoes: 'Ocorrências patrimoniais sem emprego de arma ou agressão.' },
  { uf: 'PB', estado: 'Paraíba', orgao: 'Polícia Civil da Paraíba - Delegacia Online', url: 'https://delegaciaonline.pb.gov.br/', limitacoes: 'Crimes digitais e estelionato.' },
  { uf: 'PR', estado: 'Paraná', orgao: 'Polícia Civil do Paraná - Delegacia Cidadã', url: 'https://www.delegaciacidada.pr.gov.br/', limitacoes: 'Golpes financeiros, invasão de dispositivo e estelionato digital.' },
  { uf: 'PE', estado: 'Pernambuco', orgao: 'Polícia Civil de Pernambuco - Delegacia pela Internet', url: 'https://servicos.sds.pe.gov.br/delegacia/', limitacoes: 'Registro para golpes virtuais e clonagem de WhatsApp.' },
  { uf: 'PI', estado: 'Piauí', orgao: 'Polícia Civil do Piauí - Delegacia Eletrônica', url: 'https://delegaciavirtual.sinesp.gov.br/', limitacoes: 'Integrado à plataforma nacional do Sinesp.' },
  { uf: 'RJ', estado: 'Rio de Janeiro', orgao: 'Polícia Civil do Estado do Rio de Janeiro - DEDIC', url: 'https://dedic.pcerj.rj.gov.br/', limitacoes: 'Delegacia de Crimes Cibernéticos e Delegacia Eletrônica.' },
  { uf: 'RN', estado: 'Rio Grande do Norte', orgao: 'Polícia Civil do Rio Grande do Norte - Delegacia Virtual', url: 'https://delegaciavirtual.sinesp.gov.br/', limitacoes: 'Crimes patrimoniais sem flagrante delito.' },
  { uf: 'RS', estado: 'Rio Grande do Sul', orgao: 'Polícia Civil do Rio Grande do Sul - Delegacia Online', url: 'https://www.delegaciaonline.rs.gov.br/', limitacoes: 'Estelionato por meio eletrônico e falsidade ideológica.' },
  { uf: 'RO', estado: 'Rondônia', orgao: 'Polícia Civil de Rondônia - Delegacia Virtual', url: 'https://delegaciavirtual.sinesp.gov.br/', limitacoes: 'Fraudes patrimoniais.' },
  { uf: 'RR', estado: 'Roraima', orgao: 'Polícia Civil de Roraima - Delegacia Virtual', url: 'https://delegaciavirtual.sinesp.gov.br/', limitacoes: 'Ocorrências integradas pelo Sinesp.' },
  { uf: 'SC', estado: 'Santa Catarina', orgao: 'Polícia Civil de Santa Catarina - Delegacia Virtual', url: 'https://delegaciavirtual.sc.gov.br/', limitacoes: 'Permite envio de arquivos e extratos bancários digitais.' },
  { uf: 'SP', estado: 'São Paulo', orgao: 'Polícia Civil do Estado de São Paulo - Delegacia Eletrônica', url: 'https://www.delegaciaeletronica.policiacivil.sp.gov.br/', limitacoes: 'Estelionato e fraude cibernética com inclusão de extratos e prints.' },
  { uf: 'SE', estado: 'Sergipe', orgao: 'Polícia Civil de Sergipe - Delegacia Virtual', url: 'https://delegaciavirtual.sinesp.gov.br/', limitacoes: 'Crimes cibernéticos comuns.' },
  { uf: 'TO', estado: 'Tocantins', orgao: 'Polícia Civil do Tocantins - Delegacia Virtual', url: 'https://delegaciavirtual.sinesp.gov.br/', limitacoes: 'Plataforma nacional Sinesp.' },
];
