import { Link } from 'react-router';
import { ShieldCheck, Info, ArrowRight } from 'lucide-react';

export default function Onboarding() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 text-center space-y-5 max-w-lg w-full">
        <div className="w-12 h-12 bg-blue-100 text-blue-700 rounded-xl flex items-center justify-center mx-auto">
          <Info className="w-6 h-6" />
        </div>
        <div className="space-y-2">
          <h1 className="text-xl font-bold text-slate-900">
            Fluxo Comercial Descontinuado
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            O Desgolpe opera exclusivamente como um projeto acadêmico de utilidade pública e educação penal da Universidade Candido Mendes. 
            Não realizamos captação de clientes, não recolhemos documentos pessoais e não geramos contratos de honorários advocatícios ou procurações.
          </p>
        </div>

        <div className="p-4 bg-blue-50/70 border border-blue-200 rounded-lg text-xs text-slate-700 text-left">
          <p className="font-semibold text-slate-900 mb-1">Como obter auxílio gratuito:</p>
          <p>
            Utilize nosso roteiro de triagem para calcular o prazo do MED (Pix), organizar a cronologia dos fatos e baixar o relatório informativo em PDF diretamente no seu navegador, sem necessidade de cadastro.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/iniciar"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg transition"
          >
            Iniciar Triagem Gratuita <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center justify-center px-4 py-2.5 border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium text-xs rounded-lg transition"
          >
            Página Inicial
          </Link>
        </div>
      </div>
    </div>
  );
}
