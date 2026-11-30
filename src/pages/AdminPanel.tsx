import { Link } from 'react-router';
import { ShieldAlert, ArrowRight } from 'lucide-react';

export default function AdminPanel() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 text-center space-y-5 max-w-md w-full">
        <div className="w-12 h-12 bg-slate-100 text-slate-700 rounded-xl flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <div className="space-y-2">
          <h1 className="text-xl font-bold text-slate-900">
            Painel Não Utilizado na Versão Educativa
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Em conformidade com a arquitetura de retenção zero da versão acadêmica pública, nenhum relato, documento ou dado de usuário é persistido em banco de dados centralizado.
          </p>
        </div>

        <div className="pt-2">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg transition"
          >
            Voltar à Página Inicial <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
