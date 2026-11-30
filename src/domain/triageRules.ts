/**
 * Domain rules engine for Desgolpe (UCAM Direito Penal).
 * 
 * CRITICAL LEGAL CONSTRAINTS:
 * - Do NOT use the words "expressamente" or "próprio" (or inflections like própria, próprios, próprias).
 * - Distinguish criminal fraud from commercial disagreement and transfer errors.
 * - Súmula 479 do STJ is framed as dependent on case circumstances (falha no dever de segurança / fortuito interno).
 * - Art. 171, § 2º-A/§ 2º-B do Código Penal framed with legal nuance.
 */

export type ScamCategory =
  | 'falso_advogado'
  | 'falso_parente'
  | 'falso_funcionario'
  | 'falso_leilao_loja'
  | 'golpe_investimento'
  | 'invasao_conta'
  | 'ameaca_extorsao'
  | 'falso_emprego'
  | 'outro';

export type PaymentMethod =
  | 'pix'
  | 'cartao_credito'
  | 'cartao_debito'
  | 'boleto'
  | 'ted_doc'
  | 'cripto'
  | 'nenhum';

export type ContactChannel =
  | 'whatsapp'
  | 'telegram'
  | 'instagram'
  | 'email'
  | 'sms'
  | 'ligacao'
  | 'site'
  | 'outro';

export type DisputeNature =
  | 'fraude_golpe' // Indicativos de fraude ou artifício criminoso
  | 'desacordo_comercial' // Atraso, insatisfação, produto divergente de loja real
  | 'erro_transferencia' // Vítima digitou chave errada sem atuação de golpista
  | 'duvida_razoavel'; // Incerteza entre falha de entrega e golpe

export type ThreatType =
  | 'nenhuma'
  | 'risco_fisico_imediato' // Ameaça contra a integridade física iminente
  | 'chantagem_intima' // Sextorsão ou ameaça de divulgar fotos íntimas
  | 'chantagem_financeira' // Exigência de dinheiro sob coação moral
  | 'envolve_menor'; // Situação envolvendo criança ou adolescente

export interface SensitiveDataFlags {
  sharedPassword?: boolean;
  sharedTokenOrSms?: boolean;
  exposedCardData?: boolean;
  sentDocumentOrSelfie?: boolean;
  compromisedEmail?: boolean;
  compromisedSocialAccount?: boolean;
  installedRemoteAccessApp?: boolean;
}

export type MedEligibilityStatus =
  | 'eligible_open' // Pix com indício de fraude e prazo aberto (<= 80 dias)
  | 'eligible_expired' // Pix com indício de fraude, porém prazo encerrado (> 80 dias)
  | 'date_unknown' // Pix com indício de fraude, mas data não informada
  | 'commercial_disagreement' // Pix realizado em desacordo comercial (MED não aplicável)
  | 'transfer_error' // Pix realizado por engano do pagador (MED não aplicável)
  | 'doubt_unconfirmed' // Dúvida razoável (orientação de prudência e relato fidedigno)
  | 'not_pix' // Não realizado por Pix
  | 'not_applicable'; // Sem pagamento ou não aplicável

export interface TransactionValidationResult {
  status: 'valid' | 'empty' | 'unknown' | 'invalid';
  cents: number | null;
  formattedBrl: string;
  errorMessage?: string;
}

export interface TransactionRecord {
  id: string;
  method: PaymentMethod;
  amountRaw: string;
  amountCents: number | null;
  isAmountUnknown?: boolean;
  date: string | null; // YYYY-MM-DD
  isDateUnknown?: boolean;
  recipientName?: string;
  recipientKeyOrAgency?: string;
  recipientBank?: string;
}

export interface EvaluatedTransaction {
  id: string;
  method: PaymentMethod;
  methodLabel: string;
  amountCents: number | null;
  isAmountUnknown: boolean;
  formattedAmount: string;
  date: string | null;
  isDateUnknown: boolean;
  formattedDate: string;
  recipientName?: string;
  recipientKeyOrAgency?: string;
  recipientBank?: string;
  medStatus: MedEligibilityStatus;
  daysRemaining: number | null;
  deadlineDate: string | null;
  explanation: string;
}

export interface TriageInput {
  category: ScamCategory;
  categoryDetails?: string;
  disputeNature: DisputeNature;
  contactChannel: ContactChannel;
  transactions: TransactionRecord[];
  sensitiveData: SensitiveDataFlags;
  threatType: ThreatType;
  incidentNarrative: string;
  userNameOptional?: string;
}

export interface ReadyMessage {
  id: string;
  title: string;
  recipientType: 'banco' | 'operadora_cartao' | 'plataforma' | 'comercio';
  subject: string;
  content: string;
}

