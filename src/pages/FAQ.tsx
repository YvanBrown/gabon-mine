import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HelpCircle, ChevronDown, Search, MessageCircle } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { ODGBot } from '@/components/chatbox/ODGBot';
import { FadeInSection, SlideIn } from '@/components/animations/AnimatedTitle';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { faqData } from '@/lib/mockData';
// import { ResourceChart } from '@/components/charts/ResourceChart';
import { useNavigate } from 'react-router-dom';


export default function FAQ() {
  const [searchTerm, setSearchTerm] = useState('');
  const [openItems, setOpenItems] = useState<Set<number>>(new Set());

  const filteredFaq = faqData.filter(item =>
    item.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.answer.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleItem = (index: number) => {
    const newOpenItems = new Set(openItems);
    if (newOpenItems.has(index)) {
      newOpenItems.delete(index);
    } else {
      newOpenItems.add(index);
    }
    setOpenItems(newOpenItems);
  };

  const navigate = useNavigate();

  const categories = [
    {
      title: 'Gisements & Données',
      description: 'Questions sur l\'accès et la consultation des données',
      icon: '???'
    },
    {
      title: 'Blockchain & Certificats',
      description: 'Fonctionnement de la certification blockchain',
      icon: '??'
    },
    {
      title: 'Infrastructure',
      description: 'Informations sur les infrastructures minières',
      icon: '??'
    },
    {
      title: 'Support Technique',
      description: 'Aide et assistance technique',
      icon: '???'
    }
  ];



  return (
    <div>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-4">
        <button onClick={() => navigate(-1)} className="mb-4 px-4 py-2 rounded bg-muted text-primary font-medium hover:bg-primary/10 transition">
          ? Retour
        </button>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        <FadeInSection>
          <div className="text-center mb-8 sm:mb-12">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-primary mb-3 sm:mb-4">Questions Fréquentes</h1>
            <p className="text-base sm:text-lg lg:text-xl text-muted-foreground max-w-3xl mx-auto px-2">
              Trouvez rapidement les réponses aux questions les plus courantes 
              sur la plateforme ODG Mining.
            </p>
          </div>
        </FadeInSection>

        {/* Search */}
        <SlideIn direction="up" delay={0.2}>
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Search className="mr-2 h-5 w-5" />
                Rechercher dans la FAQ
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Input
                placeholder="Tapez votre question ou mot-clé..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </CardContent>
          </Card>
        </SlideIn>

        {/* Categories */}
        {!searchTerm && (
          <SlideIn direction="up" delay={0.3}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              {categories.map((category, index) => (
                <motion.div
                  key={category.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * index }}
                >
                  <Card className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-3">
                        <div className="text-2xl">{category.icon}</div>
                        <div>
                          <h3 className="font-medium">{category.title}</h3>
                          <p className="text-sm text-muted-foreground">{category.description}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </SlideIn>
        )}

        {/* FAQ Items */}
        <div className="space-y-4">
          {filteredFaq.map((item, index) => (
            <SlideIn key={index} direction="up" delay={0.1 * index}>
              <Card>
                <Collapsible
                  open={openItems.has(index)}
                  onOpenChange={() => toggleItem(index)}
                >
                  <CollapsibleTrigger asChild>
                    <div className="w-full">
                      <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-left text-lg flex items-center">
                            <HelpCircle className="mr-3 h-5 w-5 text-primary flex-shrink-0" />
                            {item.question}
                          </CardTitle>
                          <motion.div
                            animate={{ rotate: openItems.has(index) ? 180 : 0 }}
                            transition={{ duration: 0.2 }}
                          >
                            <ChevronDown className="h-5 w-5 text-muted-foreground" />
                          </motion.div>
                        </div>
                      </CardHeader>
                    </div>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <CardContent className="pt-0">
                        <div className="pl-8 pr-4 pb-4">
                          <p className="text-muted-foreground leading-relaxed">
                            {item.answer}
                          </p>
                        </div>
                      </CardContent>
                    </motion.div>
                  </CollapsibleContent>
                </Collapsible>
              </Card>
            </SlideIn>
          ))}
        </div>

        {filteredFaq.length === 0 && (
          <SlideIn direction="up" delay={0.3}>
            <Card>
              <CardContent className="text-center py-12">
                <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">Aucune question trouvée</h3>
                <p className="text-muted-foreground mb-4">
                  Essayez de modifier vos termes de recherche ou contactez notre équipe.
                </p>
                <Button variant="outline" asChild>
                  <a href="/contact">
                    <MessageCircle className="mr-2 h-4 w-4" />
                    Nous Contacter
                  </a>
                </Button>
              </CardContent>
            </Card>
          </SlideIn>
        )}

        {/* Help Section */}
        <SlideIn direction="up" delay={0.5}>
          <Card className="mt-12">
            <CardHeader>
              <CardTitle className="text-center">Besoin d'Aide Supplémentaire ?</CardTitle>
              <CardDescription className="text-center">
                Si vous ne trouvez pas la réponse à votre question
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <p className="text-muted-foreground">
                Notre équipe et notre assistant virtuel ODGBot sont là pour vous aider.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button asChild>
                  <a href="/contact">
                    <MessageCircle className="mr-2 h-4 w-4" />
                    Contacter l'équipe
                  </a>
                </Button>
                <Button variant="outline">
                  <MessageCircle className="mr-2 h-4 w-4" />
                  Ouvrir ODGBot
                </Button>
              </div>
            </CardContent>
          </Card>
        </SlideIn>
      </div>

      <ODGBot />
    </div>
  );
}

// src/types/mining.ts
export interface Operator {
  id: string;
  name: string;
  permits: string[]; // permit codes
  products: string[];
  contact?: {
    email?: string;
    phone?: string;
  };
}

export interface Permit {
  id: string;
  operator: string; // operator id
  surface: number; // km²
  location: string;
  products: string[];
}

export interface Product {
  id: string;
  name: string;
  color: string; // for chart
}

export interface Project {
  id: string;
  name: string;
  code: string;
  permits: string[];
  surface: number;
  products: string[];
}

export interface CompanyInfo {
  employees: number;
  type: string;
  headquarters: string;
  founded: number;
  email: string;
  phone: string;
}

// src/lib/mockData.ts


export const operators: Operator[] = [
  { id: "bdm", name: "BDM", permits: [], products: ["Gold"], contact: { email: "bdm@email.com", phone: "000000000", } },
  { id: "jhm", name: "JHM", permits: [], products: ["Gold", "Sand"], contact: { email: "jhm@email.com", phone: "111111111", } },
  // ... autres opérateurs
];

export const permits: Permit[] = [
  { id: "bdm", operator: "bdm", surface: 5.16, location: "Manyibe Nord", products: ["Gold"] },
  // ... autres permis
];

export const products: Product[] = [
  { id: "gold", name: "Or", color: "#FFA500" },
  { id: "sand", name: "Sable", color: "#F4E2D8" },
  { id: "iron", name: "Fer", color: "#B0B0B0" },
  { id: "connexes", name: "Substances connexes", color: "#FFB347" },
];

export const projects: Project[] = [
  { id: "manyibe-sud", name: "Manyibe Sud", code: "G3445", permits: ["bdm"], surface: 5.16, products: ["Gold"] },
  // ... autres projets
];

export const companyInfo: CompanyInfo = {
  employees: 20,
  type: "SARL",
  headquarters: "LBV",
  founded: 2024,
  email: "arianeperlette08@gmail.com",
  phone: "+241 077800389 / 065027183",
};

// src/components/dashboard/OperatorCard.tsx
export const OperatorCard = ({ operator }: { operator: Operator }) => (
  <div className="bg-white rounded-xl shadow p-4 flex flex-col gap-2">
    <h3 className="font-bold text-lg">{operator.name}</h3>
    <div className="text-sm text-gray-500">Permis: {operator.permits.join(", ")}</div>
    <div className="text-sm">Produits: {operator.products.join(", ")}</div>
    {operator.contact && (
      <div className="text-xs text-gray-400">
        {operator.contact.email && <div>Email: {operator.contact.email}</div>}
        {operator.contact.phone && <div>Tél: {operator.contact.phone}</div>}
      </div>
    )}
  </div>
);

// src/components/dashboard/ChartComponent.tsx

// Utilise Chart.js, Recharts ou autre lib de ton choix
export const ChartComponent = ({ products }: { products: Product[] }) => (
  <div className="bg-white rounded-xl shadow p-4">
    {/* ...chart code here (bar, line, etc.)... */}
    {/* Utilise les couleurs de products pour chaque ressource */}
    <div>Graphique variation ressources (à implémenter avec Chart.js ou autre)</div>
  </div>
);