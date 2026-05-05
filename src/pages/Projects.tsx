import { useState } from 'react';
import { motion } from 'framer-motion';
import { Briefcase, MapPin, Calendar, TrendingUp, Filter, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { ODGBot } from '@/components/chatbox/ODGBot';
import { FadeInSection, SlideIn, HoverCard } from '@/components/animations/AnimatedTitle';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PageHeroBackground } from '@/components/ui/PageHeroBackground';
import { useNavigate } from 'react-router-dom';

const projects = [
  {
    id: 1,
    name: 'Mandjibe Sud',
    type: 'Or',
    location: 'Ogooué-Ivindo',
    status: 'exploration',
    progress: 40,
    investment: '€180M',
    startDate: '2024',
    description: 'Exploration et développement du gisement aurifère de Mandjibe Sud, situé dans la province de l\'Ogooué-Ivindo.',
    highlights: ['Campagne de forage', 'Études géochimiques', 'Potentiel aurifère confirmé']
  },
  {
    id: 2,
    name: 'Mandjibe Nord',
    type: 'Or',
    location: 'Ogooué-Ivindo',
    status: 'exploration',
    progress: 35,
    investment: '€150M',
    startDate: '2024',
    description: 'Zone d\'exploration aurifère complémentaire au projet Mandjibe Sud, avec des indices minéralisés prometteurs.',
    highlights: ['Prospection avancée', 'Analyse géologique', 'Échantillonnage en cours']
  },
  {
    id: 3,
    name: 'Gisement de sable de Kougouleu',
    type: 'Sable',
    location: 'Estuaire',
    status: 'active',
    progress: 70,
    investment: '€25M',
    startDate: '2023',
    description: 'Exploitation du gisement de sable de Kougouleu pour approvisionner les projets de construction et d\'infrastructure au Gabon.',
    highlights: ['Production en cours', 'Approvisionnement BTP', 'Réhabilitation progressive']
  },
  {
    id: 4,
    name: 'Mvinvi',
    type: 'Or',
    location: 'Woleu-Ntem',
    status: 'exploration',
    progress: 25,
    investment: '€120M',
    startDate: '2025',
    description: 'Projet d\'exploration aurifère dans la zone de Mvinvi, province du Woleu-Ntem, avec des résultats préliminaires encourageants.',
    highlights: ['Études préliminaires', 'Cartographie géologique', 'Engagement communautaire']
  }
];