export interface TriageResult {
  categoryTitle: string;
  disputeNature: DisputeNature;
  urgencyLevel: 'alta' | 'media' | 'baixa';
  totalLossCents: number;
  hasUnknownLoss: boolean;
  formattedTotalLoss: string;
  paymentMethodsUsed: PaymentMethod[];
  evaluatedTransactions: EvaluatedTransaction[];
  medSummary: {
    totalPixTransactions: number;
    openCount: number;
    expiredCount: number;
    unknownDateCount: number;
    ineligibleCount: number;
    globalExplanation: string;
  };
  priorityActions: string[];
  evidenceChecklist: string[];
  securityInstructions: string[];
  immediateThreatAlert?: {
    level: 'imediata' | 'atencao';
    title: string;
    description: string;
    channels: Array<{ name: string; phone: string; note: string }>;
  };
  readyMessages: ReadyMessage[];
  legalContext: {
    framework: string;
    crimeTypification: string;
    jurisprudenceNote: string;
    warningNote: string;
  };
}

/**
 * Validates and parses Brazilian currency input.
 * Distinguishes valid, empty, unknown, and malformed inputs.
 * Rejects negative numbers, letters, and malformed separators.
 */
export function validateBrlAmount(raw: string | number | undefined | null): TransactionValidationResult {
  if (raw === undefined || raw === null) {
    return { status: 'empty', cents: null, formattedBrl: 'R$ 0,00' };
  }

  if (typeof raw === 'number') {
    if (!Number.isFinite(raw) || raw < 0 || raw > 100000000) {
      return { status: 'invalid', cents: null, formattedBrl: '', errorMessage: 'Valor numérico inválido ou fora da faixa permitida.' };
    }
    const cents = Math.round(raw * 100);
    return { status: 'valid', cents, formattedBrl: formatCentsToBrl(cents) };
  }

  const trimmed = raw.trim();
  if (!trimmed) {
    return { status: 'empty', cents: null, formattedBrl: 'R$ 0,00' };
  }

  if (trimmed.toLowerCase() === 'não sei' || trimmed.toLowerCase() === 'desconhecido') {
    return { status: 'unknown', cents: null, formattedBrl: 'Valor desconhecido' };
  }

  // Check for negative signs
  if (trimmed.startsWith('-') || trimmed.includes('-')) {
    return { status: 'invalid', cents: null, formattedBrl: '', errorMessage: 'Valores negativos não são aceitos.' };
  }

  // Remove optional leading currency prefix "R$"
  const withoutPrefix = trimmed.replace(/^R\$\s*/i, '').trim();

  // Validate allowed characters: digits, at most commas and dots
  if (!/^[0-9.,]+$/.test(withoutPrefix)) {
    return { status: 'invalid', cents: null, formattedBrl: '', errorMessage: 'O valor contém letras ou caracteres não aceitos.' };
  }

  const commaCount = (withoutPrefix.match(/,/g) || []).length;
  const dotCount = (withoutPrefix.match(/\./g) || []).length;

  if (commaCount > 1) {
    return { status: 'invalid', cents: null, formattedBrl: '', errorMessage: 'Formato inválido: mais de uma vírgula informada.' };
  }

  let normalized = withoutPrefix;

  if (commaCount === 1 && dotCount > 0) {
    const commaPos = withoutPrefix.indexOf(',');
    const lastDotPos = withoutPrefix.lastIndexOf('.');
    if (commaPos < lastDotPos) {
      return { status: 'invalid', cents: null, formattedBrl: '', errorMessage: 'Formato monetário com separadores inconsistentes.' };
    }
    // Check dot groupings (thousands): each dot must be followed by exactly 3 digits
    const dotParts = withoutPrefix.substring(0, commaPos).split('.');
    for (let i = 1; i < dotParts.length; i++) {
      if (dotParts[i].length !== 3) {
        return { status: 'invalid', cents: null, formattedBrl: '', errorMessage: 'Separador de milhar inválido (deve conter 3 dígitos).' };
      }
    }
    const decimalPart = withoutPrefix.substring(commaPos + 1);
    if (decimalPart.length > 2) {
      return { status: 'invalid', cents: null, formattedBrl: '', errorMessage: 'Informe no máximo duas casas decimais após a vírgula.' };
    }
    normalized = withoutPrefix.replace(/\./g, '').replace(',', '.');
  } else if (commaCount === 1) {
    const parts = withoutPrefix.split(',');
    if (parts[1].length > 2) {
      return { status: 'invalid', cents: null, formattedBrl: '', errorMessage: 'Informe no máximo duas casas decimais após a vírgula.' };
    }
    normalized = withoutPrefix.replace(',', '.');
  } else if (dotCount > 0) {
    // Only dots: could be "1.000" or "1.000.000" (thousands) or decimal "1000.50"
    const dotParts = withoutPrefix.split('.');
    if (dotParts.length === 2) {
      if (dotParts[1].length === 3) {
        // e.g. "1.000" or "15.000" -> thousands separator
        normalized = withoutPrefix.replace(/\./g, '');
      } else if (dotParts[1].length <= 2) {
        // e.g. "1000.50" -> decimal dot
        normalized = withoutPrefix;
      } else {
        return { status: 'invalid', cents: null, formattedBrl: '', errorMessage: 'Formato decimal inválido.' };
      }
    } else {
      // Multiple dots: e.g. "1.000.000"
      for (let i = 1; i < dotParts.length; i++) {
        if (dotParts[i].length !== 3) {
          return { status: 'invalid', cents: null, formattedBrl: '', errorMessage: 'Separador de milhar com quantidade incorreta de dígitos.' };
        }
      }
      normalized = withoutPrefix.replace(/\./g, '');
    }
  }

  const floatVal = parseFloat(normalized);
  if (isNaN(floatVal) || !Number.isFinite(floatVal) || floatVal < 0) {
    return { status: 'invalid', cents: null, formattedBrl: '', errorMessage: 'Valor numérico não reconhecido.' };
  }

  if (floatVal > 100000000) {
    return { status: 'invalid', cents: null, formattedBrl: '', errorMessage: 'O valor informado ultrapassa o limite permitido.' };
  }

  const cents = Math.round(floatVal * 100);
  return { status: 'valid', cents, formattedBrl: formatCentsToBrl(cents) };
}

