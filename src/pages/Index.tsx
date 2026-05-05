import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { ODGBot } from '@/components/chatbox/ODGBot';
import { FadeInSection, SlideIn, HoverCard } from '@/components/animations/AnimatedTitle';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { filterOperators, getOperatorStats, operatorStatusLabels } from '@/lib/operators';
import { mockOperators } from '@/lib/mockOperators';
import { useOperatorsData } from '@/hooks/useMiningBackend';
import { OperatorStatus } from '@/types';
import {
  Search,
  MapPin,
  Users,
  Briefcase,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Award,
  Globe,
  ShieldCheck,
} from 'lucide-react';
import heroCarousel1 from '@/assets/hero-carousel-1.jpg';
import heroCarousel2 from '@/assets/hero-carousel-2.jpg';

const statusColors: Record<string, string> = {
  [OperatorStatus.ACTIVE]: 'bg-green-500/20 text-green-700',
  [OperatorStatus.INACTIVE]: 'bg-gray-500/20 text-gray-700',
  [OperatorStatus.SUSPENDED]: 'bg-red-500/20 text-red-700',
};

const commodityEmojis: Record<string, string> = {
  GOLD: '🥇',
  SILVER: '⚪',
  PLATINUM: '⭐',
};

const highlights = [
  {
    icon: TrendingUp,
    title: 'Croissance du Secteur',
    description: 'Augmentation de 45% de la production minière en 2024',
    value: '+45%',
  },
  {
    icon: Award,
    title: 'Certifications',
    description: 'Conformité aux normes internationales',
    value: '3/3',
  },
  {
    icon: Globe,
    title: 'Couverture',
    description: 'Présence dans 9 provinces gabonaises',
    value: '9',
  },
];

const heroSlides = [
  {
    image: heroCarousel1,
    alt: 'Extraction et logistique miniere en zone forestiere',
    eyebrow: 'Innovation utile',
  },
  {
    image: heroCarousel2,
    alt: 'Panorama mine, sable et or pour la filiere gabonaise',
    eyebrow: 'Transparence essentielle',
  },
];

