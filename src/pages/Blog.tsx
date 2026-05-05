import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, Calendar, User, Tag, Search, TrendingUp, Clock, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { ODGBot } from '@/components/chatbox/ODGBot';
import { FadeInSection, SlideIn, HoverCard } from '@/components/animations/AnimatedTitle';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { PageHeroBackground } from '@/components/ui/PageHeroBackground';
import { mockBlogArticles } from '@/lib/mockOperators';
import { BlogCategory } from '@/types';

export default function Blog() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const navigate = useNavigate();

  // Ajout des fonctionnalités Like & Commentaires
  const [likes, setLikes] = useState({});
  type CommentsState = { [postId: string]: string[] };
  type CommentInputsState = { [postId: string]: string };
  type LikesState = { [postId: string]: number };

  const [comments, setComments] = useState<CommentsState>({});
  const [commentInputs, setCommentInputs] = useState<CommentInputsState>({});

  const handleLike = (postId: string) => {
    if (!postId) return;
    setLikes(prev => ({
      ...prev,
      [postId]: (prev?.[postId] || 0) + 1
    }));
  };

  const handleCommentChange = (postId: string, value: string) => {
    if (!postId) return;
    setCommentInputs(prev => ({
      ...prev,
      [postId]: value
    }));
  };

  const handleAddComment = (postId: string) => {
    if (!postId) return;
    const input = commentInputs?.[postId] ?? '';
    if (!input || typeof input !== 'string') return;
    setComments(prev => {
      const current = Array.isArray(prev?.[postId]) ? prev[postId] : [];
      return {
        ...prev,
        [postId]: [...current, input]
      };
    });
    setCommentInputs(prev => ({
      ...prev,
      [postId]: ""
    }));
  };
  const categories = ['all', ...Array.from(new Set(mockBlogArticles.map(post => post.category)))];
  
  const filteredPosts = mockBlogArticles.filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         post.excerpt.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         post.author.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || post.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const featuredPosts = filteredPosts.filter(post => post.featured);
  const regularPosts = filteredPosts.filter(post => !post.featured);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-4">
        <button onClick={() => navigate(-1)} className="mb-4 px-4 py-2 rounded bg-muted text-primary font-medium hover:bg-primary/10 transition">
          ← Retour
        </button>
      </div>
      {/* Hero Section Minimal Gradient */}
            <PageHeroBackground
        image="/images/capture-ecran-2025-08-28-135649.jpg"
        imageAlt="Blog ODG Mining"
        className="mb-8 sm:mb-12"
      >
        <div className="w-full text-center">
          <h1 className="odg-hero-title mx-auto">Blog ODG Mining</h1>
          <p className="odg-hero-subtitle mx-auto">
            Actualités, analyses et perspectives sur le secteur minier gabonais.
          </p>
        </div>
      </PageHeroBackground>

      {/* Search and Filters */}
      <section className="py-8 bg-gradient-subtle border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SlideIn direction="up" delay={0.2}>
            <Card className="border-2 border-primary/10 shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Search className="mr-2 h-5 w-5" />
                  Rechercher un Article
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    placeholder="Titre, auteur, ou contenu..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  <div className="flex flex-wrap gap-2">
                    {categories.map((category) => (
                      <Button
                        key={category}
                        variant={selectedCategory === category ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedCategory(category)}
                        className="text-xs"
                      >
                        {category === 'all' ? 'Tous' : category}
                      </Button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </SlideIn>
        </div>
      </section>

      {/* Featured Posts */}
      {featuredPosts.length > 0 && (
        <section className="py-16 bg-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <FadeInSection className="mb-12">
              <h2 className="text-3xl lg:text-4xl font-bold text-primary mb-2 flex items-center">
                <TrendingUp className="mr-3 h-8 w-8" />
                Articles en Vedette
              </h2>
              <p className="text-muted-foreground">Les publications les plus importantes du moment</p>
            </FadeInSection>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {featuredPosts.map((post, index) => (
                <SlideIn key={post.id} direction="up" delay={index * 0.1}>
                  <HoverCard>
                    <Card className="h-full border-2 border-transparent hover:border-primary/20 shadow-card hover:shadow-elevated transition-all duration-500 group cursor-pointer">
                      <Link to={`/blog/${post.slug}`} className="block h-full">
                        <div className="aspect-video bg-gradient-mining rounded-t-xl flex items-center justify-center overflow-hidden">
                          <img
                            src={post.image}
                            alt={post.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <CardHeader>
                          <div className="flex items-center justify-between mb-3">
                            <Badge className="bg-mining-gold/20 text-mining-gold hover:bg-mining-gold/30">
                              {post.category}
                            </Badge>
                            <div className="flex items-center text-sm text-muted-foreground">
                              <Clock className="w-4 h-4 mr-1" />
                              {post.readTime} min
                            </div>
                          </div>
                          <CardTitle className="text-2xl group-hover:text-primary transition-colors line-clamp-2">
                            {post.title}
                          </CardTitle>
                          <CardDescription className="text-base line-clamp-3">
                            {post.excerpt}
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="flex items-center justify-between pt-4 border-t border-border">
                            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                              <User className="w-4 h-4" />
                              <span>{post.author}</span>
                            </div>
                            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                              <Calendar className="w-4 h-4" />
                              <span>{new Date(post.publishDate).toLocaleDateString('fr-FR')}</span>
                            </div>
                          </div>
                        {/* Like & Commentaires - Ajouté sans modifier le code existant */}
                        <div className="flex items-center gap-4 mt-4 px-6 pb-4">
                          <button
                            className="flex items-center gap-1 px-3 py-1 rounded-full bg-primary/10 hover:bg-primary/20 text-primary text-sm font-medium transition"
                            onClick={e => { e.preventDefault(); handleLike(post.id); }}
                            aria-label="Liker l'article"
                          >
                            👍 Like ({likes[post.id] || 0})
                          </button>
                          <div className="flex-1">
                            <form
                              className="flex gap-2"
                              onSubmit={e => { e.preventDefault(); handleAddComment(post.id); }}
                            >
                              <input
                                type="text"
                                placeholder="Ajouter un commentaire..."
                                className="flex-1 px-2 py-1 border rounded focus:outline-none focus:ring-2 focus:ring-primary/30 text-xs"
                                value={commentInputs?.[post?.id] || ""}
                                onChange={e => handleCommentChange(post?.id, e.target.value)}
                              />
                              <button
                                type="submit"
                                className="px-2 py-1 rounded bg-primary text-white text-xs hover:bg-primary/90 transition"
                              >
                                Envoyer
                              </button>
                            </form>
                            <div className="mt-2 space-y-1 text-xs">
                              {(comments?.[post?.id] || []).map((c, i) => (
                                <div key={i} className="bg-muted px-2 py-1 rounded">
                                  {c}
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                      </Link>
                    </Card>
                  </HoverCard>
                </SlideIn>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Regular Posts */}
      <section className="py-16 bg-gradient-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeInSection className="mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-primary mb-2">
              Tous les Articles
            </h2>
            <p className="text-muted-foreground">{regularPosts.length} article(s) disponible(s)</p>
          </FadeInSection>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {regularPosts.map((post, index) => (
              <SlideIn key={post.id} direction="up" delay={index * 0.1}>
                <HoverCard>
                  <Card className="h-full border-2 border-transparent hover:border-primary/20 shadow-card hover:shadow-elevated transition-all duration-500 group cursor-pointer">
                    <Link to={`/blog/${post.slug}`} className="block h-full">
                      <div className="aspect-video bg-gradient-hero rounded-t-xl flex items-center justify-center overflow-hidden">
                        <img
                          src={post.image}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <CardHeader>
                        <div className="flex items-center justify-between mb-3">
                          <Badge variant="outline" className="text-xs">
                            {post.category}
                          </Badge>
                          <div className="flex items-center text-xs text-muted-foreground">
                            <Clock className="w-3 h-3 mr-1" />
                            {post.readTime} min
                          </div>
                        </div>
                        <CardTitle className="text-xl group-hover:text-primary transition-colors line-clamp-2">
                          {post.title}
                        </CardTitle>
                        <CardDescription className="text-sm line-clamp-3">
                          {post.excerpt}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex flex-col space-y-2 pt-4 border-t border-border text-xs text-muted-foreground">
                          <div className="flex items-center space-x-2">
                            <User className="w-3 h-3" />
                            <span>{post.author}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Calendar className="w-3 h-3" />
                            <span>{new Date(post.publishDate).toLocaleDateString('fr-FR')}</span>
                          </div>
                        </div>
                      {/* Like & Commentaires - Ajouté sans modifier le code existant */}
                      <div className="flex items-center gap-4 mt-4 px-6 pb-4">
                        <button
                          className="flex items-center gap-1 px-3 py-1 rounded-full bg-primary/10 hover:bg-primary/20 text-primary text-sm font-medium transition"
                          onClick={e => { e.preventDefault(); handleLike(post.id); }}
                          aria-label="Liker l'article"
                        >
                          👍 Like ({likes[post.id] || 0})
                        </button>
                        <div className="flex-1">
                          <form
                            className="flex gap-2"
                            onSubmit={e => { e.preventDefault(); handleAddComment(post.id); }}
                          >
                            <input
                              type="text"
                              placeholder="Ajouter un commentaire..."
                              className="flex-1 px-2 py-1 border rounded focus:outline-none focus:ring-2 focus:ring-primary/30 text-xs"
                              value={commentInputs?.[post?.id] || ""}
                              onChange={e => handleCommentChange(post?.id, e.target.value)}
                            />
                            <button
                              type="submit"
                              className="px-2 py-1 rounded bg-primary text-white text-xs hover:bg-primary/90 transition"
                            >
                              Envoyer
                            </button>
                          </form>
                          <div className="mt-2 space-y-1 text-xs">
                            {(comments?.[post?.id] || []).map((c, i) => (
                              <div key={i} className="bg-muted px-2 py-1 rounded">
                                {c}
                              </div>
                            ))}
                          </div>
                        </div>
                        </div>
                      </CardContent>
                      </Link>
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
