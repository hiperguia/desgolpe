import { Link } from 'react-router';
import {
  GraduationCap,
  Scale,
  ShieldCheck,
  BookOpen,
  ArrowRight,
  AlertTriangle,
  FileCheck,
  Building2,
  Lock,
} from 'lucide-react';

export default function EducacaoPenal() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      {/* Top Academic Header */}
      <div className="bg-slate-900 text-slate-300 text-xs py-2 px-4 border-b border-slate-800">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-blue-400" aria-hidden="true" />
            <span className="font-semibold text-white">Universidade Candido Mendes</span>
            <span className="text-slate-500">•</span>
            <span>Trabalho Acadêmico de Direito Penal</span>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <Link to="/" className="text-blue-300 hover:text-white transition">Início</Link>
            <Link to="/iniciar" className="text-blue-300 hover:text-white transition">Roteiro de Triagem</Link>
            <Link to="/direitos" className="text-blue-300 hover:text-white transition">Canais Oficiais</Link>
          </div>
        </div>
      </div>

      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 h-18 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-base">
              DG
            </div>
            <div>
              <span className="font-extrabold text-xl tracking-tight text-slate-900">
                des<span className="text-blue-600">GOLPE</span>
              </span>
              <span className="text-[10px] text-slate-500 block">Caderno de Educação Penal e Cibersegurança</span>
            </div>
          </Link>
          <Link
            to="/iniciar"
            className="text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
          >
            Iniciar Triagem
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-10">
        <div className="mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 mb-3">
            <BookOpen className="w-3.5 h-3.5 text-indigo-600" /> Fundamentos Jurídicos Acessíveis
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-3">
            Guia de Educação Penal: Entendendo os Crimes Digitais
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Conceitos jurídicos essenciais sobre fraudes patrimoniais, enquadramento penal, responsabilidade civil das instituições e preservação probatória.
          </p>
        </div>

        <div className="space-y-6 text-sm text-slate-700 leading-relaxed mb-10">
          {/* Card 1 */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
            <h2 className="text-base font-bold text-slate-900 mb-2 flex items-center gap-2">
              <Scale className="w-4 h-4 text-blue-600" />
              1. Fraude Penal versus Desacordo Comercial
            </h2>
            <p className="mb-3">
              Nem toda frustração decorrente de uma compra ou contratação configura crime de estelionato. No Direito, é fundamental distinguir a esfera civil da esfera penal:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                <span className="font-bold text-slate-900 text-xs block mb-1">Desacordo Comercial (Cível / Consumidor)</span>
                <p className="text-xs text-slate-600">
                  A empresa existe regularmente, mas houve atraso na entrega, defeito no produto ou divergência de especificações. A solução deve ser buscada perante os órgãos de proteção ao consumidor (PROCON) ou Juizados Especiais Cíveis.
                </p>
              </div>
              <div className="p-4 bg-amber-50/60 rounded-lg border border-amber-200">
                <span className="font-bold text-amber-950 text-xs block mb-1">Fraude Penal / Estelionato (Criminal)</span>
                <p className="text-xs text-slate-600">
                  O autor cria uma encenação com a intenção deliberada de induzir a vítima em erro para obter vantagem patrimonial ilícita, sem jamais pretender cumprir qualquer prestação (sites falsos, perfis clonados, falsas centrais).
                </p>
              </div>
            </div>
          </div>

          {/* Card 2 */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
            <h2 className="text-base font-bold text-slate-900 mb-2 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              2. Fraude Eletrônica (Art. 171, § 2º-A do Código Penal)
            </h2>
            <p className="mb-3">
              Com a promulgação da Lei nº 14.155/2021, o legislador estabeleceu uma figura qualificada para a fraude cometida com a utilização de informações fornecidas pela vítima ou por terceiro induzido a erro por meio de redes sociais, contatos telefônicos ou envio de correio eletrônico fraudulento, ou por qualquer outro meio fraudulento análogo:
            </p>
            <blockquote className="p-3 bg-slate-50 border-l-4 border-blue-600 rounded text-xs text-slate-800 italic mb-3">
              «A pena é de reclusão, de 4 (quatro) a 8 (oito) anos, e multa, se a fraude é cometida com a utilização de informações fornecidas pela vítima ou por terceiro induzido a erro por meio de redes sociais, contatos telefônicos ou envio de correio eletrônico fraudulento, ou por qualquer outro meio fraudulento análogo.»
            </blockquote>
            <p className="text-xs text-slate-600">
              Além disso, a pena pode ser aumentada de um terço ao dobro se o crime for praticado contra pessoa idosa ou vulnerável (§ 4º).
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
            <h2 className="text-base font-bold text-slate-900 mb-2 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-blue-700" />
              3. A Responsabilidade das Instituições Financeiras e a Súmula 479 do STJ
            </h2>
            <p className="mb-3">
              No âmbito das relações bancárias, o Superior Tribunal de Justiça consolidou entendimento por meio da Súmula 479:
            </p>
            <blockquote className="p-3 bg-slate-50 border-l-4 border-indigo-600 rounded text-xs text-slate-800 italic mb-3">
              «As instituições financeiras respondem objetivamente pelos danos gerados por fortuito interno relativo a fraudes e delitos praticados por terceiros no âmbito de operações bancárias.»
            </blockquote>
            <p className="text-xs text-slate-600 mb-2">
              No entanto, a jurisprudência destaca que a responsabilidade não é automática para toda e qualquer situação. É preciso analisar o caso concreto para verificar se houve falha no dever de segurança da instituição, tais como:
            </p>
            <ul className="space-y-1.5 list-disc list-inside text-xs text-slate-600 pl-2">
              <li>Abertura fraudulenta de contas receptoras com documentos falsificados ou ausência de validação biométrica;</li>
              <li>Aprovação de transações com valores discrepantes do perfil habitual do correntista sem intervenção do sistema antifraude;</li>
              <li>Vazamento indevido de dados sigilosos ou falha nos sistemas de autenticação.</li>
            </ul>
          </div>

          {/* Card 4 */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
            <h2 className="text-base font-bold text-slate-900 mb-2 flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-purple-600" />
              4. A Importância da Cadeia de Custódia e Preservação de Evidências
            </h2>
            <p className="mb-3">
              Para que a autoridade policial e o Ministério Público possam identificar a autoria e a destinação dos recursos, a vítima deve preservar os seguintes registros:
            </p>
            <ul className="space-y-2 list-disc list-inside text-xs text-slate-600 pl-2">
              <li><strong>Comprovantes de pagamento completos:</strong> salvar o arquivo PDF emitido pelo banco com identificador de transação (End-to-End ID no caso do Pix).</li>
              <li><strong>Capturas de tela das conversas:</strong> incluir nas imagens o número de telefone completo do interlocutor, data e hora visíveis.</li>
              <li><strong>Endereço de sites (URLs) e cabeçalhos de e-mail:</strong> no caso de phishing, copiar o link exato da barra de endereços antes que a página saia do ar.</li>
              <li><strong>Protocolos de atendimento:</strong> anotar data, horário e número de protocolo de todas as ligações feitas ao SAC ou ouvidoria dos bancos envolvidos.</li>
            </ul>
          </div>
        </div>

        {/* CTA Banner */}
        <div className="p-6 bg-slate-900 text-white rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-sm mb-1">Foi vítima de fraude recente?</h3>
            <p className="text-xs text-slate-400">Organize os fatos e calcule prazos com a nossa ferramenta de triagem gratuita.</p>
          </div>
          <Link
            to="/iniciar"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg transition shrink-0 shadow-sm"
          >
            Iniciar Triagem <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>

      <footer className="bg-slate-900 text-slate-400 text-xs py-8 border-t border-slate-800 mt-12">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <span className="font-bold text-slate-200">Desgolpe</span> — UCAM Niterói / RJ
          </div>
          <div className="flex gap-4">
            <Link to="/" className="hover:text-slate-200 transition">Início</Link>
            <Link to="/iniciar" className="hover:text-slate-200 transition">Roteiro de Triagem</Link>
            <Link to="/direitos" className="hover:text-slate-200 transition">Canais Oficiais</Link>
            <Link to="/sobre" className="hover:text-slate-200 transition">Sobre o Projeto</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
