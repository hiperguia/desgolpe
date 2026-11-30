import { Link } from 'react-router';
import { HelpCircle, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 text-center space-y-4 max-w-md w-full">
        <div className="w-12 h-12 bg-blue-100 text-blue-700 rounded-xl flex items-center justify-center mx-auto">
          <HelpCircle className="w-6 h-6" aria-hidden="true" />
        </div>
        <h1 className="text-xl font-bold text-slate-900">
          Página Não Encontrada (404)
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          O endereço solicitado não foi localizado na plataforma Desgolpe. Verifique a URL informada ou acesse a página inicial da ferramenta educativa.
        </p>
        <div className="pt-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg transition"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Ir para a Página Inicial
          </Link>
        </div>
      </div>
    </div>
  );
}