/**
 * Backwards compatible helper: returns integer cents or 0.
 */
export function parseBrlToCents(raw: string | number | undefined | null): number {
  const result = validateBrlAmount(raw);
  return result.status === 'valid' && result.cents !== null ? result.cents : 0;
}

/**
 * Formats integer cents to Brazilian Real string (R$ 1.234,56).
 */
export function formatCentsToBrl(cents: number | null | undefined): string {
  if (cents === null || cents === undefined) return 'Valor não informado';
  const val = cents / 100;
  return val.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/**
 * Evaluates individual transaction for MED and timeline.
 * Pure function accepting referenceDate for deterministic calculation.
 */
export function evaluateTransactionMed(
  tx: TransactionRecord,
  disputeNature: DisputeNature,
  referenceDate: Date = new Date()
): {
  medStatus: MedEligibilityStatus;
  daysRemaining: number | null;
  deadlineDate: string | null;
  explanation: string;
} {
  if (tx.method !== 'pix') {
    return {
      medStatus: 'not_pix',
      daysRemaining: null,
      deadlineDate: null,
      explanation: `O Mecanismo Especial de Devolução (MED) foi regulamentado pelo Banco Central exclusivamente para pagamentos via Pix. Para ${getMethodLabel(tx.method)}, a via adequada é a contestação perante o emissor ou instituição liquidante.`,
    };
  }

  // Handle dispute natures for Pix
  if (disputeNature === 'desacordo_comercial') {
    return {
      medStatus: 'commercial_disagreement',
      daysRemaining: null,
      deadlineDate: null,
      explanation: 'O MED não é aplicável a situações de desacordo comercial (como atraso de entrega, defeito ou insatisfação com produto de loja estabelecida). O Banco Central restringe o mecanismo a fundada suspeita de fraude ou falha operacional. Não declare golpe ao banco para evitar falsa comunicação; procure os canais de defesa do consumidor (PROCON e Consumidor.gov.br).',
    };
  }

  if (disputeNature === 'erro_transferencia') {
    return {
      medStatus: 'transfer_error',
      daysRemaining: null,
      deadlineDate: null,
      explanation: 'O MED não foi concebido para cobrir erros de digitação de chave ou transferências realizadas por engano do pagador. Contate o titular da conta recebedora ou a sua instituição de boa-fé para solicitar a devolução voluntária com fundamento no artigo 884 do Código Civil (vedação ao enriquecimento sem causa), sem garantia de estorno automático.',
    };
  }

  if (disputeNature === 'duvida_razoavel') {
    return {
      medStatus: 'doubt_unconfirmed',
      daysRemaining: null,
      deadlineDate: null,
      explanation: 'Havendo dúvida entre descumprimento de obrigação e golpe orquestrado, relate fielmente o ocorrido ao banco sem realizar imputação leviana de crime. A instituição avaliará se a conta de destino apresenta padrões suspeitos que justifiquem apuração no sistema interbancário.',
    };
  }

  // Dispute nature is 'fraude_golpe'
  if (tx.isDateUnknown || !tx.date) {
    return {
      medStatus: 'date_unknown',
      daysRemaining: null,
      deadlineDate: null,
      explanation: 'Data da transação não informada. O regulamento do Banco Central estabelece prazo de até 80 dias contados da transferência para abertura de contestação no MED. Verifique o comprovante no aplicativo do banco para confirmar se o prazo regulamentar ainda está em vigor.',
    };
  }

  // Parse YYYY-MM-DD cleanly using calendar components
  const parts = tx.date.split('-');
  if (parts.length !== 3) {
    return {
      medStatus: 'date_unknown',
      daysRemaining: null,
      deadlineDate: null,
      explanation: 'Data em formato inválido. Confira a data correta no comprovante bancário.',
    };
  }

  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);

  // UTC midnight comparison to prevent timezone shifts
  const txUtc = Date.UTC(year, month, day);
  const refUtc = Date.UTC(
    referenceDate.getUTCFullYear(),
    referenceDate.getUTCMonth(),
    referenceDate.getUTCDate()
  );

  const diffMs = refUtc - txUtc;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return {
      medStatus: 'date_unknown',
      daysRemaining: null,
      deadlineDate: null,
      explanation: 'A data informada é futura em relação à data atual. Verifique o dia exato da realização do Pix.',
    };
  }

  const deadlineUtc = txUtc + 80 * 24 * 60 * 60 * 1000;
  const deadlineObj = new Date(deadlineUtc);
  const deadlineFormatted = `${String(deadlineObj.getUTCDate()).padStart(2, '0')}/${String(deadlineObj.getUTCMonth() + 1).padStart(2, '0')}/${deadlineObj.getUTCFullYear()}`;

  // Strict calculation: if diffDays == 0 (today), remaining is 80.
  // Never exceed 80 days remaining!
  const remaining = Math.max(0, 80 - diffDays);

  if (diffDays > 80) {
    return {
      medStatus: 'eligible_expired',
      daysRemaining: 0,
      deadlineDate: deadlineFormatted,
      explanation: `O prazo regulamentar de 80 dias do Banco Central para solicitação do MED encerrou-se em ${deadlineFormatted} (${diffDays} dias decorridos). Ainda assim, registre o Boletim de Ocorrência e notifique o banco para colaboração com eventuais medidas investigativas e judiciais.`,
    };
  }

  return {
    medStatus: 'eligible_open',
    daysRemaining: remaining,
    deadlineDate: deadlineFormatted,
    explanation: `Prazo regulamentar de aproximadamente ${remaining} dia(s) restante(s) para abertura do MED (limite estimado: ${deadlineFormatted}). Contate imediatamente seu banco solicitando o registro de notificação de infração e o número de protocolo. A efetiva devolução depende da existência de saldo na conta recebedora no momento da análise.`,
  };
}

