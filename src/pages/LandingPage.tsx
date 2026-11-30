import { useState } from 'react';
import { useNavigate, Link } from 'react-router';
import {
  ShieldAlert,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  FileText,
  Lock,
  MessageSquare,
  DollarSign,
  PhoneCall,
  ShoppingCart,
  TrendingUp,
  KeyRound,
  ExternalLink,
  ChevronDown,
  Info,
  Scale,
  AlertTriangle,
  GraduationCap,
  BookOpen,
} from 'lucide-react';
import { ACADEMIC_INFO } from '../config/academic';

export default function LandingPage() {
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const toggleFaq = (idx: number) => {
    setOpenFaq(openFaq === idx ? null : idx);
  };

  const handleStart = (category?: string) => {
    if (category) {
      navigate(`/iniciar?categoria=${category}`);
    } else {
      navigate('/iniciar');
    }
  };

  const quickEntries = [
    {
      category: 'falso_parente',
      icon: MessageSquare,
      title: 'Enviei dinheiro por Pix',
      desc: 'Golpista pediu dinheiro no WhatsApp fingindo ser filho ou parente com número novo.',
      badge: 'Verificar MED',
      badgeColor: 'bg-emerald-100 text-emerald-800',
    },
    {
      category: 'invasao_conta',
      icon: KeyRound,
      title: 'Perdi acesso à conta ou WhatsApp',
      desc: 'Conta invadida, sequestrada ou clonada para pedir dinheiro a contatos.',
      badge: 'Revogação de Sessão',
      badgeColor: 'bg-purple-100 text-purple-800',
    },
    {
      category: 'falso_funcionario',
      icon: PhoneCall,
      title: 'Compartilhei dados ou senhas',
      desc: 'Ligação de suposta central ou página falsa solicitando senhas ou biometria.',
      badge: 'Bloqueio de Credenciais',
      badgeColor: 'bg-blue-100 text-blue-800',
    },
    {
      category: 'ameaca_extorsao',
      icon: AlertTriangle,
      title: 'Recebi ameaça ou chantagem',
      desc: 'Chantagem com fotos íntimas ou ameaças exigindo transferências imediatas.',
      badge: 'Cessar Pagamentos',
      badgeColor: 'bg-red-100 text-red-800',
    },
    {
      category: 'falso_advogado',
      icon: Scale,
      title: 'Falso Advogado / Alvará Falso',
      desc: 'Cobrança de falsas custas ou taxas para liberação de alvarás e precatórios.',
      badge: 'Alerta OAB',
      badgeColor: 'bg-indigo-100 text-indigo-800',
    },
    {
      category: 'falso_leilao_loja',
      icon: ShoppingCart,
      title: 'Paguei boleto ou cartão em site falso',
      desc: 'Compra online em plataforma clonada ou leilão fraudulento sem entrega.',
      badge: 'Contestação Bancária',
      badgeColor: 'bg-amber-100 text-amber-800',
    },
  ];

  const scamCatalog = [
    {
      title: 'Golpe do Falso Advogado',
      summary: 'Criminosos consultam dados de processos públicos, clonam foto e nome do advogado no WhatsApp e exigem supostas custas para liberar precatórios ou indenizações.',
      alerta: 'Nenhum tribunal exige pagamento de custas via Pix para chave de pessoa física ou chave aleatória para liberar valores já homologados.',
      passo: 'Ligue para o telefone fixo divulgado no cadastro oficial da OAB (CNA) do seu advogado antes de realizar qualquer depósito.',
    },
    {
      title: 'Falsa Central Bancária (0800 / SMS)',
      summary: 'Vítima recebe ligação ou SMS afirmando que houve tentativa de compra suspeita de alto valor. O suposto atendente orienta fazer um Pix reverso para "proteger o saldo".',
      alerta: 'Instituições financeiras nunca solicitam que o correntista transfira dinheiro para anular transações fraudulentas ou para "contas seguras".',
      passo: 'Desligue imediatamente a chamada e acesse o aplicativo do banco em outro aparelho ou digite o número do SAC que consta no verso do seu cartão.',
    },
    {
      title: 'Golpe do Falso Parente (Número Novo no WhatsApp)',
      summary: 'Abordagem dizendo: "Pai/Mãe, este é meu número novo, o outro caiu na água. Preciso pagar uma conta urgente hoje".',
      alerta: 'Nunca realize transferências financeiras para contatos que mudaram de número sem antes fazer uma chamada de vídeo ou ligar para o telefone anterior.',
      passo: 'Confirme a identidade por outro meio seguro e notifique os demais familiares.',
    },
    {
      title: 'Golpe do Falso Investimento / Tarefas Remuneradas',
      summary: 'Ofertas em redes sociais ou Telegram prometendo rentabilidade diária garantida ou pequenos pagamentos por curtidas que depois exigem depósitos crescentes.',
      alerta: 'Promessas de rendimentos garantidos acima do mercado financeiro e sem registro na CVM são fortes indícios de fraude piramidal.',
      passo: 'Não transfira valores adicionais com a promessa de "desbloquear o saldo já investido".',
    },
  ];

  const faqs = [
    {
      q: 'O que é o MED (Mecanismo Especial de Devolução) do Banco Central?',
      a: 'O MED é uma ferramenta regulamentada pelo Banco Central exclusivamente para transferências via Pix. Ele permite que o banco da vítima envie uma notificação de infração para o banco recebedor a fim de bloquear cautelarmente eventuais valores remanescentes decorrentes de fraude. O prazo regulamentar para registrar a solicitação é de até 80 dias contados da transação.',
    },
    {
      q: 'O banco é obrigado a me ressarcir pelo golpe?',
      a: 'A responsabilidade civil das instituições financeiras segue a Súmula 479 do STJ, baseada no risco da atividade bancária (fortuito interno). Contudo, cada situação concreta depende de apuração técnica sobre a existência de falha no dever de segurança da instituição (por exemplo: movimentações atípicas sem validação do sistema antifraude) em cotejo com a conduta do consumidor.',
    },
    {
      q: 'Meus dados ficam salvos nesta plataforma?',
      a: 'Não. O Desgolpe adota arquitetura de retenção zero. A triagem é executada na memória do navegador do seu dispositivo e o relatório é gerado em PDF localmente. Nenhuma informação pessoal ou relato é gravado em servidores ou bancos de dados.',
    },
    {
      q: 'O relatório em PDF substitui o Boletim de Ocorrência?',
      a: 'Não. O relatório gerado pela plataforma organiza os fatos em ordem cronológica, lista as provas recomendadas e resume os valores para facilitar a sua declaração perante a Polícia Civil. O Boletim de Ocorrência oficial deve ser registrado na Delegacia Eletrônica ou na delegacia física da sua região.',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-blue-100 selection:text-blue-900">
      
      {/* Top Academic Bar */}
      <div className="bg-slate-900 text-slate-300 text-xs py-2 px-4 border-b border-slate-800">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-blue-400" aria-hidden="true" />
            <span className="font-semibold text-white">{ACADEMIC_INFO.institution}</span>
            <span className="hidden sm:inline text-slate-500">•</span>
            <span className="hidden sm:inline text-slate-300">Trabalho Acadêmico de Direito Penal</span>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
              <Lock className="w-3.5 h-3.5" aria-hidden="true" /> 100% Gratuito & Sem Cadastro
            </span>
            <Link to="/sobre" className="hover:text-white transition">Sobre o Trabalho</Link>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
        <div className="max-w-6xl mx-auto px-4 h-18 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-xs font-bold text-lg">
              DG
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-2xl tracking-tight text-slate-900">
                  des<span className="text-blue-600">GOLPE</span>
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 px-2 py-0.5 rounded border border-blue-200">
                  Apoio Educativo
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-normal">
                Orientação acadêmica gratuita contra fraudes e crimes cibernéticos
              </p>
            </div>
          </Link>

          <nav aria-label="Navegação principal" className="flex items-center gap-2 sm:gap-4">
            <Link
              to="/direitos"
              className="hidden md:inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-blue-600 px-3 py-2 rounded-lg transition"
            >
              <Scale className="w-4 h-4 text-blue-600" aria-hidden="true" /> Delegacias & Canais
            </Link>
            <Link
              to="/educacao-penal"
              className="hidden md:inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-blue-600 px-3 py-2 rounded-lg transition"
            >
              <BookOpen className="w-4 h-4 text-indigo-600" aria-hidden="true" /> Educação Penal
            </Link>
            <button
              onClick={() => handleStart()}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 sm:px-5 py-2.5 rounded-lg font-semibold text-xs sm:text-sm transition-all shadow-xs"
            >
              Iniciar Triagem <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-b from-blue-50/60 to-white pt-12 pb-14 border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-100/80 text-blue-800 text-xs font-semibold mb-6 border border-blue-200">
            <ShieldCheck className="w-4 h-4 text-blue-600" aria-hidden="true" />
            Guia Rápido de Emergência e Preservação de Direitos
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight mb-5">
            Caiu em um golpe na internet? <br className="hidden sm:inline" />
            <span className="text-blue-600">Saiba exatamente o que fazer agora.</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed mb-8">
            Orientações práticas para acionar o bloqueio cautelar no banco (MED do Pix), contestar transações com cartão ou boleto, organizar os fatos e registrar a ocorrência oficial na Polícia Civil.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-10">
            <button
              onClick={() => handleStart()}
              className="w-full sm:w-auto flex items-center justify-center gap-2.5 bg-blue-600 hover:bg-blue-700 text-white px-7 py-3.5 rounded-xl font-bold text-sm sm:text-base shadow-xs transition-all"
            >
              Iniciar Triagem Gratuita <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>
            <Link
              to="/direitos"
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 px-6 py-3.5 rounded-xl font-semibold text-sm sm:text-base transition-all"
            >
              <Scale className="w-4 h-4 text-blue-600" aria-hidden="true" /> Guia de Canais Oficiais
            </Link>
          </div>

          {/* Privacy Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl mx-auto text-left">
            <div className="p-3 bg-white rounded-lg border border-slate-200 shadow-xs flex items-center gap-3">
              <Lock className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
              <div className="text-xs">
                <span className="font-bold text-slate-900 block">Sem Cadastro ou Login</span>
                <span className="text-slate-500">Executado no seu dispositivo</span>
              </div>
            </div>
            <div className="p-3 bg-white rounded-lg border border-slate-200 shadow-xs flex items-center gap-3">
              <FileText className="w-5 h-5 text-blue-600 shrink-0" aria-hidden="true" />
              <div className="text-xs">
                <span className="font-bold text-slate-900 block">Relatório PDF Gratuito</span>
                <span className="text-slate-500">Histórico para o B.O. oficial</span>
              </div>
            </div>
            <div className="p-3 bg-white rounded-lg border border-slate-200 shadow-xs flex items-center gap-3">
              <GraduationCap className="w-5 h-5 text-indigo-600 shrink-0" aria-hidden="true" />
              <div className="text-xs">
                <span className="font-bold text-slate-900 block">Trabalho Acadêmico</span>
                <span className="text-slate-500">Sem fins lucrativos</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Entry Points */}
      <section className="py-12 bg-white border-b border-slate-200" aria-labelledby="quick-entries-title">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center max-w-xl mx-auto mb-10">
            <h2 id="quick-entries-title" className="text-2xl font-bold text-slate-900 mb-2">
              Qual foi a situação ocorrida?
            </h2>
            <p className="text-sm text-slate-600">
              Clique na opção correspondente para receber o roteiro imediato para o seu caso.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {quickEntries.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  onClick={() => handleStart(item.category)}
                  className="p-5 rounded-xl border border-slate-200 hover:border-blue-400 hover:shadow-xs transition-all cursor-pointer bg-slate-50/50 flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center text-blue-700 group-hover:bg-blue-600 group-hover:text-white transition">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${item.badgeColor}`}>
                        {item.badge}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900 text-sm mb-1.5 group-hover:text-blue-600 transition">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed mb-4">
                      {item.desc}
                    </p>
                  </div>
                  <div className="text-xs font-semibold text-blue-600 flex items-center gap-1 group-hover:gap-2 transition-all">
                    Ver providências para este caso <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Educational Scam Catalog */}
      <section className="py-14 bg-slate-100/70 border-b border-slate-200" aria-labelledby="catalog-title">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider block mb-1">
              Prevenção e Análise Jurídica
            </span>
            <h2 id="catalog-title" className="text-2xl font-bold text-slate-900">
              Catálogo dos Golpes Mais Recorrentes
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Conheça o modus operandi dos criminosos e os sinais que diferenciam fraude de mero desacordo comercial.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {scamCatalog.map((item, idx) => (
              <div key={idx} className="p-6 bg-white rounded-xl border border-slate-200 shadow-xs">
                <h3 className="text-base font-bold text-slate-900 mb-2 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-blue-600" aria-hidden="true" />
                  {item.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed mb-3">
                  {item.summary}
                </p>
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 mb-3">
                  <strong>Sinal de alerta:</strong> {item.alerta}
                </div>
                <div className="text-xs text-slate-700">
                  <strong>O que fazer:</strong> {item.passo}
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-8">
            <Link
              to="/educacao-penal"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-800"
            >
              Acessar módulo completo de Educação Penal e Cibersegurança <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ Section with Accessible ARIA Controls */}
      <section className="py-14 bg-white border-b border-slate-200" aria-labelledby="faq-title">
        <div className="max-w-3xl mx-auto px-4">
          <div className="text-center mb-10">
            <h2 id="faq-title" className="text-2xl font-bold text-slate-900 mb-2">
              Perguntas Frequentes e Esclarecimentos
            </h2>
            <p className="text-sm text-slate-600">
              Tire dúvidas sobre prazos bancários, boletim de ocorrência e proteção dos seus dados.
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              const contentId = `faq-answer-${idx}`;
              const btnId = `faq-btn-${idx}`;

              return (
                <div
                  key={idx}
                  className="border border-slate-200 rounded-lg overflow-hidden transition"
                >
                  <button
                    id={btnId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={contentId}
                    onClick={() => toggleFaq(idx)}
                    className="w-full text-left p-4 bg-slate-50 hover:bg-slate-100 flex items-center justify-between text-sm font-semibold text-slate-900 gap-3 transition"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-blue-600' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div
                      id={contentId}
                      role="region"
                      aria-labelledby={btnId}
                      className="p-4 bg-white text-xs sm:text-sm text-slate-700 leading-relaxed border-t border-slate-200"
                    >
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Institutional Academic Disclaimer */}
      <section className="py-10 bg-slate-100 border-b border-slate-200 text-xs text-slate-600">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <p className="font-semibold text-slate-800 mb-2">
            Nota Institucional sobre Atuação e Limites Legais
          </p>
          <p className="leading-relaxed text-[11px] max-w-3xl mx-auto">
            {ACADEMIC_INFO.disclaimers.general} {ACADEMIC_INFO.disclaimers.notLawyer}
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 text-xs py-10">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2 text-white font-bold text-base mb-1">
              <span className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center text-xs">DG</span>
              des<span className="text-blue-400">GOLPE</span>
            </div>
            <p className="text-[11px] text-slate-500">
              {ACADEMIC_INFO.institution} • Faculdade de Direito
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-6 text-xs">
            <Link to="/iniciar" className="hover:text-white transition">Roteiro de Triagem</Link>
            <Link to="/direitos" className="hover:text-white transition">Delegacias & Órgãos</Link>
            <Link to="/educacao-penal" className="hover:text-white transition">Educação Penal</Link>
            <Link to="/sobre" className="hover:text-white transition">Sobre o Trabalho</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
