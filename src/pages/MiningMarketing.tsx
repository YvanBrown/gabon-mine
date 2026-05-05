import { motion } from 'framer-motion';
import { BarChart, TrendingUp, Users, Globe, DollarSign, Target, Zap, Award } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { ODGBot } from '@/components/chatbox/ODGBot';
import { FadeInSection, SlideIn, HoverCard } from '@/components/animations/AnimatedTitle';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PageHeroBackground } from '@/components/ui/PageHeroBackground';
import { useNavigate } from 'react-router-dom';

const services = [
  {
    icon: BarChart,
    title: 'Analyse de Marché',
    description: 'Études approfondies des tendances du marché minier gabonais et international.',
    features: ['Rapports mensuels', 'Analyses prédictives', 'Données en temps réel'],
  },
  {
    icon: Target,
    title: 'Stratégie Commerciale',
    description: 'Développement de stratégies marketing adaptées au secteur minier.',
    features: ['Positionnement', 'Segmentation', "Plan d'action"],
  },
  {
    icon: Users,
    title: 'Mise en Relation',
    description: 'Connexion avec des investisseurs et partenaires potentiels.',
    features: ['Réseau étendu', 'Événements', 'Partenariats'],
  },
  {
    icon: Globe,
    title: 'Visibilité Internationale',
    description: 'Promotion de vos projets miniers sur les marchés internationaux.',
    features: ['Marketing digital', 'Relations presse', 'Salons professionnels'],
  },
];

const advantages = [
  {
    icon: Zap,
    title: "Rapidité d'Exécution",
    description: 'Des processus optimisés pour des résultats rapides et efficaces.',
  },
  {
    icon: Award,
    title: 'Expertise Locale',
    description: 'Connaissance approfondie du marché et du contexte gabonais.',
  },
  {
    icon: TrendingUp,
    title: 'ROI Optimisé',
    description: 'Stratégies orientées vers un retour sur investissement mesurable.',
  },
  {
    icon: DollarSign,
    title: 'Tarification Flexible',
    description: 'Solutions adaptées à tous les budgets et besoins.',
  },
];

const stats = [
  { value: '45+', label: 'Projets Commercialisés' },
  { value: '€120M', label: 'Investissements Facilités' },
  { value: '30+', label: 'Partenaires Internationaux' },
  { value: '95%', label: 'Taux de Satisfaction' },
];

export default function MiningMarketing() {
  const navigate = useNavigate();

  return (
    <div>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-4">
        <button
          onClick={() => navigate(-1)}
          className="mb-4 px-4 py-2 rounded bg-muted text-primary font-medium hover:bg-primary/10 transition"
        >
          ← Retour
        </button>
      </div>

            <PageHeroBackground
        image="/images/hero-accueil-mining.png"
        imageAlt="Marketing minier et équipements de chargement"
        className="mb-8 sm:mb-12"
        imageClassName="object-[center_48%]"
      >
        <div className="w-full text-center">
          <h1 className="odg-hero-title mx-auto">Marketing Minier & Commercial</h1>
          <p className="odg-hero-subtitle mx-auto">
            Valorisez vos projets miniers et connectez-vous avec les bons partenaires grâce à
            notre expertise du marché gabonais et international.
          </p>
        </div>
      </PageHeroBackground>

      <section className="py-16 bg-primary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <SlideIn key={stat.label} direction="up" delay={index * 0.1}>
                <div className="text-center">
                  <motion.div
                    className="text-5xl font-bold text-primary-foreground mb-2"
                    initial={{ opacity: 0, scale: 0.5 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.5 + index * 0.1, duration: 0.5 }}
                  >
                    {stat.value}
                  </motion.div>
                  <p className="text-primary-foreground/80 font-medium">{stat.label}</p>
                </div>
              </SlideIn>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-gradient-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeInSection className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold text-primary mb-6">
              Nos Services Marketing
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Des solutions complètes pour promouvoir et commercialiser vos projets miniers
            </p>
          </FadeInSection>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {services.map((service, index) => (
              <SlideIn key={service.title} direction="up" delay={index * 0.1}>
                <HoverCard>
                  <Card className="h-full border-2 border-transparent hover:border-primary/20 shadow-card hover:shadow-elevated transition-all duration-500 group">
                    <CardHeader>
                      <motion.div
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        transition={{ duration: 0.4 }}
                        className="inline-flex p-4 bg-gradient-mining rounded-2xl mb-4 shadow-glow"
                      >
                        <service.icon className="h-10 w-10 text-primary-foreground" />
                      </motion.div>
                      <CardTitle className="text-2xl group-hover:text-primary transition-colors">
                        {service.title}
                      </CardTitle>
                      <CardDescription className="text-base">
                        {service.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {service.features.map((feature, idx) => (
                          <div key={idx} className="flex items-center space-x-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-gradient-mining" />
                            <span className="text-sm text-muted-foreground">{feature}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </HoverCard>
              </SlideIn>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeInSection className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold text-primary mb-6">
              Pourquoi Nous Choisir
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Nos avantages compétitifs pour votre réussite
            </p>
          </FadeInSection>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {advantages.map((advantage, index) => (
              <SlideIn key={advantage.title} direction="up" delay={index * 0.1}>
                <Card className="h-full text-center border-2 border-transparent hover:border-primary/20 shadow-card hover:shadow-elevated transition-all duration-500">
                  <CardContent className="pt-8 pb-6">
                    <motion.div
                      whileHover={{ scale: 1.1, rotate: 360 }}
                      transition={{ duration: 0.6 }}
                      className="inline-flex p-4 bg-gradient-accent rounded-2xl mb-4"
                    >
                      <advantage.icon className="h-8 w-8 text-primary" />
                    </motion.div>
                    <h3 className="text-xl font-bold text-primary mb-3">{advantage.title}</h3>
                    <p className="text-muted-foreground">{advantage.description}</p>
                  </CardContent>
                </Card>
              </SlideIn>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-gradient-hero">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <FadeInSection>
            <Badge className="mb-6 px-4 py-2 text-base bg-primary-foreground/20 text-primary-foreground border-primary-foreground/30">
              Offre Spéciale
            </Badge>
            <h2 className="text-4xl lg:text-5xl font-bold text-primary-foreground mb-6">
              Pret a Valoriser Vos Projets ?
            </h2>
            <p className="text-xl text-primary-foreground/90 mb-8">
              Contactez-nous pour une consultation gratuite et découvrez comment nous pouvons
              propulser votre projet minier.
            </p>
            <motion.a
              href="/contact"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="inline-block px-8 py-4 bg-primary-foreground text-primary font-bold rounded-xl shadow-elevated hover:shadow-glow transition-all duration-300"
            >
              Demander une Consultation
            </motion.a>
          </FadeInSection>
        </div>
      </section>

      <ODGBot />
    </div>
  );
}
