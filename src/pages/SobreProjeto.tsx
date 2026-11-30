import { Link } from 'react-router';
import {
  GraduationCap,
  ShieldCheck,
  Lock,
  BookOpen,
  ArrowRight,
  Scale,
  Info,
  Clock,
} from 'lucide-react';
import { ACADEMIC_INFO } from '../config/academic';

export default function SobreProjeto() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      {/* Top Academic Header */}
      <div className="bg-slate-900 text-slate-300 text-xs py-2 px-4 border-b border-slate-800">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-blue-400" aria-hidden="true" />
            <span className="font-semibold text-white">{ACADEMIC_INFO.institution}</span>
            <span className="text-slate-500">•</span>
            <span>Trabalho Acadêmico de Direito Penal</span>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <Link to="/" className="text-blue-300 hover:text-white transition">Início</Link>
            <Link to="/iniciar" className="text-blue-300 hover:text-white transition">Roteiro de Triagem</Link>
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
              <span className="text-[10px] text-slate-500 block">Trabalho Acadêmico de Graduação</span>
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
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 mb-3">
            <GraduationCap className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
            Trabalho Acadêmico de Graduação em Direito
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-3">
            Sobre o Desgolpe
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            {ACADEMIC_INFO.description}
          </p>
        </div>

        <div className="space-y-6 text-sm text-slate-700 leading-relaxed mb-10">
          {/* Card 1: Vínculo Real */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
            <h2 className="text-base font-bold text-slate-900 mb-2 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blue-600" aria-hidden="true" />
              1. Vínculo e Finalidade Acadêmica
            </h2>
            <p className="mb-3">
              O Desgolpe foi idealizado e desenvolvido como um trabalho acadêmico no âmbito dos estudos de Direito Penal por estudantes da Universidade Candido Mendes.
            </p>
            <p className="mb-3">
              A proposta é analisar os desafios práticos enfrentados por vítimas de golpes patrimoniais cometidos por meios eletrônicos (especialmente via Pix, engenharia social e falsas centrais bancárias), oferecendo uma ferramenta educativa de livre acesso que ajude a organizar os fatos cronologicamente e entender os prazos de contestação.
            </p>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded text-xs text-slate-600">
              <strong>Nota de Transparência:</strong> Trata-se de uma iniciativa acadêmica desenvolvida por estudantes. Não constitui serviço institucional oficial, consultoria contratada ou representação formal da Universidade Candido Mendes.
            </div>
          </div>

          {/* Card 2: Retenção Zero */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
            <h2 className="text-base font-bold text-slate-900 mb-2 flex items-center gap-2">
              <Lock className="w-4 h-4 text-emerald-600" aria-hidden="true" />
              2. Princípio da Minimização e Retenção Zero de Dados
            </h2>
            <p className="mb-3">
              A aplicação adota como diretriz estrutural a preservação absoluta da privacidade dos cidadãos que a consultam:
            </p>
            <ul className="space-y-2 list-disc list-inside text-slate-600 pl-2 mb-3">
              <li>A triagem é realizada na memória volátil do navegador durante a sessão.</li>
              <li>Nenhum relato, valor ou documento é transmitido ou gravado em banco de dados ou servidores centrais.</li>
              <li>A geração do relatório de fatos em formato PDF é executada diretamente no dispositivo da pessoa usuária.</li>
              <li>Não é exigido cadastro, login, CPF ou envio de documentos de identificação.</li>
            </ul>
          </div>

          {/* Card 3: Limites Legais */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
            <h2 className="text-base font-bold text-slate-900 mb-2 flex items-center gap-2">
              <Scale className="w-4 h-4 text-indigo-600" aria-hidden="true" />
              3. Natureza Educativa e Limites de Atuação
            </h2>
            <p className="mb-3">
              {ACADEMIC_INFO.disclaimers.notLawyer} {ACADEMIC_INFO.disclaimers.noFees}
            </p>
            <p>
              Caso a pessoa necessite de representação judicial ou assistência jurídica contenciosa, deve procurar a Defensoria Pública do Estado ou advogado particular devidamente inscrito nos quadros da Ordem dos Advogados do Brasil (OAB).
            </p>
          </div>

          {/* Card 4: Ficha Técnica */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
            <h2 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
              <Info className="w-4 h-4 text-slate-700" aria-hidden="true" />
              4. Ficha Técnica Acadêmica
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded border border-slate-200">
                <span className="font-semibold text-slate-500 block mb-0.5">Instituição</span>
                <span className="font-bold text-slate-800">{ACADEMIC_INFO.institution}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-200">
                <span className="font-semibold text-slate-500 block mb-0.5">Área de Conhecimento</span>
                <span className="font-bold text-slate-800">{ACADEMIC_INFO.subject}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-200">
                <span className="font-semibold text-slate-500 block mb-0.5">Turma / Semestre</span>
                <span className="text-slate-600 italic">{ACADEMIC_INFO.pendingConfirmation.turmaOuSemestre}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded border border-slate-200">
                <span className="font-semibold text-slate-500 block mb-0.5">Docente Orientador</span>
                <span className="text-slate-600 italic">{ACADEMIC_INFO.pendingConfirmation.professorOrientador}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 bg-blue-50 border border-blue-200 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-slate-900 text-sm mb-1">Deseja realizar uma consulta informativa?</h3>
            <p className="text-xs text-slate-600">Acesse nossa triagem gratuita no navegador para organizar os fatos e prazos.</p>
          </div>
          <Link
            to="/iniciar"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg transition shrink-0 shadow-xs"
          >
            Iniciar Triagem <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </main>

      <footer className="bg-slate-900 text-slate-400 text-xs py-8 border-t border-slate-800 mt-12">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <span className="font-bold text-slate-200">Desgolpe</span> — {ACADEMIC_INFO.institution}
          </div>
          <div className="flex gap-4">
            <Link to="/" className="hover:text-slate-200 transition">Início</Link>
            <Link to="/direitos" className="hover:text-slate-200 transition">Canais Oficiais</Link>
            <Link to="/educacao-penal" className="hover:text-slate-200 transition">Educação Penal</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
