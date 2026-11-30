import { useState, useMemo } from 'react';
import { Link } from 'react-router';
import {
  Building2,
  Phone,
  ExternalLink,
  Scale,
  Search,
  Lock,
  ChevronDown,
  Info,
  GraduationCap,
  MapPin,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import {
  CANAIS_OFICIAIS,
  DELEGACIAS_ESTADUAIS,
  EMERGENCIAS_IMEDIATAS,
  DelegaciaItem,
} from '../config/officialChannels';
import { ACADEMIC_INFO } from '../config/academic';

export default function GuiaDireitos() {
  const [selectedUf, setSelectedUf] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const currentDelegacia = useMemo(() => {
    if (!selectedUf) return null;
    return DELEGACIAS_ESTADUAIS.find((d) => d.uf === selectedUf) || null;
  }, [selectedUf]);

  const filteredCanais = useMemo(() => {
    if (!searchTerm.trim()) return CANAIS_OFICIAIS;
    const term = searchTerm.toLowerCase();
    return CANAIS_OFICIAIS.filter(
      (c) =>
        c.nome.toLowerCase().includes(term) ||
        c.papel.toLowerCase().includes(term) ||
        c.quandoRecorrer.toLowerCase().includes(term) ||
        c.orgao.toLowerCase().includes(term)
    );
  }, [searchTerm]);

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
            <Link to="/sobre" className="text-blue-300 hover:text-white transition">Sobre o Trabalho</Link>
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
              <span className="text-[10px] text-slate-500 block">Diretório de Canais Oficiais de Atendimento</span>
            </div>
          </Link>
          <Link
            to="/iniciar"
            className="text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition shadow-xs"
          >
            Iniciar Triagem
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Intro */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 mb-3">
            <Scale className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" /> Canais Oficiais de Registro e Defesa
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">
            Onde Registrar a Ocorrência e Buscar Proteção
          </h1>
          <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
            Consulte os links oficiais das Delegacias Eletrônicas da Polícia Civil por Estado e os canais institucionais de regulação bancária e fiscalização de telecomunicações.
          </p>
        </div>

        {/* Emergências Imediatas */}
        <div className="mb-8 p-4 bg-amber-50/70 border border-amber-200 rounded-xl">
          <h2 className="text-xs font-bold text-amber-950 uppercase tracking-wide flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" aria-hidden="true" />
            Canais de Emergência e Proteção Imediata
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {EMERGENCIAS_IMEDIATAS.map((em, idx) => (
              <div key={idx} className="p-3 bg-white rounded-lg border border-amber-200/80 text-xs">
                <div className="font-bold text-slate-900 flex items-center justify-between mb-1">
                  <span>{em.nome}</span>
                  <span className="font-mono bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded text-[11px] font-bold">
                    {em.telefone}
                  </span>
                </div>
                <p className="text-slate-600 text-[11px] leading-relaxed">{em.descricao}</p>
              </div>
            ))}
          </div>
        </div>

        {/* State Selector for Delegacias Eletrônicas */}
        <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-6 mb-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-600" aria-hidden="true" />
                Delegacia Eletrônica da Polícia Civil por Estado (UF)
              </h2>
              <p className="text-xs text-slate-500">
                Selecione o Estado para verificar o portal correspondente de registro de Boletim de Ocorrência online.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="uf_select" className="text-xs font-semibold text-slate-700">
                Selecione o Estado:
              </label>
              <select
                id="uf_select"
                value={selectedUf}
                onChange={(e) => setSelectedUf(e.target.value)}
                className="text-sm font-semibold rounded-lg border border-slate-300 px-3 py-1.5 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-blue-500"
              >
                <option value="">-- Escolha um Estado (UF) --</option>
                {DELEGACIAS_ESTADUAIS.map((d) => (
                  <option key={d.uf} value={d.uf}>
                    {d.uf} - {d.estado}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {currentDelegacia ? (
            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <div className="text-xs font-bold text-blue-700 uppercase tracking-wider mb-1">
                  Portal Oficial • {currentDelegacia.estado} ({currentDelegacia.uf})
                </div>
                <div className="font-bold text-slate-900 text-sm mb-1">{currentDelegacia.orgao}</div>
                <p className="text-xs text-slate-600 mb-1">
                  {currentDelegacia.limitacoes || 'Permite registro online para ocorrências patrimoniais sem violência física.'}
                </p>
                <span className="text-[11px] text-slate-500">
                  Nota: Crimes com violência física, agressão ou flagrante devem ser registrados presencialmente em delegacia física.
                </span>
              </div>
              <a
                href={currentDelegacia.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg transition shrink-0 shadow-xs"
              >
                Acessar Portal da Polícia Civil <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          ) : (
            <div className="p-4 bg-slate-50 rounded-lg border border-dashed border-slate-300 text-center text-xs text-slate-500">
              Selecione o Estado acima para exibir o portal oficial e orientações específicas.
            </div>
          )}
        </div>

        {/* Official Channels List */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Órgãos Reguladores e Fiscalizadores
            </h2>
            <p className="text-xs text-slate-500">
              Canais institucionais para reclamação bancária, bloqueio cautelar e fiscalização.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" aria-hidden="true" />
            <input
              type="text"
              aria-label="Buscar canal ou assunto"
              placeholder="Buscar canal ou assunto..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full text-xs rounded-lg border border-slate-300 pl-9 pr-3 py-2 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
          {filteredCanais.map((canal) => (
            <div key={canal.id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-sm mb-1">{canal.nome}</h3>
                <div className="text-xs font-semibold text-blue-700 mb-2">{canal.orgao}</div>
                <p className="text-xs text-slate-600 mb-2 leading-relaxed">
                  <strong>Papel:</strong> {canal.papel}
                </p>
                <p className="text-xs text-slate-600 mb-2 leading-relaxed">
                  <strong>Quando recorrer:</strong> {canal.quandoRecorrer}
                </p>
                <p className="text-xs text-slate-600 mb-3 leading-relaxed">
                  <strong>Como acessar:</strong> {canal.comoAcessar}
                </p>
                {canal.horario && (
                  <div className="text-[11px] text-slate-500 bg-slate-50 p-2 rounded border border-slate-200 mb-3">
                    <strong>Horário / Custo:</strong> {canal.horario} {canal.custo ? `(${canal.custo})` : ''}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3 pt-2 border-t border-slate-100">
                {canal.url && (
                  <a
                    href={canal.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
                  >
                    Acessar portal oficial <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                )}
                {canal.telefone && (
                  <span className="text-xs font-medium text-slate-600 flex items-center gap-1">
                    <Phone className="w-3 h-3 text-slate-400" aria-hidden="true" /> {canal.telefone}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Disclaimer */}
        <div className="p-4 bg-slate-100 rounded-lg border border-slate-200 text-xs text-slate-600">
          <p className="font-semibold text-slate-800 mb-1 flex items-center gap-1.5">
            <Info className="w-4 h-4 text-blue-600" aria-hidden="true" /> Verificação de Domínios Oficiais
          </p>
          <p className="text-[11px] leading-relaxed">
            Ao acessar qualquer endereço na internet, certifique-se de conferir que o domínio termina estritamente em .gov.br, .jus.br, .def.br ou .org.br. Órgãos públicos e tribunais nunca exigem transferências via Pix para chaves particulares ou aleatórias para liberação de processos ou atendimento.
          </p>
        </div>
      </main>

      <footer className="bg-slate-900 text-slate-400 text-xs py-8 border-t border-slate-800 mt-12">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <span className="font-bold text-slate-200">Desgolpe</span> — {ACADEMIC_INFO.institution}
          </div>
          <div className="flex gap-4">
            <Link to="/" className="hover:text-slate-200 transition">Início</Link>
            <Link to="/iniciar" className="hover:text-slate-200 transition">Roteiro de Triagem</Link>
            <Link to="/educacao-penal" className="hover:text-slate-200 transition">Educação Penal</Link>
            <Link to="/sobre" className="hover:text-slate-200 transition">Sobre o Trabalho</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