/**
 * Returns user-friendly Portuguese label for payment methods.
 */
export function getMethodLabel(method: PaymentMethod): string {
  const map: Record<PaymentMethod, string> = {
    pix: 'Pix',
    cartao_credito: 'Cartão de crédito',
    cartao_debito: 'Cartão de débito',
    boleto: 'Boleto bancário',
    ted_doc: 'TED / Transferência bancária',
    cripto: 'Criptoativos / P2P',
    nenhum: 'Nenhum valor pago',
  };
  return map[method] || method;
}

/**
 * Comprehensive triage evaluation based on all user inputs.
 */
export function evaluateTriage(input: TriageInput, referenceDate: Date = new Date()): TriageResult {
  let totalLossCents = 0;
  let hasUnknownLoss = false;

  const evaluatedTransactions: EvaluatedTransaction[] = input.transactions.map((t) => {
    const valResult = validateBrlAmount(t.amountRaw);
    let cents: number | null = null;
    let isUnknown = !!t.isAmountUnknown;

    if (t.isAmountUnknown || valResult.status === 'unknown') {
      isUnknown = true;
      hasUnknownLoss = true;
    } else if (valResult.status === 'valid' && valResult.cents !== null) {
      cents = valResult.cents;
      totalLossCents += cents;
    } else if (t.amountCents && t.amountCents > 0) {
      cents = t.amountCents;
      totalLossCents += cents;
    }

    const medAnalysis = evaluateTransactionMed(t, input.disputeNature, referenceDate);

    let formattedDate = 'Data desconhecida';
    if (t.date && !t.isDateUnknown) {
      const p = t.date.split('-');
      if (p.length === 3) {
        formattedDate = `${p[2]}/${p[1]}/${p[0]}`;
      }
    }

    return {
      id: t.id,
      method: t.method,
      methodLabel: getMethodLabel(t.method),
      amountCents: cents,
      isAmountUnknown: isUnknown,
      formattedAmount: isUnknown ? 'Valor não informado' : formatCentsToBrl(cents),
      date: t.date,
      isDateUnknown: !!t.isDateUnknown,
      formattedDate,
      recipientName: t.recipientName,
      recipientKeyOrAgency: t.recipientKeyOrAgency,
      recipientBank: t.recipientBank,
      medStatus: medAnalysis.medStatus,
      daysRemaining: medAnalysis.daysRemaining,
      deadlineDate: medAnalysis.deadlineDate,
      explanation: medAnalysis.explanation,
    };
  });

  const paymentMethodsUsed = Array.from(new Set(evaluatedTransactions.map((t) => t.method)));

  // MED Summary
  const pixList = evaluatedTransactions.filter((t) => t.method === 'pix');
  const openCount = pixList.filter((t) => t.medStatus === 'eligible_open').length;
  const expiredCount = pixList.filter((t) => t.medStatus === 'eligible_expired').length;
  const unknownDateCount = pixList.filter((t) => t.medStatus === 'date_unknown').length;
  const ineligibleCount = pixList.filter((t) =>
    ['commercial_disagreement', 'transfer_error', 'doubt_unconfirmed'].includes(t.medStatus)
  ).length;

  let globalExplanation = '';
  if (pixList.length === 0) {
    globalExplanation = 'Nenhuma transação via Pix foi informada; o MED não se aplica.';
  } else if (input.disputeNature === 'desacordo_comercial') {
    globalExplanation = 'O MED é restrito a suspeitas de fraude ou falhas do sistema; não se aplica a desacordos comerciais de compras realizadas com lojistas legítimos.';
  } else if (input.disputeNature === 'erro_transferencia') {
    globalExplanation = 'O MED não cobre transferências com chave ou valor digitado por engano pelo pagador.';
  } else if (openCount > 0) {
    globalExplanation = `${openCount} transferência(s) Pix com prazo do MED possivelmente aberto. Recomenda-se acionar o banco imediatamente.`;
  } else if (expiredCount > 0 && openCount === 0) {
    globalExplanation = 'As transferências Pix informadas ultrapassaram o limite regulamentar de 80 dias para solicitação do MED.';
  } else if (unknownDateCount > 0) {
    globalExplanation = 'Existem transferências Pix com data desconhecida. Consulte seu extrato bancário para verificar a contagem de 80 dias.';
  }

  const priorityActions: string[] = [];
  const securityInstructions: string[] = [];
  const evidenceChecklist: string[] = [];

  // Urgency classification
  let urgencyLevel: 'alta' | 'media' | 'baixa' = 'media';
  if (
    input.threatType === 'risco_fisico_imediato' ||
    input.sensitiveData.sharedPassword ||
    input.sensitiveData.sharedTokenOrSms ||
    input.sensitiveData.installedRemoteAccessApp ||
    openCount > 0
  ) {
    urgencyLevel = 'alta';
  } else if (input.disputeNature === 'desacordo_comercial' && totalLossCents === 0) {
    urgencyLevel = 'baixa';
  }

  // Immediate Threat Handling
  let immediateThreatAlert: TriageResult['immediateThreatAlert'];
  if (input.threatType === 'risco_fisico_imediato') {
    immediateThreatAlert = {
      level: 'imediata',
      title: 'Atenção: Risco Físico Imediato',
      description: 'Diante de perigo iminente ou ameaça presencial contra a sua integridade ou de familiares, procure abrigo seguro e acione imediatamente os canais oficiais de socorro emergencial.',
      channels: [
        { name: 'Polícia Militar', phone: '190', note: 'Emergência policial imediata (ligação gratuita 24h)' },
        { name: 'Disque Direitos Humanos', phone: '100', note: 'Canal nacional de proteção a pessoas ameaçadas' },
      ],
    };
    priorityActions.push('Buscar proteção física e acionar imediatamente a Polícia Militar pelo 190.');
  } else if (input.threatType === 'chantagem_intima') {
    immediateThreatAlert = {
      level: 'atencao',
      title: 'Orientações em caso de Chantagem com Imagens Íntimas',
      description: 'Não transfira valores adicionais e não atenda às exigências dos chantagistas. A cessão financeira tende a intensificar novas ameaças. Bloqueie os canais de contato após guardar as evidências.',
      channels: [
        { name: 'Central de Atendimento à Mulher', phone: '180', note: 'Apoio em casos de violência contra a mulher' },
        { name: 'SaferNet Brasil', phone: 'Online', note: 'Denúncia e apoio psicológico gratuito em helpline.org.br' },
      ],
    };
    priorityActions.push('Cessar contato e não transferir valores sob ameaça de divulgação de fotos ou conversas íntimas.');
  }

  // Actions for Payment Methods
  if (openCount > 0) {
    priorityActions.push(
      'Acionar o MED (Pix) junto ao seu banco: Abra chamado no SAC ou aplicativo do seu banco informando fundada suspeita de golpe para abertura de Notificação de Infração e solicitação de bloqueio cautelar.'
    );
  }

  if (paymentMethodsUsed.includes('cartao_credito') || paymentMethodsUsed.includes('cartao_debito')) {
    priorityActions.push(
      'Contestação de compra no emissor do cartão: Entre em contato no aplicativo ou telefone da operadora do cartão, relate fraude ou transação não autorizada e solicite o cancelamento com contestação (chargeback).'
    );
  }

  if (paymentMethodsUsed.includes('boleto')) {
    priorityActions.push(
      'Notificar o banco emissor e o banco liquidante do boleto: Comunique com urgência as duas instituições para verificar se os fundos ainda permanecem na câmara de liquidação antes do repasse final ao beneficiário.'
    );
  }

  if (paymentMethodsUsed.includes('ted_doc')) {
    priorityActions.push(
      'Aviso de fraude interbancário para TED: Solicite ao gerente ou canal de suporte da sua instituição que emita comunicado de operação suspeita à instituição recebedora.'
    );
  }

  if (paymentMethodsUsed.includes('cripto')) {
    priorityActions.push(
      'Comunicar a corretora (Exchange): Havendo movimentação por meio de corretora centralizada, informe a hash da transação e a carteira de destino para averiguação de bloqueio de contas vinculadas.'
    );
  }

  // Security Leaks Actions
  if (input.sensitiveData.installedRemoteAccessApp) {
    securityInstructions.push(
      'Aplicativo de acesso remoto instalado: Desconecte imediatamente o aparelho da internet (modo avião e desativar Wi-Fi). Desinstale o aplicativo de suporte remoto (como AnyDesk, TeamViewer, RustDesk ou similar) e não realize operações bancárias nesse dispositivo antes de verificação técnica.'
    );
    priorityActions.unshift('Desconectar o aparelho da internet e remover o aplicativo de acesso remoto instalado.');
  }

  if (input.sensitiveData.sharedPassword) {
    securityInstructions.push(
      'Senhas compartilhadas: Altere imediatamente as senhas bancárias e de e-mail utilizando um computador ou celular seguro diferente daquele em que ocorreu o incidente.'
    );
  }

  if (input.sensitiveData.sharedTokenOrSms) {
    securityInstructions.push(
      'Código de autenticação ou token informado: Contate com urgência a central de segurança do banco para revogação imediata de sessões ativas e bloqueio temporário do aplicativo.'
    );
  }

  if (input.sensitiveData.exposedCardData) {
    securityInstructions.push(
      'Dados de cartão expostos: Bloqueie o cartão físico e exclua imediatamente os cartões virtuais gerados no aplicativo do banco.'
    );
  }

  if (input.sensitiveData.sentDocumentOrSelfie) {
    securityInstructions.push(
      'Documentos pessoais ou fotos faciais enviadas: Monitore com frequência o Registrato do Banco Central (registrato.bcb.gov.br) para identificar eventual abertura indevida de contas bancárias ou chaves Pix em seu CPF.'
    );
  }

  if (input.sensitiveData.compromisedEmail) {
    securityInstructions.push(
      'E-mail comprometido: Recupere o acesso à conta de correio eletrônico antes das demais contas e configure autenticação em duas etapas por aplicativo autenticador (evitando autenticação exclusivamente via SMS).'
    );
  }

  if (input.sensitiveData.compromisedSocialAccount) {
    securityInstructions.push(
      'Rede social ou WhatsApp invadido: Acesse o canal oficial de suporte da plataforma para solicitar a desativação da sessão e avisar contatos por meios alternativos para que não atendam a pedidos financeiros.'
    );
  }

  // General police report action
  if (input.disputeNature === 'fraude_golpe') {
    priorityActions.push(
      'Registrar Boletim de Ocorrência (B.O.): Acesse o portal da Delegacia Eletrônica da Polícia Civil do seu Estado para relatar a ocorrência e anexar o histórico dos fatos.'
    );
  } else if (input.disputeNature === 'desacordo_comercial') {
    priorityActions.push(
      'Registrar reclamação no Consumidor.gov.br e PROCON: Para desacordos comerciais sem indício de fraude deliberada, utilize a via de defesa do consumidor antes de acionar a via policial.'
    );
  }

  // Evidence Checklist
  evidenceChecklist.push('Comprovantes de pagamento completos contendo data, horário, identificador de transação (End-to-End ID) e dados do beneficiário.');
  evidenceChecklist.push('Capturas de tela das conversas mantendo o número de telefone completo, link de perfil ou remetente visíveis.');
  evidenceChecklist.push('Números de protocolo de atendimento junto aos bancos e provedores de serviço com anotação de data e horário.');
  if (input.contactChannel === 'email') {
    evidenceChecklist.push('Cabeçalho completo do e-mail (código-fonte da mensagem) para identificação dos servidores de envio.');
  }
  if (input.category === 'falso_leilao_loja') {
    evidenceChecklist.push('Endereço completo (URL) do site falso, anúncios vinculados e confirmação de pedido gerada pela página.');
  }

  // Ready Messages for clipboard
  const readyMessages = buildReadyMessages(input, evaluatedTransactions);

  // Category title mapping
  const categoryTitles: Record<ScamCategory, string> = {
    falso_advogado: 'Falso Advogado ou Falso Escritório de Advocacia',
    falso_parente: 'Falso Parente ou Mensagem de Novo Número no WhatsApp',
    falso_funcionario: 'Falsa Central Bancária ou Falso Atendente de Segurança',
    falso_leilao_loja: 'Site Falso de Compras ou Leilão Fraudulento',
    golpe_investimento: 'Fraude com Falsa Promessa de Investimento ou Tarefas',
    invasao_conta: 'Acesso Indevido ou Invasão de Conta / Rede Social',
    ameaca_extorsao: 'Extorsão, Chantagem ou Coação Digital',
    falso_emprego: 'Falsa Oferta de Trabalho ou Tarefas Remuneradas',
    outro: 'Situação de Fraude ou Violação Digital',
  };

  const legalContext = buildLegalContext(input);

  return {
    categoryTitle: categoryTitles[input.category] || 'Situação de Fraude Digital',
    disputeNature: input.disputeNature,
    urgencyLevel,
    totalLossCents,
    hasUnknownLoss,
    formattedTotalLoss: formatCentsToBrl(totalLossCents),
    paymentMethodsUsed,
    evaluatedTransactions,
    medSummary: {
      totalPixTransactions: pixList.length,
      openCount,
      expiredCount,
      unknownDateCount,
      ineligibleCount,
      globalExplanation,
    },
    priorityActions,
    evidenceChecklist,
    securityInstructions,
    immediateThreatAlert,
    readyMessages,
    legalContext,
  };
}

