import { motion } from 'framer-motion';
import { Target, Eye, Award, Users, TrendingUp, Globe, Building2, CalendarDays, BriefcaseBusiness, Mail, Phone } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { ODGBot } from '@/components/chatbox/ODGBot';
import { FadeInSection, SlideIn, HoverCard } from '@/components/animations/AnimatedTitle';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeroBackground } from '@/components/ui/PageHeroBackground';
import { useNavigate } from 'react-router-dom';

const values = [
  {
    icon: Target,
    title: 'Excellence',
    description: 'Nous visons l\'excellence dans chaque aspect de notre travail pour offrir des données fiables et de qualité.',
    color: 'mining-gold'
  },
  {
    icon: Globe,
    title: 'Innovation',
    description: 'Utilisation des technologies de pointe comme la blockchain et le WebGIS pour une transparence maximale.',
    color: 'mining-diamond'
  },
  {
    icon: Users,
    title: 'Collaboration',
    description: 'Nous travaillons en étroite collaboration avec les acteurs du secteur minier gabonais.',
    color: 'mining-copper'
  },
  {
    icon: Award,
    title: 'Intégrité',
    description: 'Nos certifications blockchain garantissent l\'authenticité et la traçabilité des données.',
    color: 'mining-emerald'
  }
];

const stats = [
  { value: '150+', label: 'Gisements Cartographiés', icon: Target },
  { value: '1,200+', label: 'Certificats Blockchain', icon: Award },
  { value: '9', label: 'Provinces Couvertes', icon: Globe },
  { value: '50+', label: 'Partenaires Actifs', icon: Users }
];

const companyDetails = [
  { label: 'Effectif', value: '20 employés', icon: Users },
  { label: 'Type d’entreprise', value: 'SARL', icon: BriefcaseBusiness },
  { label: 'Siège social', value: 'Libreville', icon: Building2 },
  { label: 'Année de fondation', value: '2024', icon: CalendarDays },
];

