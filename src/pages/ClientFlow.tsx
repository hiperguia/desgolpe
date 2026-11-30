import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router';
import {
  ShieldAlert,
  AlertTriangle,
  Clock,
  ArrowRight,
  ArrowLeft,
  Download,
  Plus,
  Trash2,
  CheckCircle2,
  HelpCircle,
  FileText,
  Lock,
  ExternalLink,
  Info,
  RotateCcw,
  Copy,
  Check,
  Phone,
  Edit2,
  X,
} from 'lucide-react';
import {
  ScamCategory,
  PaymentMethod,
  DisputeNature,
  ThreatType,
  SensitiveDataFlags,
  TransactionRecord,
  TriageInput,
  evaluateTriage,
  validateBrlAmount,
  formatCentsToBrl,
  getMethodLabel,
  ReadyMessage,
} from '../domain/triageRules';
import { EMERGENCIAS_IMEDIATAS } from '../config/officialChannels';

export default function ClientFlow() {
  const [searchParams] = useSearchParams();
  const initialCategoryParam = (searchParams.get('categoria') as ScamCategory) || 'outro';

  // Step state: 1 to 5 (Form), 6 (Result)
  const [step, setStep] = useState<number>(1);
  const stepHeadingRef = useRef<HTMLHeadingElement | null>(null);

  // Form State (100% In-Memory)
  const [category, setCategory] = useState<ScamCategory>(initialCategoryParam);
  const [disputeNature, setDisputeNature] = useState<DisputeNature>('fraude_golpe');
  const [contactChannel, setContactChannel] = useState<TriageInput['contactChannel']>('whatsapp');

  // Transactions initialized with empty date and empty amount (NOT defaulting to today)
  const [transactions, setTransactions] = useState<TransactionRecord[]>([
    {
      id: 'tx-1',
      method: 'pix',
      amountRaw: '',
      amountCents: null,
      isAmountUnknown: false,
      date: null,
      isDateUnknown: false,
      recipientName: '',
      recipientKeyOrAgency: '',
      recipientBank: '',
    },
  ]);

  // Sensitive data flags
  const [sensitiveData, setSensitiveData] = useState<SensitiveDataFlags>({
    sharedPassword: false,
    sharedTokenOrSms: false,
    exposedCardData: false,
    sentDocumentOrSelfie: false,
    compromisedEmail: false,
    compromisedSocialAccount: initialCategoryParam === 'invasao_conta',
    installedRemoteAccessApp: false,
  });

  // Threat type
  const [threatType, setThreatType] = useState<ThreatType>(
    initialCategoryParam === 'ameaca_extorsao' ? 'chantagem_financeira' : 'nenhuma'
  );

  const [incidentNarrative, setIncidentNarrative] = useState<string>('');
  const [userNameOptional, setUserNameOptional] = useState<string>('');

  // Checklist of actions completed in result view
  const [completedActions, setCompletedActions] = useState<Record<number, boolean>>({});
  const [isGeneratingPdf, setIsGeneratingPdf] = useState<boolean>(false);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [manualCopyMessage, setManualCopyMessage] = useState<ReadyMessage | null>(null);

  // Auto-adapt indicators when category changes
  useEffect(() => {
    if (category === 'invasao_conta') {
      setSensitiveData((prev) => ({ ...prev, compromisedSocialAccount: true }));
    } else if (category === 'ameaca_extorsao' && threatType === 'nenhuma') {
      setThreatType('chantagem_financeira');
    }
  }, [category]);

  // Warn user on unload to prevent accidental loss of in-memory data
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (incidentNarrative || transactions.some((t) => t.amountRaw || t.date)) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [incidentNarrative, transactions]);

  // Move focus to step heading on step change
  useEffect(() => {
    if (stepHeadingRef.current) {
      stepHeadingRef.current.focus();
    }
  }, [step]);

  // Build input for evaluation
  const triageInput: TriageInput = useMemo(() => {
    return {
      category,
      disputeNature,
      contactChannel,
      transactions: transactions.filter(
        (t) => t.method !== 'nenhum' || t.isAmountUnknown || t.amountRaw
      ),
      sensitiveData,
      threatType,
      incidentNarrative,
      userNameOptional,
    };
  }, [
    category,
    disputeNature,
    contactChannel,
    transactions,
    sensitiveData,
    threatType,
    incidentNarrative,
    userNameOptional,
  ]);

  const triageResult = useMemo(() => {
    return evaluateTriage(triageInput);
  }, [triageInput]);

  // Transaction helpers
  const handleAddTransaction = () => {
    setTransactions((prev) => [
      ...prev,
      {
        id: `tx-${Date.now()}`,
        method: 'pix',
        amountRaw: '',
        amountCents: null,
        isAmountUnknown: false,
        date: null,
        isDateUnknown: false,
      },
    ]);
  };

  const handleRemoveTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  const handleUpdateTransaction = (id: string, field: keyof TransactionRecord, value: any) => {
    setTransactions((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const updated = { ...t, [field]: value };
        if (field === 'amountRaw') {
          const valRes = validateBrlAmount(value);
          updated.amountCents = valRes.status === 'valid' ? valRes.cents : null;
          if (value.trim()) {
            updated.isAmountUnknown = false;
          }
        }
        return updated;
      })
    );
  };

  const handleSetToday = (id: string) => {
    const todayStr = new Date().toISOString().split('T')[0];
    setTransactions((prev) =>
      prev.map((t) => (t.id === id ? { ...t, date: todayStr, isDateUnknown: false } : t))
    );
  };

  const handleSetDateUnknown = (id: string) => {
    setTransactions((prev) =>
      prev.map((t) => (t.id === id ? { ...t, date: null, isDateUnknown: true } : t))
    );
  };

  const handleSetAmountUnknown = (id: string) => {
    setTransactions((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, amountRaw: '', amountCents: null, isAmountUnknown: true } : t
      )
    );
  };

  // PDF download handler with dynamic on-demand import of pdf-lib
  const handleDownloadPdf = async () => {
    try {
      setIsGeneratingPdf(true);
      const { generatePdfReportBytes } = await import('../utils/generatePdfReport');
      const completedActionIndexes = Object.keys(completedActions)
        .filter((k) => completedActions[Number(k)])
        .map(Number);

      const pdfBytes = await generatePdfReportBytes(triageInput, triageResult, {
        completedActionIndexes,
      });
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `relatorio-fatos-desgolpe-${new Date().toISOString().slice(0, 10)}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Erro ao gerar PDF local:', err);
      alert('Houve uma falha ao gerar o PDF. Verifique os dados e tente novamente.');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleCopyMessage = async (msg: ReadyMessage) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(msg.content);
        setCopiedMessageId(msg.id);
        setTimeout(() => setCopiedMessageId(null), 3000);
      } else {
        setManualCopyMessage(msg);
      }
    } catch (err) {
      setManualCopyMessage(msg);
    }
  };

  const handleReset = () => {
    if (
      confirm(
        'Deseja iniciar uma nova consulta? As respostas mantidas na memória desta sessão serão limpas.'
      )
    ) {
      setStep(1);
      setCategory('outro');
      setDisputeNature('fraude_golpe');
      setContactChannel('whatsapp');
      setTransactions([
        {
          id: 'tx-1',
          method: 'pix',
          amountRaw: '',
          amountCents: null,
          isAmountUnknown: false,
          date: null,
          isDateUnknown: false,
        },
      ]);
      setSensitiveData({
        sharedPassword: false,
        sharedTokenOrSms: false,
        exposedCardData: false,
        sentDocumentOrSelfie: false,
        compromisedEmail: false,
        compromisedSocialAccount: false,
        installedRemoteAccessApp: false,
      });
      setThreatType('nenhuma');
      setIncidentNarrative('');
      setUserNameOptional('');
      setCompletedActions({});
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      {/* Skip to Content for Accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:p-3 focus:bg-blue-600 focus:text-white focus:z-50"
      >
        Pular para o conteúdo principal
      </a>

      {/* Top Academic Banner */}
      <header className="bg-slate-900 text-slate-300 border-b border-slate-800">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2 text-white hover:opacity-90 transition">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white shadow-xs">
              DG
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight text-white">
                des<span className="text-blue-400">GOLPE</span>
              </span>
              <span className="block text-[11px] text-slate-400">
                Direito Penal • Universidade Candido Mendes
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-4 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-emerald-400">
              <Lock className="w-3.5 h-3.5" aria-hidden="true" /> Processado no dispositivo • Retenção zero
            </span>
            <Link to="/direitos" className="hover:text-white transition">Canais Oficiais</Link>
            <Link to="/sobre" className="hover:text-white transition">Sobre o Trabalho</Link>
          </div>
        </div>
      </header>

      {/* Immediate Threat Alert Banner (If Physical Risk is chosen at any point) */}
      {threatType === 'risco_fisico_imediato' && (
        <div
          role="alert"
          className="bg-red-600 text-white p-4 shadow-md sticky top-0 z-50 border-b border-red-700"
        >
          <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 text-yellow-300 shrink-0" aria-hidden="true" />
              <div>
                <strong className="block text-sm font-bold">Risco Físico Imediato Relatado</strong>
                <span className="text-xs text-red-100">
                  Se você ou familiares estão sob perigo iminente, busque socorro imediato pela Polícia Militar.
                </span>
              </div>
            </div>
            <a
              href="tel:190"
              className="inline-flex items-center gap-2 px-4 py-2 bg-white text-red-700 font-bold text-xs rounded-lg shadow-xs hover:bg-red-50 transition shrink-0"
            >
              <Phone className="w-4 h-4" aria-hidden="true" /> Ligar 190 (Polícia Militar)
            </a>
          </div>
        </div>
      )}

      {/* Main Container */}
      <main id="main-content" className="max-w-4xl mx-auto w-full px-4 py-8 flex-1">
        {/* Progress Bar (Steps 1 to 5) */}
        {step <= 5 && (
          <nav aria-label="Progresso da triagem" className="mb-8">
            <div className="flex items-center justify-between text-xs font-medium text-slate-600 mb-2">
              <span className="font-semibold text-slate-900">Etapa {step} de 5</span>
              <span>
                {step === 1 && 'Modalidade & Natureza'}
                {step === 2 && 'Canal de Abordagem'}
                {step === 3 && 'Valores & Transações'}
                {step === 4 && 'Segurança & Relato'}
                {step === 5 && 'Revisão dos Fatos'}
              </span>
            </div>
            <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300 ease-out"
                style={{ width: `${(step / 5) * 100}%` }}
              />
            </div>
          </nav>
        )}

        {/* STEP 1: Modalidade & Natureza da Situação */}
        {step === 1 && (
          <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-6 sm:p-8">
            <div className="mb-6">
              <h1
                ref={stepHeadingRef}
                tabIndex={-1}
                className="text-xl sm:text-2xl font-bold text-slate-900 mb-2 focus:outline-none"
              >
                1. Modalidade e Natureza da Situação
              </h1>
              <p className="text-sm text-slate-600">
                Selecione a situação que mais se aproxima do ocorrido para orientarmos as medidas adequadas.
              </p>
            </div>

            {/* Category selection */}
            <fieldset className="mb-8">
              <legend className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
                Tipo de Ocorrência
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { id: 'falso_advogado', label: 'Falso Advogado / Falso Tribunal', desc: 'Cobrança de falsas custas ou alvarás liberados' },
                  { id: 'falso_parente', label: 'Falso Parente / Novo Número', desc: 'Mensagem no WhatsApp fingindo ser familiar pedindo dinheiro' },
                  { id: 'falso_funcionario', label: 'Falsa Central Bancária / 0800', desc: 'Ligação alertando falsa compra ou pedindo transferências' },
                  { id: 'falso_leilao_loja', label: 'Site Falso / Leilão Falso', desc: 'Compra em plataforma falsa que não entregou o bem' },
                  { id: 'golpe_investimento', label: 'Investimento Falso / Tarefas', desc: 'Promessa de lucros rápidos, robôs de trading ou tarefas' },
                  { id: 'invasao_conta', label: 'Invasão de Conta / WhatsApp', desc: 'Sequestro de perfil em redes sociais ou chip clonado' },
                  { id: 'ameaca_extorsao', label: 'Ameaça / Extorsão Digital', desc: 'Chantagem com fotos íntimas ou exigência de dinheiro' },
                  { id: 'falso_emprego', label: 'Falsa Vaga de Emprego', desc: 'Exigência de taxas para exames admissionais ou cursos' },
                  { id: 'outro', label: 'Outra Modalidade', desc: 'Outras fraudes ou incidentes digitais' },
                ].map((item) => (
                  <label
                    key={item.id}
                    className={`flex flex-col p-4 rounded-lg border cursor-pointer transition ${
                      category === item.id
                        ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-500/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="scam_category"
                        value={item.id}
                        checked={category === item.id}
                        onChange={() => setCategory(item.id as ScamCategory)}
                        className="text-blue-600 focus:ring-blue-500"
                      />
                      <span className="font-semibold text-slate-900 text-sm">{item.label}</span>
                    </div>
                    <span className="text-xs text-slate-500 mt-1 pl-5">{item.desc}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            {/* Dispute Nature (Explicit decision for MED eligibility) */}
            <fieldset className="p-4 bg-slate-50 border border-slate-200 rounded-lg mb-8">
              <legend className="text-xs font-bold text-slate-900 px-1">
                Classificação da Relação
              </legend>
              <p className="text-xs text-slate-600 mb-3">
                O Banco Central restringe o Mecanismo Especial de Devolução (MED) a fundada suspeita de fraude ou falha do sistema. Como você classifica a situação?
              </p>
              <div className="space-y-2">
                {[
                  {
                    id: 'fraude_golpe',
                    label: 'Suspeita de Fraude / Golpe Orquestrado',
                    desc: 'Golpista se passou por terceiro, criou site clonado ou usou engenharia social com intuito ilícito evidente.',
                  },
                  {
                    id: 'desacordo_comercial',
                    label: 'Desacordo Comercial (Loja Real / Relação de Consumo)',
                    desc: 'Comprei de empresa real ou loja física/online regular, mas houve atraso na entrega, defeito ou insatisfação contratual.',
                  },
                  {
                    id: 'erro_transferencia',
                    label: 'Transferência por Engano (Erro do Pagador)',
                    desc: 'Errei a chave Pix, agência ou valor ao digitar sem envolvimento de golpista.',
                  },
                  {
                    id: 'duvida_razoavel',
                    label: 'Tenho dúvida se foi golpe ou falha de entrega',
                    desc: 'Não tenho certeza se a loja era falsa ou se houve apenas problema operacional.',
                  },
                ].map((item) => (
                  <label
                    key={item.id}
                    className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition ${
                      disputeNature === item.id
                        ? 'border-blue-600 bg-white shadow-xs'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="dispute_nature"
                      value={item.id}
                      checked={disputeNature === item.id}
                      onChange={() => setDisputeNature(item.id as DisputeNature)}
                      className="mt-1 text-blue-600 focus:ring-blue-500"
                    />
                    <div>
                      <span className="font-semibold text-slate-900 text-xs sm:text-sm block">
                        {item.label}
                      </span>
                      <span className="text-xs text-slate-500">{item.desc}</span>
                    </div>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-lg transition shadow-xs"
              >
                Avançar <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Canal de Abordagem */}
        {step === 2 && (
          <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-6 sm:p-8">
            <div className="mb-6">
              <h2
                ref={stepHeadingRef}
                tabIndex={-1}
                className="text-xl sm:text-2xl font-bold text-slate-900 mb-2 focus:outline-none"
              >
                2. Canal Inicial de Contato
              </h2>
              <p className="text-sm text-slate-600">
                Por onde ocorreu a abordagem? O meio de contato determina os dados técnicos (números, cabeçalhos ou links) que devem ser preservados.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
              {[
                { id: 'whatsapp', label: 'WhatsApp' },
                { id: 'ligacao', label: 'Ligação Telefônica' },
                { id: 'instagram', label: 'Instagram' },
                { id: 'telegram', label: 'Telegram' },
                { id: 'email', label: 'E-mail' },
                { id: 'sms', label: 'SMS' },
                { id: 'site', label: 'Site / Anúncio' },
                { id: 'outro', label: 'Outro Canal' },
              ].map((channel) => (
                <button
                  key={channel.id}
                  type="button"
                  onClick={() => setContactChannel(channel.id as any)}
                  className={`p-3.5 rounded-lg border text-center font-medium text-sm transition ${
                    contactChannel === channel.id
                      ? 'border-blue-600 bg-blue-50 text-blue-900 ring-2 ring-blue-500/20'
                      : 'border-slate-200 hover:border-slate-300 text-slate-700'
                  }`}
                >
                  {channel.label}
                </button>
              ))}
            </div>

            <div className="flex justify-between">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-2 px-5 py-2.5 border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium text-sm rounded-lg transition"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Voltar
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-lg transition shadow-xs"
              >
                Avançar <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Transações Financeiras (Valores e Datas Individuais) */}
        {step === 3 && (
          <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-6 sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2
                  ref={stepHeadingRef}
                  tabIndex={-1}
                  className="text-xl sm:text-2xl font-bold text-slate-900 mb-1 focus:outline-none"
                >
                  3. Valores e Transferências
                </h2>
                <p className="text-sm text-slate-600">
                  Cadastre cada transação financeira realizada. Cada transferência terá seu prazo calculado individualmente.
                </p>
              </div>
              <div className="bg-slate-100 px-3.5 py-1.5 rounded-lg border border-slate-200 text-right">
                <span className="block text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                  Prejuízo Total Estimado
                </span>
                <span className="text-base font-bold text-slate-900">
                  {triageResult.formattedTotalLoss}
                </span>
              </div>
            </div>

            <div className="space-y-5 mb-6">
              {transactions.map((tx, idx) => {
                const valResult = validateBrlAmount(tx.amountRaw);
                const hasValueError =
                  tx.amountRaw.trim() !== '' &&
                  !tx.isAmountUnknown &&
                  valResult.status === 'invalid';

                return (
                  <fieldset
                    key={tx.id}
                    className="p-4 rounded-lg border border-slate-200 bg-slate-50/70 relative"
                  >
                    <legend className="text-xs font-bold text-slate-700 uppercase tracking-wide px-1">
                      Transação #{idx + 1}
                    </legend>

                    <div className="flex justify-end mb-2">
                      {transactions.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveTransaction(tx.id)}
                          className="text-red-500 hover:text-red-700 text-xs flex items-center gap-1 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" /> Remover esta transação
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
                      {/* Payment Method */}
                      <div>
                        <label
                          htmlFor={`tx_method_${tx.id}`}
                          className="block text-xs font-semibold text-slate-700 mb-1"
                        >
                          Forma de Pagamento
                        </label>
                        <select
                          id={`tx_method_${tx.id}`}
                          value={tx.method}
                          onChange={(e) =>
                            handleUpdateTransaction(tx.id, 'method', e.target.value as PaymentMethod)
                          }
                          className="w-full text-sm rounded-lg border border-slate-300 p-2 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="pix">Pix</option>
                          <option value="cartao_credito">Cartão de Crédito</option>
                          <option value="cartao_debito">Cartão de Débito</option>
                          <option value="boleto">Boleto Bancário</option>
                          <option value="ted_doc">TED / Transferência</option>
                          <option value="cripto">Criptoativos / P2P</option>
                          <option value="nenhum">Nenhum valor pago</option>
                        </select>
                      </div>

                      {/* Amount */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label
                            htmlFor={`tx_amount_${tx.id}`}
                            className="text-xs font-semibold text-slate-700"
                          >
                            Valor Pago (R$)
                          </label>
                          <button
                            type="button"
                            onClick={() => handleSetAmountUnknown(tx.id)}
                            className="text-[11px] text-blue-600 hover:underline"
                          >
                            Não sei o valor
                          </button>
                        </div>
                        <input
                          id={`tx_amount_${tx.id}`}
                          type="text"
                          disabled={tx.method === 'nenhum' || tx.isAmountUnknown}
                          placeholder={tx.isAmountUnknown ? 'Valor desconhecido' : 'Ex: 1.000,00'}
                          value={tx.isAmountUnknown ? '' : tx.amountRaw}
                          onChange={(e) =>
                            handleUpdateTransaction(tx.id, 'amountRaw', e.target.value)
                          }
                          className={`w-full text-sm rounded-lg border p-2 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100 disabled:text-slate-500 ${
                            hasValueError ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-300'
                          }`}
                        />
                        {hasValueError && (
                          <p className="text-[11px] text-red-600 mt-1">{valResult.errorMessage}</p>
                        )}
                        {tx.isAmountUnknown && (
                          <p className="text-[11px] text-slate-500 mt-1 italic">
                            Valor marcado como desconhecido. A transação continuará no relatório.
                          </p>
                        )}
                      </div>

                      {/* Date */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label
                            htmlFor={`tx_date_${tx.id}`}
                            className="text-xs font-semibold text-slate-700"
                          >
                            Data da Transação
                          </label>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleSetToday(tx.id)}
                              className="text-[11px] text-blue-600 hover:underline"
                            >
                              Foi hoje
                            </button>
                            <span className="text-slate-300">|</span>
                            <button
                              type="button"
                              onClick={() => handleSetDateUnknown(tx.id)}
                              className="text-[11px] text-blue-600 hover:underline"
                            >
                              Não lembro
                            </button>
                          </div>
                        </div>
                        <input
                          id={`tx_date_${tx.id}`}
                          type="date"
                          disabled={tx.method === 'nenhum' || tx.isDateUnknown}
                          value={tx.date || ''}
                          onChange={(e) =>
                            handleUpdateTransaction(tx.id, 'date', e.target.value || null)
                          }
                          className="w-full text-sm rounded-lg border border-slate-300 p-2 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100 disabled:text-slate-500"
                        />
                        {tx.isDateUnknown && (
                          <p className="text-[11px] text-slate-500 mt-1 italic">
                            Data desconhecida. Consulte seu extrato bancário para verificar a contagem de 80 dias.
                          </p>
                        )}
                      </div>
                    </div>

                    {tx.method !== 'nenhum' && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-200">
                        <div>
                          <label
                            htmlFor={`tx_recip_name_${tx.id}`}
                            className="block text-xs text-slate-600 mb-1"
                          >
                            Nome do Favorecido (se souber)
                          </label>
                          <input
                            id={`tx_recip_name_${tx.id}`}
                            type="text"
                            placeholder="Ex: Nome da pessoa ou empresa"
                            value={tx.recipientName || ''}
                            onChange={(e) =>
                              handleUpdateTransaction(tx.id, 'recipientName', e.target.value)
                            }
                            className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white text-slate-800"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor={`tx_recip_key_${tx.id}`}
                            className="block text-xs text-slate-600 mb-1"
                          >
                            Chave Pix / Conta Destino
                          </label>
                          <input
                            id={`tx_recip_key_${tx.id}`}
                            type="text"
                            placeholder="Chave Pix ou Ag/Conta"
                            value={tx.recipientKeyOrAgency || ''}
                            onChange={(e) =>
                              handleUpdateTransaction(tx.id, 'recipientKeyOrAgency', e.target.value)
                            }
                            className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white text-slate-800"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor={`tx_recip_bank_${tx.id}`}
                            className="block text-xs text-slate-600 mb-1"
                          >
                            Instituição Destinatária
                          </label>
                          <input
                            id={`tx_recip_bank_${tx.id}`}
                            type="text"
                            placeholder="Ex: Banco X, Fintech Y"
                            value={tx.recipientBank || ''}
                            onChange={(e) =>
                              handleUpdateTransaction(tx.id, 'recipientBank', e.target.value)
                            }
                            className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white text-slate-800"
                          />
                        </div>
                      </div>
                    )}
                  </fieldset>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleAddTransaction}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-800 mb-8"
            >
              <Plus className="w-4 h-4" aria-hidden="true" /> Adicionar outra transação
            </button>

            <div className="flex justify-between">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-2 px-5 py-2.5 border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium text-sm rounded-lg transition"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Voltar
              </button>
              <button
                type="button"
                onClick={() => setStep(4)}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-lg transition shadow-xs"
              >
                Avançar <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: Segurança & Relato dos Fatos */}
        {step === 4 && (
          <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-6 sm:p-8">
            <div className="mb-6">
              <h2
                ref={stepHeadingRef}
                tabIndex={-1}
                className="text-xl sm:text-2xl font-bold text-slate-900 mb-1 focus:outline-none"
              >
                4. Segurança, Indicadores e Relato
              </h2>
              <p className="text-sm text-slate-600">
                Selecione as ocorrências de segurança para gerar instruções protetivas específicas. Nunca digite suas senhas reais aqui.
              </p>
            </div>

            {/* Sensitive Data Flags */}
            <fieldset className="space-y-3 mb-6 p-4 rounded-lg bg-slate-50 border border-slate-200">
              <legend className="text-xs font-bold text-slate-900 px-1">
                Dados e Contas Comprometidos
              </legend>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!sensitiveData.installedRemoteAccessApp}
                  onChange={(e) =>
                    setSensitiveData((prev) => ({
                      ...prev,
                      installedRemoteAccessApp: e.target.checked,
                    }))
                  }
                  className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-xs sm:text-sm text-slate-800">
                  Instalou aplicativo de suporte remoto solicitado pelo suposto atendente (AnyDesk, TeamViewer, RustDesk ou similar)?
                </span>
              </label>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!sensitiveData.sharedPassword}
                  onChange={(e) =>
                    setSensitiveData((prev) => ({ ...prev, sharedPassword: e.target.checked }))
                  }
                  className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-xs sm:text-sm text-slate-800">
                  Informou senhas bancárias ou senhas de acesso a contas?
                </span>
              </label>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!sensitiveData.sharedTokenOrSms}
                  onChange={(e) =>
                    setSensitiveData((prev) => ({ ...prev, sharedTokenOrSms: e.target.checked }))
                  }
                  className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-xs sm:text-sm text-slate-800">
                  Passou códigos de autenticação (SMS, 2FA, token do aplicativo bancário)?
                </span>
              </label>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!sensitiveData.exposedCardData}
                  onChange={(e) =>
                    setSensitiveData((prev) => ({ ...prev, exposedCardData: e.target.checked }))
                  }
                  className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-xs sm:text-sm text-slate-800">
                  Digitou número de cartão de crédito e código de segurança (CVV) em página suspeita?
                </span>
              </label>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!sensitiveData.sentDocumentOrSelfie}
                  onChange={(e) =>
                    setSensitiveData((prev) => ({
                      ...prev,
                      sentDocumentOrSelfie: e.target.checked,
                    }))
                  }
                  className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-xs sm:text-sm text-slate-800">
                  Enviou foto de RG/CNH ou realizou selfie de validação biométrica solicitada por golpista?
                </span>
              </label>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!sensitiveData.compromisedSocialAccount}
                  onChange={(e) =>
                    setSensitiveData((prev) => ({
                      ...prev,
                      compromisedSocialAccount: e.target.checked,
                    }))
                  }
                  className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-xs sm:text-sm text-slate-800">
                  Perdeu acesso à conta de rede social (WhatsApp, Instagram, Telegram)?
                </span>
              </label>
            </fieldset>

            {/* Threat Selection */}
            <fieldset className="p-4 rounded-lg bg-amber-50/60 border border-amber-200 mb-6">
              <legend className="text-xs font-bold text-amber-950 px-1">
                Ameaça ou Coação
              </legend>
              <div className="space-y-2 mt-1">
                {[
                  { id: 'nenhuma', label: 'Não houve ameaça direta' },
                  { id: 'chantagem_financeira', label: 'Chantagem financeira / Exigência de depósitos sob coação' },
                  { id: 'chantagem_intima', label: 'Chantagem com imagens ou conversas íntimas (Sextorsão)' },
                  { id: 'risco_fisico_imediato', label: 'Ameaça de violência física iminente' },
                  { id: 'envolve_menor', label: 'Situação envolvendo criança ou adolescente' },
                ].map((th) => (
                  <label key={th.id} className="flex items-center gap-2 cursor-pointer text-xs sm:text-sm">
                    <input
                      type="radio"
                      name="threat_type"
                      value={th.id}
                      checked={threatType === th.id}
                      onChange={() => setThreatType(th.id as ThreatType)}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-slate-800">{th.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            {/* Narrative */}
            <div className="mb-6">
              <label
                htmlFor="incident_narrative"
                className="block text-xs font-semibold text-slate-800 mb-1.5"
              >
                Relato dos Fatos em Ordem Cronológica:
              </label>
              <textarea
                id="incident_narrative"
                rows={5}
                value={incidentNarrative}
                onChange={(e) => setIncidentNarrative(e.target.value)}
                placeholder="Exemplo: No dia 05/03, recebi mensagem por WhatsApp se passando por meu filho... Em seguida fiz um Pix de R$ 1.000,00 para a chave tal..."
                className="w-full text-sm rounded-lg border border-slate-300 p-3 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Optional Name */}
            <div className="p-4 rounded-lg bg-blue-50/50 border border-blue-100 mb-8">
              <label
                htmlFor="user_name_optional"
                className="block text-xs font-bold text-slate-900 mb-1"
              >
                Nome Completo para o Cabeçalho do PDF (Opcional):
              </label>
              <input
                id="user_name_optional"
                type="text"
                value={userNameOptional}
                onChange={(e) => setUserNameOptional(e.target.value)}
                placeholder="Preenchimento opcional (ex: Maria da Silva)"
                className="w-full text-sm rounded-lg border border-slate-300 p-2.5 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-[11px] text-slate-500 mt-1.5 flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 text-blue-600 inline" aria-hidden="true" />
                Dado processado unicamente no navegador para o PDF. Não é enviado a servidores externos.
              </p>
            </div>

            <div className="flex justify-between">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="inline-flex items-center gap-2 px-5 py-2.5 border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium text-sm rounded-lg transition"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Voltar
              </button>
              <button
                type="button"
                onClick={() => setStep(5)}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-lg transition shadow-xs"
              >
                Revisar Informações <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 5: Revisão dos Fatos com Edição Direta */}
        {step === 5 && (
          <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-6 sm:p-8">
            <div className="mb-6">
              <h2
                ref={stepHeadingRef}
                tabIndex={-1}
                className="text-xl sm:text-2xl font-bold text-slate-900 mb-1 focus:outline-none"
              >
                5. Revisão dos Dados Informados
              </h2>
              <p className="text-sm text-slate-600">
                Confira os dados antes de gerar o roteiro definitivo e o relatório em PDF. Você pode voltar diretamente a qualquer seção para corrigir.
              </p>
            </div>

            <div className="space-y-4 mb-8">
              {/* Box 1: Modalidade & Natureza */}
              <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/60 flex items-start justify-between gap-4">
                <div>
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1">
                    Modalidade & Natureza
                  </span>
                  <div className="text-sm font-semibold text-slate-900">
                    {triageResult.categoryTitle}
                  </div>
                  <div className="text-xs text-slate-600 mt-1">
                    Natureza: {disputeNature === 'desacordo_comercial' ? 'Desacordo Comercial' : disputeNature === 'erro_transferencia' ? 'Erro do Pagador' : 'Suspeita de Fraude'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs text-blue-600 hover:underline flex items-center gap-1 font-semibold"
                >
                  <Edit2 className="w-3.5 h-3.5" aria-hidden="true" /> Editar
                </button>
              </div>

              {/* Box 2: Canal */}
              <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/60 flex items-start justify-between gap-4">
                <div>
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1">
                    Canal de Contato
                  </span>
                  <div className="text-sm font-semibold text-slate-900 uppercase">
                    {contactChannel}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="text-xs text-blue-600 hover:underline flex items-center gap-1 font-semibold"
                >
                  <Edit2 className="w-3.5 h-3.5" aria-hidden="true" /> Editar
                </button>
              </div>

              {/* Box 3: Transações */}
              <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/60 flex items-start justify-between gap-4">
                <div className="w-full">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wide block">
                      Transações ({transactions.length})
                    </span>
                    <span className="text-xs font-bold text-slate-900">
                      Total: {triageResult.formattedTotalLoss}
                    </span>
                  </div>
                  <div className="space-y-1.5 text-xs text-slate-700">
                    {triageResult.evaluatedTransactions.map((t, i) => (
                      <div key={t.id} className="p-2 bg-white rounded border border-slate-200">
                        <strong>#{i + 1} {t.methodLabel}</strong>: {t.formattedAmount} em {t.formattedDate}
                        {t.recipientName ? ` • Para: ${t.recipientName}` : ''}
                      </div>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="text-xs text-blue-600 hover:underline flex items-center gap-1 font-semibold shrink-0"
                >
                  <Edit2 className="w-3.5 h-3.5" aria-hidden="true" /> Editar
                </button>
              </div>

              {/* Box 4: Segurança & Relato */}
              <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/60 flex items-start justify-between gap-4">
                <div className="w-full">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1">
                    Relato e Indicadores
                  </span>
                  <p className="text-xs text-slate-700 line-clamp-3 italic mb-2">
                    &quot;{incidentNarrative || 'Nenhum detalhe adicional relatado.'}&quot;
                  </p>
                  <div className="text-[11px] text-slate-500">
                    Identificação para o PDF: {userNameOptional.trim() || 'Consulta Anônima'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="text-xs text-blue-600 hover:underline flex items-center gap-1 font-semibold shrink-0"
                >
                  <Edit2 className="w-3.5 h-3.5" aria-hidden="true" /> Editar
                </button>
              </div>
            </div>

            <div className="flex justify-between">
              <button
                type="button"
                onClick={() => setStep(4)}
                className="inline-flex items-center gap-2 px-5 py-2.5 border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium text-sm rounded-lg transition"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Voltar
              </button>
              <button
                type="button"
                onClick={() => setStep(6)}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-lg transition shadow-xs"
              >
                Gerar Roteiro de Orientações <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 6: Resultado Final, Ações e Download */}
        {step === 6 && (
          <div className="space-y-6">
            {/* Header Result Card */}
            <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-100">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-2 bg-blue-100 text-blue-800">
                    {triageResult.urgencyLevel === 'alta'
                      ? 'Atenção Imediata Recomendada'
                      : 'Orientações Informativas'}
                  </div>
                  <h1
                    ref={stepHeadingRef}
                    tabIndex={-1}
                    className="text-2xl sm:text-3xl font-bold text-slate-900 focus:outline-none"
                  >
                    {triageResult.categoryTitle}
                  </h1>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    disabled={isGeneratingPdf}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold text-sm rounded-lg transition shadow-xs"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    {isGeneratingPdf ? 'Gerando PDF no dispositivo...' : 'Baixar Relatório em PDF'}
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-200 hover:bg-slate-100 text-slate-600 text-xs rounded-lg transition"
                    title="Limpar memória e iniciar nova consulta"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" /> Nova Consulta
                  </button>
                </div>
              </div>

              {/* MED Pix Timeline Callouts per Transaction */}
              {triageResult.medSummary.totalPixTransactions > 0 && (
                <div className="mt-6 p-4 rounded-lg bg-blue-50/70 border border-blue-200">
                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="w-full">
                      <strong className="block text-sm font-bold text-blue-950 mb-1">
                        Análise de Prazos do MED (Pix) por Transação
                      </strong>
                      <p className="text-xs text-blue-900 mb-3">
                        {triageResult.medSummary.globalExplanation}
                      </p>

                      <div className="space-y-2">
                        {triageResult.evaluatedTransactions
                          .filter((t) => t.method === 'pix')
                          .map((t, idx) => (
                            <div
                              key={t.id}
                              className={`p-3 rounded border text-xs ${
                                t.medStatus === 'eligible_open'
                                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                                  : t.medStatus === 'eligible_expired'
                                  ? 'bg-amber-50 border-amber-300 text-amber-950'
                                  : 'bg-white border-slate-200 text-slate-800'
                              }`}
                            >
                              <div className="font-bold flex items-center justify-between mb-1">
                                <span>
                                  Pix #{idx + 1}: {t.formattedAmount} ({t.formattedDate})
                                </span>
                                <span>
                                  {t.medStatus === 'eligible_open' &&
                                    `${t.daysRemaining} dia(s) restante(s)`}
                                  {t.medStatus === 'eligible_expired' && 'Prazo de 80 dias expirado'}
                                </span>
                              </div>
                              <p className="leading-relaxed">{t.explanation}</p>
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Priority Action Checklist */}
              <div className="mt-8">
                <h2 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-blue-600" aria-hidden="true" />
                  O Que Fazer Agora (Marque as providências já tomadas)
                </h2>
                <div className="space-y-3">
                  {triageResult.priorityActions.map((action, i) => (
                    <label
                      key={i}
                      className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer transition ${
                        completedActions[i]
                          ? 'bg-slate-50 border-slate-200 text-slate-500 line-through'
                          : 'bg-white border-slate-200 hover:border-slate-300 text-slate-800'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={!!completedActions[i]}
                        onChange={(e) =>
                          setCompletedActions((prev) => ({ ...prev, [i]: e.target.checked }))
                        }
                        className="mt-1 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-xs sm:text-sm leading-relaxed">{action}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Security Instructions if sensitive leaks occurred */}
              {triageResult.securityInstructions.length > 0 && (
                <div className="mt-8">
                  <h2 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
                    <ShieldAlert className="w-5 h-5 text-indigo-600" aria-hidden="true" />
                    Medidas Urgentes de Segurança e Proteção de Contas
                  </h2>
                  <div className="space-y-2 bg-indigo-50/60 border border-indigo-200 p-4 rounded-lg">
                    {triageResult.securityInstructions.map((sec, i) => (
                      <p key={i} className="text-xs sm:text-sm text-indigo-950 leading-relaxed">
                        • {sec}
                      </p>
                    ))}
                  </div>
                </div>
              )}

              {/* Evidence Checklist */}
              <div className="mt-8">
                <h2 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-slate-700" aria-hidden="true" />
                  O Que Guardar (Provas para o Boletim de Ocorrência)
                </h2>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-700 bg-slate-50 p-4 rounded-lg border border-slate-200">
                  {triageResult.evidenceChecklist.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Ready Copy-Paste Messages for Bank Support */}
              {triageResult.readyMessages.length > 0 && (
                <div className="mt-8">
                  <h2 className="text-base font-bold text-slate-900 mb-2 flex items-center gap-2">
                    <Copy className="w-5 h-5 text-blue-600" aria-hidden="true" />
                    Modelos de Mensagens para Copiar e Enviar
                  </h2>
                  <p className="text-xs text-slate-600 mb-4">
                    Textos estruturados para enviar ao suporte do seu banco ou operadora pelo chat do aplicativo ou e-mail.
                  </p>

                  <div className="space-y-4">
                    {triageResult.readyMessages.map((msg) => (
                      <div
                        key={msg.id}
                        className="p-4 rounded-lg border border-slate-200 bg-slate-50"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                          <strong className="text-xs sm:text-sm text-slate-900">{msg.title}</strong>
                          <button
                            type="button"
                            onClick={() => handleCopyMessage(msg)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-semibold transition"
                          >
                            {copiedMessageId === msg.id ? (
                              <>
                                <Check className="w-3.5 h-3.5" aria-hidden="true" /> Copiado!
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" aria-hidden="true" /> Copiar Mensagem
                              </>
                            )}
                          </button>
                        </div>
                        <div className="text-[11px] text-slate-500 font-semibold mb-2">
                          Assunto sugerido: {msg.subject}
                        </div>
                        <pre className="text-xs font-sans text-slate-700 bg-white p-3 rounded border border-slate-200 whitespace-pre-wrap leading-relaxed">
                          {msg.content}
                        </pre>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Legal Reference Note (Academic) */}
              <div className="mt-8 p-4 rounded-lg bg-slate-100 border border-slate-200 text-xs text-slate-700">
                <div className="font-bold text-slate-900 mb-1 flex items-center gap-1.5">
                  <Info className="w-4 h-4 text-blue-600" aria-hidden="true" /> Referencial
                  Teórico de Direito Penal
                </div>
                <p className="mb-1.5">
                  <strong>Tipificação em tese:</strong> {triageResult.legalContext.crimeTypification}
                </p>
                <p className="mb-1.5">
                  <strong>Fundamento:</strong> {triageResult.legalContext.jurisprudenceNote}
                </p>
                <p className="text-[11px] text-slate-500 italic">
                  {triageResult.legalContext.warningNote}
                </p>
              </div>

              {/* Edit Review Return Button */}
              <div className="mt-6 pt-4 border-t border-slate-100 flex justify-between">
                <button
                  type="button"
                  onClick={() => setStep(5)}
                  className="inline-flex items-center gap-1.5 text-xs text-blue-600 hover:underline font-semibold"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Voltar para a revisão dos dados
                </button>
              </div>
            </div>

            {/* Manual Copy Modal Fallback */}
            {manualCopyMessage && (
              <div
                role="dialog"
                aria-modal="true"
                aria-label="Cópia manual de mensagem"
                className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50"
              >
                <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="font-bold text-base text-slate-900">
                      {manualCopyMessage.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setManualCopyMessage(null)}
                      className="text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-5 h-5" aria-hidden="true" />
                    </button>
                  </div>
                  <p className="text-xs text-slate-600">
                    Selecione o texto abaixo e use Ctrl+C (ou toque e segure) para copiar:
                  </p>
                  <textarea
                    readOnly
                    rows={8}
                    value={manualCopyMessage.content}
                    className="w-full text-xs font-mono p-3 bg-slate-50 rounded border border-slate-300 select-all"
                  />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setManualCopyMessage(null)}
                      className="px-4 py-2 bg-blue-600 text-white rounded text-xs font-bold"
                    >
                      Fechar
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 text-xs py-8 border-t border-slate-800 mt-12">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <span className="font-bold text-slate-200">Desgolpe</span> — Trabalho acadêmico em Direito Penal
            <p className="text-[11px] text-slate-500 mt-1">Faculdade de Direito da Universidade Candido Mendes</p>
          </div>
          <div className="flex gap-4">
            <Link to="/sobre" className="hover:text-slate-200 transition">Sobre o Trabalho</Link>
            <Link to="/educacao-penal" className="hover:text-slate-200 transition">Educação Penal</Link>
            <Link to="/direitos" className="hover:text-slate-200 transition">Canais Oficiais</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
