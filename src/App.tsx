import React, { Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAnalytics } from "@/lib/analytics";
import ChatWidget from "@/components/site/ChatWidget";
const Index = React.lazy(() => import("./pages/Index.tsx"));
const NotFound = React.lazy(() => import("./pages/NotFound.tsx"));
const Stock = React.lazy(() => import("./pages/Stock.tsx"));
const Stock2 = React.lazy(() => import("./pages/Stock2.tsx"));
const Catalog = React.lazy(() => import("./pages/Catalog.tsx"));
const Car = React.lazy(() => import("./pages/Car.tsx"));
const StockModel = React.lazy(() => import("./pages/StockModel.tsx"));
const Quiz = React.lazy(() => import("./pages/Quiz.tsx"));
const CarClassPage = React.lazy(() => import("./pages/CarClass.tsx"));
const Financing = React.lazy(() => import("./pages/Financing.tsx"));
const Support = React.lazy(() => import("./pages/Support.tsx"));
const PrivacyPolicy = React.lazy(() => import("./pages/PrivacyPolicy.tsx"));
const AiRegulation = React.lazy(() => import("./pages/AiRegulation.tsx"));
const PersonalDataConsent = React.lazy(() => import("./pages/PersonalDataConsent.tsx"));
const CookiePolicy = React.lazy(() => import("./pages/CookiePolicy.tsx"));

const queryClient = new QueryClient();

/** Метрика: счётчик, цели и просмотры страниц — внутри роутера, чтобы видеть переходы. */
const Analytics = () => {
  useAnalytics();
  return null;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Analytics />
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/stock" element={<Stock />} />
            <Route path="/catalog" element={<Catalog />} />
            {/* Склад: карточка модели со списком машин в наличии */}
            <Route path="/catalog/model/:slug" element={<StockModel />} />
            <Route path="/catalog/:slug" element={<Car />} />
            {/* Квиз из 7 вопросов — первый шаг работы, обещанный на главной странице */}
            <Route path="/podbor" element={<Quiz />} />
            {/* Страницы классов: сюда ведут объявления и реклама */}
            <Route path="/premium" element={<CarClassPage classId="premium" />} />
            <Route path="/luxury" element={<CarClassPage classId="luxury" />} />
            <Route path="/exclusive" element={<CarClassPage classId="exclusive" />} />
            <Route path="/leasing" element={<Financing />} />
            <Route path="/support" element={<Support />} />
            <Route path="/order" element={<Stock2 />} />
            <Route path="/stock2" element={<Stock2 />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/ai-regulation" element={<AiRegulation />} />
            <Route path="/consent" element={<PersonalDataConsent />} />
            <Route path="/personal-data-consent" element={<PersonalDataConsent />} />
            <Route path="/cookies" element={<CookiePolicy />} />

            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
        <ChatWidget />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