/**
 * Builds copy-paste ready messages for institutions.
 */
function buildReadyMessages(input: TriageInput, evaluatedTxs: EvaluatedTransaction[]): ReadyMessage[] {
  const messages: ReadyMessage[] = [];

  const pixTxs = evaluatedTxs.filter((t) => t.method === 'pix');
  if (pixTxs.length > 0 && input.disputeNature === 'fraude_golpe') {
    const txDetails = pixTxs
      .map(
        (t) =>
          `• Data: ${t.formattedDate} | Valor: ${t.formattedAmount}${
            t.recipientName ? ` | Favorecido: ${t.recipientName}` : ''
          }${t.recipientKeyOrAgency ? ` | Chave: ${t.recipientKeyOrAgency}` : ''}`
      )
      .join('\n');

    messages.push({
      id: 'msg_med_pix',
      title: 'Comunicação de Fraude com Pix para Abertura do MED',
      recipientType: 'banco',
      subject: 'Solicitação de Abertura de Notificação de Infração e MED por Suspeita de Fraude',
      content: `Prezada Instituição Financeira,

Venho por meio deste canal comunicar a ocorrência de fraude eletrônica envolvendo transferência(s) realizada(s) via Pix a partir de minha conta, conforme dados abaixo:

${txDetails}

Solicito a imediata abertura de Notificação de Infração no âmbito do Mecanismo Especial de Devolução (MED), em conformidade com as Resoluções BCB nº 103 e nº 110, bem como a emissão do número de protocolo do chamado e a comunicação urgente à instituição financeira destinatária dos recursos para fins de bloqueio cautelar de eventuais saldos remanescentes.

Declaro que os fatos relatados refletem a exata realidade do ocorrido e que estou procedendo com o registro formal de Boletim de Ocorrência perante a autoridade policial competente.

Aguardo o número de protocolo desta solicitação.`,
    });
  }

  const cardTxs = evaluatedTxs.filter((t) => t.method === 'cartao_credito' || t.method === 'cartao_debito');
  if (cardTxs.length > 0) {
    const txDetails = cardTxs
      .map((t) => `• Data: ${t.formattedDate} | Valor: ${t.formattedAmount}`)
      .join('\n');

    messages.push({
      id: 'msg_cartao_contestacao',
      title: 'Contestação de Compra no Cartão',
      recipientType: 'operadora_cartao',
      subject: 'Contestação de Transação por Fraude / Compra Não Reconhecida',
      content: `Prezada Operadora / Emissora de Cartão,

Comunico que identifiquei transação(ões) fraudulenta(s) em meu cartão, as quais solicito a imediata contestação e estorno (chargeback):

${txDetails}

Solicito o bloqueio cautelar do cartão para emissão de nova via segura e o fornecimento do número de protocolo deste chamado de contestação de fraude.`,
    });
  }

  const boletoTxs = evaluatedTxs.filter((t) => t.method === 'boleto');
  if (boletoTxs.length > 0) {
    messages.push({
      id: 'msg_boleto_fraude',
      title: 'Comunicação de Fraude em Boleto Bancário',
      recipientType: 'banco',
      subject: 'Notificação de Boleto Fraudulento / Solicitação de Bloqueio de Repasse',
      content: `Prezada Instituição Financeira,

Comunico que efetuei o pagamento de boleto bancário adulterado ou emitido por autores de fraude. Solicito o registro urgente desta ocorrência para que seja verificado se os valores ainda estão retidos na câmara de compensação interbancária (CIP) antes do repasse definitivo ao beneficiário fraudulento.

Solicito o número de protocolo deste atendimento.`,
    });
  }

  if (input.sensitiveData.compromisedSocialAccount || input.category === 'invasao_conta') {
    messages.push({
      id: 'msg_suporte_plataforma',
      title: 'Comunicação de Perda de Acesso / Conta Invadida',
      recipientType: 'plataforma',
      subject: 'Solicitação de Bloqueio e Recuperação de Conta Comprometida',
      content: `Prezada Equipe de Suporte,

Comunico que minha conta vinculada a este perfil foi indevidamente acessada por terceiros não autorizados. Os invasores estão utilizando a conta para tentar aplicar golpes em meus contatos.

Solicito o encerramento imediato de todas as sessões ativas e o envio das instruções de redefinição de segurança para meu canal alternativo verificado.`,
    });
  }

  return messages;
}