export default function About() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-4">
        <button onClick={() => navigate(-1)} className="mb-4 px-4 py-2 rounded bg-muted text-primary font-medium hover:bg-primary/10 transition">
          ← Retour
        </button>
      </div>
      
      {/* Hero Section */}
      <PageHeroBackground
        image="/images/about-hero.jpg"
        imageAlt="A propos ODG Mining"
        className="mb-8 sm:mb-12"
        imageClassName="object-[center_55%]"
      >
        <div className="w-full text-center">
          <h1 className="odg-hero-title mx-auto">A propos de OGOOUE DIGITAL GOLD</h1>
          <p className="odg-hero-subtitle mx-auto">
            La plateforme de référence pour l'accès transparent et sécurisé aux données du secteur minier gabonais.
          </p>
        </div>
      </PageHeroBackground>

      {/* Mission & Vision */}
      <section className="py-20 bg-gradient-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <SlideIn direction="left" delay={0.2}>
              <Card className="h-full border-2 border-primary/10 shadow-card hover:shadow-elevated transition-all duration-500">
                <CardHeader>
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="p-4 bg-gradient-mining rounded-2xl shadow-glow">
                      <Target className="h-8 w-8 text-primary-foreground" />
                    </div>
                    <CardTitle className="text-3xl">Notre Mission</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-lg text-muted-foreground leading-relaxed">
                    Fournir une plateforme moderne et accessible qui centralise toutes les informations 
                    relatives au secteur minier gabonais. Nous nous engageons à offrir des données 
                    fiables, actualisées et vérifiées grâce à la technologie blockchain, tout en 
                    facilitant l'accès à ces informations pour tous les acteurs du secteur.
                  </p>
                </CardContent>
              </Card>
            </SlideIn>

            <SlideIn direction="right" delay={0.4}>
              <Card className="h-full border-2 border-primary/10 shadow-card hover:shadow-elevated transition-all duration-500">
                <CardHeader>
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="p-4 bg-gradient-accent rounded-2xl shadow-glow">
                      <Eye className="h-8 w-8 text-primary-foreground" />
                    </div>
                    <CardTitle className="text-3xl">Notre Vision</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-lg text-muted-foreground leading-relaxed">
                    Devenir la référence incontournable en Afrique centrale pour la gestion et la 
                    visualisation des données minières. Nous aspirons à transformer le secteur minier 
                    gabonais en un modèle de transparence et d'innovation technologique, contribuant 
                    ainsi au développement durable du pays.
                  </p>
                </CardContent>
              </Card>
            </SlideIn>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-primary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <SlideIn key={stat.label} direction="up" delay={index * 0.1}>
                <div className="text-center">
                  <div className="flex justify-center mb-4">
                    <motion.div
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      className="p-4 bg-primary-foreground/10 rounded-2xl backdrop-blur-sm"
                    >
                      <stat.icon className="h-10 w-10 text-primary-foreground" />
                    </motion.div>
                  </div>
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

      {/* Values Section */}
      <section className="py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeInSection className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold text-primary mb-6">
              Nos Valeurs
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Les principes qui guident notre travail et nos engagements envers nos partenaires
            </p>
          </FadeInSection>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <SlideIn key={value.title} direction="up" delay={index * 0.1}>
                <HoverCard>
                  <Card className="h-full border-2 border-transparent hover:border-primary/20 shadow-card hover:shadow-elevated transition-all duration-500 group">
                    <CardHeader>
                      <motion.div
                        whileHover={{ scale: 1.1, rotate: 360 }}
                        transition={{ duration: 0.6 }}
                        className={`inline-flex p-4 bg-${value.color}/10 rounded-2xl mb-4`}
                      >
                        <value.icon className={`h-10 w-10 text-${value.color}`} />
                      </motion.div>
                      <CardTitle className="text-2xl group-hover:text-primary transition-colors">
                        {value.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="text-base leading-relaxed">
                        {value.description}
                      </CardDescription>
                    </CardContent>
                  </Card>
                </HoverCard>
              </SlideIn>
            ))}
          </div>
        </div>
      </section>

      {/* Company Contact Section */}
      <section className="py-20 bg-gradient-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeInSection className="text-center mb-14">
            <h2 className="text-4xl lg:text-5xl font-bold text-primary mb-6">
              Informations OGOOUE DIGITAL GOLD
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Coordonnées et informations administratives pour contacter ODG.
            </p>
          </FadeInSection>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            {companyDetails.map((item, index) => (
              <SlideIn key={item.label} direction="up" delay={index * 0.1}>
                <Card className="h-full border border-primary/15 shadow-card hover:shadow-elevated transition-all duration-300">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <div className="p-3 rounded-xl bg-primary/10">
                        <item.icon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">{item.label}</p>
                        <p className="text-lg font-semibold text-foreground mt-1">{item.value}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </SlideIn>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border border-primary/15 shadow-card">
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-primary/10">
                    <Mail className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Adresse email</p>
                    <a
                      href="mailto:arianeperlette08@gmail.com"
                      className="text-lg font-semibold text-foreground hover:text-primary transition-colors break-all"
                    >
                      arianeperlette08@gmail.com
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border border-primary/15 shadow-card">
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-primary/10">
                    <Phone className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Numéro de contact</p>
                    <a
                      href="tel:+241077800389"
                      className="text-lg font-semibold text-foreground hover:text-primary transition-colors"
                    >
                      +241 077800389
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-earth">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <FadeInSection>
            <TrendingUp className="h-16 w-16 text-primary-foreground mx-auto mb-6" />
            <h2 className="text-4xl lg:text-5xl font-bold text-primary-foreground mb-6">
              Rejoignez Notre Écosystème
            </h2>
            <p className="text-xl text-primary-foreground/90 mb-8">
              Découvrez comment ODG Mining peut contribuer à vos projets et à la transformation 
              digitale du secteur minier gabonais.
            </p>
            <motion.a
              href="/contact"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="inline-block px-8 py-4 bg-primary-foreground text-primary font-bold rounded-xl shadow-elevated hover:shadow-glow transition-all duration-300"
            >
              Nous Contacter
            </motion.a>
          </FadeInSection>
        </div>
      </section>

      <ODGBot />
    </div>
  );
}

