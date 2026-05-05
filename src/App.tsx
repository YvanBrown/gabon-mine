import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import About from "./pages/About";
import MiningMarketing from "./pages/MiningMarketing";
import Projects from "./pages/Projects";
import WebGISMap from "./pages/WebGISMap";
import Deposits from "./pages/Deposits";
import BlockchainInfo from "./pages/BlockchainInfo";
import Certificates from "./pages/blockchain/Certificates";
import Transactions from "./pages/blockchain/Transactions";
import Tokenisation from "./pages/blockchain/Tokenisation";
import Tracabilite from "./pages/blockchain/Tracabilite";
import Infrastructure from "./pages/Infrastructure";
import Blog from "./pages/Blog";
import Contact from "./pages/Contact";
import FAQ from "./pages/FAQ";
import OperatorsPage from "./pages/Operators";
import OperatorDetailsPage from "./pages/OperatorDetails";
import BlogArticlePage from "./pages/BlogArticle";
import NotFound from "./pages/NotFound";
import { Footer } from "./components/layout/Footer";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/about" element={<About />} />
            <Route path="/mining-marketing" element={<MiningMarketing />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/map" element={<WebGISMap />} />
            <Route path="/deposits" element={<Deposits />} />
            <Route path="/blockchain" element={<BlockchainInfo />} />
            <Route path="/blockchain/certificates" element={<Certificates />} />
            <Route path="/blockchain/transactions" element={<Transactions />} />
            <Route path="/blockchain/tokenisation" element={<Tokenisation />} />
            <Route path="/blockchain/tracabilite" element={<Tracabilite />} />
            <Route path="/operators" element={<OperatorsPage />} />
            <Route path="/operators/:id" element={<OperatorDetailsPage />} />

            <Route path="/infrastructure" element={<Infrastructure />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<BlogArticlePage />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/faq" element={<FAQ />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          <Footer />
        </>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