export default function Index() {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeHeroSlide, setActiveHeroSlide] = useState(0);
  const [isHeroPaused, setIsHeroPaused] = useState(false);
  const { data: operatorsData } = useOperatorsData();
  const operators = operatorsData?.items ?? mockOperators;

  const filteredOperators = filterOperators(operators, searchTerm);
  const operatorStats = getOperatorStats(operators);

  useEffect(() => {
    if (isHeroPaused) return;

    const timer = window.setInterval(() => {
      setActiveHeroSlide((current) => (current + 1) % heroSlides.length);
    }, 5500);

    return () => window.clearInterval(timer);
  }, [isHeroPaused]);

  const goToSlide = (targetIndex: number) => {
    const total = heroSlides.length;
    setActiveHeroSlide((targetIndex + total) % total);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section
        className="relative isolate min-h-[420px] sm:min-h-[520px] md:min-h-[580px] lg:min-h-[620px]"
        onMouseEnter={() => setIsHeroPaused(true)}
        onMouseLeave={() => setIsHeroPaused(false)}
        onFocusCapture={() => setIsHeroPaused(true)}
        onBlurCapture={() => setIsHeroPaused(false)}
      >
        {heroSlides.map((slide, index) => (
          <img
            key={slide.image}
            src={slide.image}
            alt={slide.alt}
            className={`absolute inset-0 h-full w-full object-cover object-center select-none pointer-events-none transition-opacity duration-700 ${
              index === activeHeroSlide ? 'opacity-100' : 'opacity-0'
            }`}
            draggable="false"
          />
        ))}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(110deg, rgba(5,10,18,0.62) 0%, rgba(8,16,28,0.48) 45%, rgba(12,18,24,0.36) 100%)',
          }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,255,255,0.04) 0%, rgba(0,0,0,0.08) 55%, rgba(7,10,14,0.55) 100%)',
          }}
          aria-hidden="true"
        />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background to-transparent" aria-hidden="true" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[420px] sm:min-h-[520px] md:min-h-[580px] lg:min-h-[620px] flex items-start sm:items-center py-16 sm:py-20 md:py-24">
          <FadeInSection className="w-full max-w-4xl">
            <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs sm:text-sm font-medium tracking-[0.12em] sm:tracking-[0.18em] uppercase text-white/90 backdrop-blur-md">
              <ShieldCheck className="h-4 w-4 text-mining-gold" />
              {heroSlides[activeHeroSlide].eyebrow} - Plateforme miniere gabonaise
            </div>

            <div className="mt-6 max-w-3xl space-y-6">
              <h1 className="text-3xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold text-white leading-[0.95] tracking-tight">
                Une lecture claire, moderne et stratégique du secteur minier gabonais.
              </h1>

              <p className="text-base sm:text-lg lg:text-xl text-slate-200/95 max-w-2xl leading-relaxed">
                Explorez les opérateurs, permis, infrastructures et données de traçabilité
                depuis une interface pensée pour l'analyse, la transparence et la prise de
                décision.
              </p>
            </div>

            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <Button
                asChild
                size="lg"
                className="w-full sm:w-auto h-14 px-8 text-base sm:text-lg font-extrabold tracking-[0.01em] bg-mining-gold text-white hover:bg-[#d97706] shadow-[0_16px_40px_rgba(209,161,74,0.35)]"
              >
                <Link to="/operators">
                  <Briefcase className="mr-2 h-5 w-5 sm:h-6 sm:w-6" />
                  Explorer les opérateurs
                </Link>
              </Button>

              <Button
                asChild
                size="lg"
                variant="outline"
                className="w-full sm:w-auto h-14 px-8 text-base sm:text-lg font-bold border-white/40 bg-slate-950/45 text-white hover:bg-slate-900/70 hover:text-white backdrop-blur-md"
              >
                <Link to="/map">
                  <MapPin className="mr-2 h-5 w-5 sm:h-6 sm:w-6" />
                  Ouvrir la carte minière
                </Link>
              </Button>
            </div>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-3xl rounded-3xl border border-white/10 bg-slate-950/30 p-3 sm:p-4 backdrop-blur-xl shadow-[0_18px_45px_rgba(0,0,0,0.35)]">
              <div className="rounded-2xl border border-white/10 bg-black/15 px-4 py-4 backdrop-blur-md">
                <p className="text-2xl sm:text-3xl font-bold text-white">
                  {operatorStats.totalOperators}
                </p>
                <p className="text-sm text-slate-200/80">Opérateurs référencés</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/15 px-4 py-4 backdrop-blur-md">
                <p className="text-2xl sm:text-3xl font-bold text-white">
                  {operatorStats.totalPermits}
                </p>
                <p className="text-sm text-slate-200/80">Permis suivis</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/15 px-4 py-4 backdrop-blur-md">
                <p className="text-2xl sm:text-3xl font-bold text-white">
                  {operatorStats.coveredRegions}
                </p>
                <p className="text-sm text-slate-200/80">Régions couvertes</p>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-3">
              <Button
                type="button"
                size="icon"
                variant="outline"
                onClick={() => goToSlide(activeHeroSlide - 1)}
                className="h-10 w-10 border-white/35 bg-slate-950/40 text-white hover:bg-slate-900/60"
                aria-label="Slide precedente"
              >
                <ChevronLeft className="h-5 w-5" />
              </Button>
              <div className="flex items-center gap-2" role="tablist" aria-label="Selection des slides hero">
                {heroSlides.map((slide, index) => (
                  <button
                    key={slide.alt}
                    type="button"
                    role="tab"
                    aria-selected={index === activeHeroSlide}
                    aria-label={`Afficher le slide ${index + 1}`}
                    onClick={() => goToSlide(index)}
                    className={`h-2.5 rounded-full transition-all duration-300 ${
                      index === activeHeroSlide ? 'w-8 bg-mining-gold' : 'w-2.5 bg-white/50 hover:bg-white/80'
                    }`}
                  />
                ))}
              </div>
              <Button
                type="button"
                size="icon"
                variant="outline"
                onClick={() => goToSlide(activeHeroSlide + 1)}
                className="h-10 w-10 border-white/35 bg-slate-950/40 text-white hover:bg-slate-900/60"
                aria-label="Slide suivante"
              >
                <ChevronRight className="h-5 w-5" />
              </Button>
            </div>
          </FadeInSection>
        </div>
      </section>

      <section className="py-12 bg-muted/50 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {highlights.map((highlight, index) => (
              <SlideIn key={highlight.title} direction="up" delay={index * 0.1}>
                <div className="bg-white/50 dark:bg-slate-800/50 backdrop-blur rounded-lg p-6 text-center border border-border">
                  <div className="flex justify-center mb-4">
                    <div className="p-3 bg-mining-gold/20 rounded-full">
                      <highlight.icon className="h-8 w-8 text-mining-gold" />
                    </div>
                  </div>
                  <h3 className="text-3xl lg:text-4xl font-bold text-primary mb-2">
                    {highlight.value}
                  </h3>
                  <p className="font-semibold text-primary mb-1">{highlight.title}</p>
                  <p className="text-sm text-muted-foreground">{highlight.description}</p>
                </div>
              </SlideIn>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeInSection className="mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-primary mb-4">
              Rechercher un Opérateur
            </h2>
            <p className="text-muted-foreground">
              Trouvez l'opérateur minier que vous recherchez
            </p>
          </FadeInSection>

          <FadeInSection>
            <div className="relative">
              <Search className="absolute left-4 top-4 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Chercher par nom ou localisation..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-12 py-6 text-base border-2 border-border focus:border-mining-gold transition-colors"
              />
            </div>
          </FadeInSection>
        </div>
      </section>

      <section className="py-12 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            <div className="text-center p-6 bg-card rounded-lg border border-border">
              <div className="text-3xl lg:text-4xl font-bold text-mining-gold mb-2">
                {operatorStats.totalOperators}
              </div>
              <p className="text-muted-foreground font-medium">Opérateurs Actifs</p>
            </div>
            <div className="text-center p-6 bg-card rounded-lg border border-border">
              <div className="text-3xl lg:text-4xl font-bold text-mining-copper mb-2">
                {operatorStats.totalEmployees.toLocaleString()}
              </div>
              <p className="text-muted-foreground font-medium">Employés</p>
            </div>
            <div className="text-center p-6 bg-card rounded-lg border border-border">
              <div className="text-3xl lg:text-4xl font-bold text-mining-diamond mb-2">
                {operatorStats.totalPermits}
              </div>
              <p className="text-muted-foreground font-medium">Permis d'Exploitation</p>
            </div>
            <div className="text-center p-6 bg-card rounded-lg border border-border">
              <div className="text-3xl lg:text-4xl font-bold text-mining-iron mb-2">
                {operatorStats.coveredRegions}
              </div>
              <p className="text-muted-foreground font-medium">Régions Couvertes</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeInSection className="mb-12">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl lg:text-4xl font-bold text-primary mb-2">
                  Opérateurs Miniers
                </h2>
                <p className="text-muted-foreground">
                  {filteredOperators.length} opérateur(s) trouvé(s)
                </p>
              </div>
            </div>
          </FadeInSection>

          {filteredOperators.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredOperators.map((operator, index) => (
                <SlideIn key={operator.id} direction="up" delay={index * 0.05}>
                  <HoverCard>
                    <Link to={`/operators/${operator.id}`} className="block h-full">
                      <Card className="h-full border-2 border-transparent hover:border-mining-gold/50 shadow-card hover:shadow-elevated transition-all duration-500 group cursor-pointer overflow-hidden">
                        <div className="relative aspect-video bg-gradient-mining rounded-t-xl overflow-hidden">
                          <img
                            src={operator.image}
                            alt={operator.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                            <span className="text-3xl">{operator.logo}</span>
                            <Badge className={statusColors[operator.status]}>
                              {operatorStatusLabels[operator.status]}
                            </Badge>
                          </div>
                        </div>

                        <CardHeader className="pb-3">
                          <CardTitle className="text-xl group-hover:text-mining-gold transition-colors line-clamp-2">
                            {operator.name}
                          </CardTitle>
                          <CardDescription className="text-sm">{operator.type}</CardDescription>
                        </CardHeader>

                        <CardContent>
                          <div className="space-y-3">
                            <div className="flex items-start gap-3">
                              <MapPin className="h-5 w-5 text-mining-gold mt-0.5 flex-shrink-0" />
                              <div className="min-w-0 flex-1">
                                <p className="text-xs text-muted-foreground font-medium">
                                  LOCALISATION
                                </p>
                                <p className="text-sm line-clamp-1">{operator.headquarters}</p>
                              </div>
                            </div>

                            <div className="flex items-start gap-3">
                              <Users className="h-5 w-5 text-mining-copper mt-0.5 flex-shrink-0" />
                              <div>
                                <p className="text-xs text-muted-foreground font-medium">
                                  EMPLOYÉS
                                </p>
                                <p className="text-sm font-semibold">{operator.employees}</p>
                              </div>
                            </div>

                            <div className="flex items-start gap-3">
                              <Briefcase className="h-5 w-5 text-mining-diamond mt-0.5 flex-shrink-0" />
                              <div>
                                <p className="text-xs text-muted-foreground font-medium">PERMIS</p>
                                <p className="text-sm font-semibold">{operator.permits.length}</p>
                              </div>
                            </div>

                            <div className="pt-2">
                              <p className="text-xs text-muted-foreground font-medium mb-2">
                                COMMODITÉS
                              </p>
                              <div className="flex flex-wrap gap-2">
                                {operator.commodities.map((commodity) => (
                                  <Badge
                                    key={commodity.id}
                                    variant="outline"
                                    className="text-xs bg-mining-gold/10 border-mining-gold/30"
                                  >
                                    <span className="mr-1">
                                      {commodityEmojis[commodity.type.toUpperCase()] || '⛏️'}
                                    </span>
                                    {commodity.type}
                                  </Badge>
                                ))}
                              </div>
                            </div>

                            <Button className="w-full mt-4 bg-mining-gold text-white hover:bg-mining-copper font-bold text-base shadow-glow">
                              Voir Détails
                              <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  </HoverCard>
                </SlideIn>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground text-lg font-medium">Aucun opérateur trouvé</p>
              <p className="text-muted-foreground text-sm mt-2">Essayez une autre recherche</p>
            </div>
          )}
        </div>
      </section>

      <section className="py-16 bg-gradient-to-r from-mining-gold/10 to-mining-copper/10 border-t border-b border-border">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <FadeInSection>
            <h2 className="text-3xl lg:text-4xl font-bold text-primary mb-4">
              Explorez Davantage
            </h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Consultez notre cartographie interactive, découvrez les gisements et accédez aux
              certifications blockchain
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                asChild
                size="lg"
                className="bg-mining-gold text-white font-bold hover:bg-mining-copper shadow-glow"
              >
                <Link to="/map">
                  <MapPin className="mr-2 h-5 w-5" />
                  Cartographie Interactive
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                className="bg-secondary text-white font-bold hover:bg-secondary/90"
              >
                <Link to="/blog">
                  <Award className="mr-2 h-5 w-5" />
                  Voir le Blog
                </Link>
              </Button>
            </div>
          </FadeInSection>
        </div>
      </section>

      <ODGBot />
    </div>
  );
}

