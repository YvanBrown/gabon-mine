import { Navbar } from '@/components/layout/Navbar';
import { Link } from 'react-router-dom';
import { PageHeroBackground } from '@/components/ui/PageHeroBackground';

export default function Accueil() {
  return (
    <>
      <Navbar />
            <PageHeroBackground
        image="/images/capture-ecran-2025-08-28-135649.jpg"
        imageAlt="Vue aérienne secteur minier Gabon"
        className="mb-8"
      >
        <div className="w-full text-center">
          <h1 className="odg-hero-title mx-auto mb-6">Bienvenue sur ODG Mining</h1>
          <p className="odg-hero-subtitle mx-auto mb-8">
            Plateforme d'exploration, d'analyse et de suivi du secteur minier gabonais :
            opérateurs, permis, blockchain, actualités et plus encore.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/blog"
              className="px-6 py-3 rounded bg-primary text-white font-semibold hover:bg-primary/90 hover:scale-105 shadow-lg transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-white/80"
            >
              Voir le Blog
            </Link>
            <Link
              to="/operators"
              className="px-6 py-3 rounded bg-secondary text-primary font-semibold hover:bg-secondary/80 hover:scale-105 shadow-lg transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-white/80"
            >
              Voir les Operateurs
            </Link>
            <Link
              to="/map"
              className="px-6 py-3 rounded bg-mining-gold text-white font-semibold hover:bg-mining-gold/80 hover:scale-105 shadow-lg transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-white/80"
            >
              Carte Miniere
            </Link>
          </div>
        </div>
      </PageHeroBackground>
    </>
  );
}
