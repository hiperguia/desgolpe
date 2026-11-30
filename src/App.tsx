import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const ClientFlow = lazy(() => import('./pages/ClientFlow'));
const GuiaDireitos = lazy(() => import('./pages/GuiaDireitos'));
const SobreProjeto = lazy(() => import('./pages/SobreProjeto'));
const EducacaoPenal = lazy(() => import('./pages/EducacaoPenal'));
const Onboarding = lazy(() => import('./pages/Onboarding'));
const AdminPanel = lazy(() => import('./pages/AdminPanel'));
const NotFound = lazy(() => import('./pages/NotFound'));

function PageLoader() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="text-slate-500 text-xs font-semibold flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
        Carregando...
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/iniciar" element={<ClientFlow />} />
          <Route path="/direitos" element={<GuiaDireitos />} />
          <Route path="/sobre" element={<SobreProjeto />} />
          <Route path="/educacao-penal" element={<EducacaoPenal />} />
          <Route path="/onboarding/:caseId" element={<Onboarding />} />
          <Route path="/admin" element={<AdminPanel />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