export default function Projects() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const navigate = useNavigate();

  const statuses = ['all', 'active', 'exploration', 'planning'];
  const statusLabels = {
    all: 'Tous',
    active: 'En cours',
    exploration: 'Exploration',
    planning: 'Planification'
  };

  const filteredProjects = projects.filter(project => {
    const matchesSearch = project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         project.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         project.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === 'all' || project.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-mining-emerald/20 text-mining-emerald hover:bg-mining-emerald/30">En cours</Badge>;
      case 'exploration':
        return <Badge className="bg-mining-diamond/20 text-mining-diamond hover:bg-mining-diamond/30">Exploration</Badge>;
      case 'planning':
        return <Badge className="bg-mining-copper/20 text-mining-copper hover:bg-mining-copper/30">Planification</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="w-5 h-5 text-mining-emerald" />;
      case 'exploration':
        return <Clock className="w-5 h-5 text-mining-diamond" />;
      case 'planning':
        return <AlertCircle className="w-5 h-5 text-mining-copper" />;
      default:
        return null;
    }
  };

  return (
    <div>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-4">
        <button onClick={() => navigate(-1)} className="mb-4 px-4 py-2 rounded bg-muted text-primary font-medium hover:bg-primary/10 transition">
          ← Retour
        </button>
      </div>
      {/* Hero Section */}
            <PageHeroBackground
        image="/images/hero-accueil-mining.jpg"
        imageAlt="Projets miniers au Gabon"
      >
        <div className="w-full text-center">
          <FadeInSection>
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="mx-auto mb-6 inline-flex rounded-3xl border border-white/20 bg-white/10 p-5 backdrop-blur-sm"
            >
              <Briefcase className="h-16 w-16 text-[#F2F4F8]" />
            </motion.div>
            <h1 className="odg-hero-title mx-auto">Nos Projets Miniers</h1>
            <p className="odg-hero-subtitle mx-auto">
              Découvrez l'ensemble de nos projets miniers en cours et futurs sur le territoire gabonais.
            </p>
          </FadeInSection>
        </div>
      </PageHeroBackground>

      {/* Filters */}
      <section className="py-8 bg-gradient-subtle border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SlideIn direction="up" delay={0.2}>
            <Card className="border-2 border-primary/10 shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Filter className="mr-2 h-5 w-5" />
                  Filtres et Recherche
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Rechercher</label>
                    <Input
                      placeholder="Nom, type, ou localisation..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Statut</label>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                      {statuses.map((status) => (
                        <Button
                          key={status}
                          variant={selectedStatus === status ? "default" : "outline"}
                          size="sm"
                          onClick={() => setSelectedStatus(status)}
                          className="text-xs"
                        >
                          {statusLabels[status as keyof typeof statusLabels]}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </SlideIn>
        </div>
      </section>

      {/* Projects Grid */}
      <section className="py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <p className="text-muted-foreground">
              <span className="font-medium text-primary">{filteredProjects.length}</span> projet(s) trouvé(s)
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProjects.map((project, index) => (
              <SlideIn key={project.id} direction="up" delay={index * 0.1}>
                <HoverCard>
                  <Card className="h-full border-2 border-transparent hover:border-primary/20 shadow-card hover:shadow-elevated transition-all duration-500 group">
                    <CardHeader>
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          {getStatusIcon(project.status)}
                          <Badge variant="outline" className="text-xs">{project.type}</Badge>
                        </div>
                        {getStatusBadge(project.status)}
                      </div>
                      <CardTitle className="text-2xl group-hover:text-primary transition-colors">
                        {project.name}
                      </CardTitle>
                      <CardDescription className="text-base">
                        {project.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {/* Progress Bar */}
                        <div>
                          <div className="flex justify-between text-sm mb-2">
                            <span className="text-muted-foreground">Progression</span>
                            <span className="font-medium text-primary">{project.progress}%</span>
                          </div>
                          <div className="h-2 bg-muted rounded-full overflow-hidden">
                            <motion.div
                              className="h-full bg-gradient-mining rounded-full"
                              initial={{ width: 0 }}
                              whileInView={{ width: `${project.progress}%` }}
                              viewport={{ once: true }}
                              transition={{ duration: 1, ease: 'easeOut' }}
                            />
                          </div>
                        </div>

                        {/* Details */}
                        <div className="space-y-2">
                          <div className="flex items-center text-sm">
                            <MapPin className="w-4 h-4 mr-2 text-muted-foreground" />
                            <span className="text-muted-foreground">Localisation:</span>
                            <span className="ml-2 font-medium">{project.location}</span>
                          </div>
                          <div className="flex items-center text-sm">
                            <TrendingUp className="w-4 h-4 mr-2 text-muted-foreground" />
                            <span className="text-muted-foreground">Investissement:</span>
                            <span className="ml-2 font-medium text-mining-gold">{project.investment}</span>
                          </div>
                          <div className="flex items-center text-sm">
                            <Calendar className="w-4 h-4 mr-2 text-muted-foreground" />
                            <span className="text-muted-foreground">Début:</span>
                            <span className="ml-2 font-medium">{project.startDate}</span>
                          </div>
                        </div>

                        {/* Highlights */}
                        <div className="pt-4 border-t border-border">
                          <p className="text-xs font-medium text-muted-foreground mb-2">Points clés :</p>
                          <div className="space-y-1">
                            {project.highlights.map((highlight, idx) => (
                              <div key={idx} className="flex items-center space-x-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-gradient-mining"></div>
                                <span className="text-xs text-muted-foreground">{highlight}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </HoverCard>
              </SlideIn>
            ))}
          </div>
        </div>
      </section>

      <ODGBot />
    </div>
  );
}