/**
 * Builds nuanced legal framework context without forbidden terms.
 */
function buildLegalContext(input: TriageInput): TriageResult['legalContext'] {
  if (input.disputeNature === 'desacordo_comercial') {
    return {
      framework: 'Direito do Consumidor e Direito Civil - Cumprimento Contratual.',
      crimeTypification: 'Hipótese de desacordo comercial ou inadimplemento civil (sem demonstração inicial de dolo penal antecedente).',
      jurisprudenceNote: 'Diferenças de prazos de entrega ou insatisfação com bens contratados perante fornecedores regulares são processadas perante os órgãos de proteção ao consumidor e Juizados Especiais Cíveis.',
      warningNote: 'A configuração de ilícito penal demanda a comprovação de engano orquestrado desde a origem para a obtenção de vantagem patrimonial ilícita.',
    };
  }

  if (input.disputeNature === 'erro_transferencia') {
    return {
      framework: 'Direito Civil - Vedação ao Enriquecimento sem Causa (Artigo 884 do Código Civil).',
      crimeTypification: 'Transferência efetuada por equívoco do pagador (inexistência de artifício fraudulento perpetrado por outrem).',
      jurisprudenceNote: 'A retenção indevida de valores recebidos por erro de terceiro pode ensejar dever de restituição civil e, na recusa injustificada de devolução após ciência formal, eventual análise sob a ótica do artigo 169 do Código Penal (apropriação de coisa havida por erro).',
      warningNote: 'Recomenda-se a notificação de boa-fé e o registro das tentativas amigáveis de solução antes de qualquer medida contenciosa.',
    };
  }

  let typification = 'Artigo 171, § 2º-A do Código Penal (Fraude Eletrônica).';
  let framework = 'Direito Penal - Crimes contra o Patrimônio mediante meio digital.';

  if (input.threatType === 'risco_fisico_imediato' || input.threatType === 'chantagem_financeira') {
    typification = 'Artigo 158 do Código Penal (Extorsão) ou Artigo 147 (Ameaça), conforme a conduta praticada.';
    framework = 'Direito Penal - Crimes contra a Pessoa e a Liberdade Individual.';
  } else if (input.threatType === 'chantagem_intima') {
    typification = 'Artigo 158 do Código Penal (Extorsão) e/ou Artigo 218-C (Divulgação de cena de sexo ou nudez sem consentimento).';
    framework = 'Direito Penal - Crimes contra a Dignidade Sexual e Patrimônio.';
  } else if (input.category === 'invasao_conta' && input.transactions.length === 0) {
    typification = 'Artigo 154-A do Código Penal (Invasão de Dispositivo Informático).';
    framework = 'Direito Penal - Violação de Dispositivos e Sigilo Telemático.';
  }

  const jurisprudenceNote =
    'De acordo com a orientação firmada pelo Superior Tribunal de Justiça (Súmula 479), a responsabilidade das instituições bancárias baseia-se no dever de segurança e no risco da atividade (fortuito interno), incumbindo avaliar em cada situação a presença de falha técnica, quebra do perfil usual de movimentação ou vulnerabilidade nos mecanismos de autenticação.';

  const warningNote =
    'A classificação criminal definitiva constitui atribuição privativa da autoridade policial durante a investigação e do Ministério Público na deflagração de eventual ação penal. O presente relatório visa unicamente a sistematizar elementos fáticos para a exposição clara perante os órgãos oficiais.';

  return {
    framework,
    crimeTypification: typification,
    jurisprudenceNote,
    warningNote,
  };
}
