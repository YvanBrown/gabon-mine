import ReactionPicker from '@/components/ui/ReactionPicker';
import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { FadeInSection } from '@/components/animations/AnimatedTitle';
import { mockBlogArticles } from '@/lib/mockOperators';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { ODGBot } from '@/components/chatbox/ODGBot';
import { User, Tag, Award } from 'lucide-react';

function CommentItem({
  articleId,
  index,
  content,
  reactions,
  onReact,
}: {
  articleId: string;
  index: number;
  content: string;
  reactions: Record<string, number>;
  onReact: (commentKey: string, emoji: string) => void;
}) {
  const commentKey = `${articleId}_${index}`;
  const [showPicker, setShowPicker] = React.useState(false);
  const timeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleMouseEnter = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setShowPicker(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => setShowPicker(false), 180);
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-secondary/35 px-4 py-3 text-sm text-foreground shadow-card">
      <div className="leading-7 text-[15px]">{content}</div>

      <div
        className="relative inline-block mt-3"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <button
          className="rounded-full bg-primary/12 px-3 py-1.5 text-xs font-medium text-primary transition hover:bg-primary/20"
          type="button"
        >
          ?? Réagir
        </button>

        {showPicker && (
          <div className="z-50">
            <ReactionPicker
              onSelect={(emoji) => {
                onReact(commentKey, emoji);
                setShowPicker(false);
              }}
            />
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {Object.entries(reactions).map(([emoji, count]) => (
          <span
            key={emoji}
            className="rounded-full border border-white/12 bg-background/70 px-3 py-1 text-sm shadow-sm"
          >
            {emoji} {count}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function BlogArticlePage() {
  const { slug } = useParams<{ slug: string }>();
  const article = mockBlogArticles.find((art) => art.slug === slug);
  const navigate = useNavigate();

  const [likes, setLikes] = React.useState<Record<string, number>>(() => {
    if (typeof window !== 'undefined') {
      try {
        return JSON.parse(window.localStorage.getItem('likes') || '{}');
      } catch {
        return {};
      }
    }
    return {};
  });

  const [comments, setComments] = React.useState<Record<string, string[]>>(() => {
    if (typeof window !== 'undefined') {
      try {
        return JSON.parse(window.localStorage.getItem('comments') || '{}');
      } catch {
        return {};
      }
    }
    return {};
  });

  const [reactions, setReactions] = React.useState<Record<string, Record<string, number>>>({});
  const [commentInput, setCommentInput] = React.useState('');
  const commentsSectionRef = React.useRef<HTMLDivElement | null>(null);

  const handleReaction = (commentKey: string, emoji: string) => {
    setReactions((prev) => ({
      ...prev,
      [commentKey]: {
        ...(prev[commentKey] || {}),
        [emoji]: (prev[commentKey]?.[emoji] || 0) + 1,
      },
    }));
  };

  const handleLike = (postId: string) => {
    const updatedLikes = {
      ...likes,
      [postId]: (likes[postId] || 0) + 1,
    };

    setLikes(updatedLikes);
    localStorage.setItem('likes', JSON.stringify(updatedLikes));
  };

  const handleAddComment = (postId: string) => {
    const trimmedComment = commentInput.trim();
    if (!trimmedComment) {
      return;
    }

    const updatedComments = {
      ...comments,
      [postId]: [...(comments[postId] || []), trimmedComment],
    };

    setComments(updatedComments);
    localStorage.setItem('comments', JSON.stringify(updatedComments));
    setCommentInput('');

    requestAnimationFrame(() => {
      commentsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  if (!article) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
          <h1 className="text-2xl font-bold text-primary mb-4">Article non trouvé</h1>
          <Button asChild>
            <Link to="/blog">Retour au blog</Link>
          </Button>
        </div>
      </div>
    );
  }

  const relatedArticles = mockBlogArticles
    .filter((art) => art.id !== article.id && art.category === article.category)
    .slice(0, 3);

  return (
    <div>
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-4">
        <button
          onClick={() => navigate(-1)}
          className="mb-4 rounded-xl bg-muted px-4 py-2 font-medium text-primary transition hover:bg-primary/10"
        >
          ? Retour
        </button>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {article.image && (
          <FadeInSection>
            <img src={article.image} alt={article.title} className="w-full h-full object-cover rounded-2xl" />
          </FadeInSection>
        )}

        <FadeInSection delay={0.1} className="mb-8">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2 items-center">
              <Badge className="bg-mining-gold/20 text-mining-gold hover:bg-mining-gold/30">
                {article.category}
              </Badge>
            </div>

            <h1 className="text-4xl sm:text-5xl font-bold text-primary leading-tight">
              {article.title}
            </h1>

            <p className="text-lg text-muted-foreground">{article.excerpt}</p>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pt-4 border-t">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-mining rounded-full flex items-center justify-center">
                  <User className="h-6 w-6 text-primary-foreground" />
                </div>
                <div>
                  <p className="font-medium text-sm">{article.author}</p>
                  <p className="text-xs text-muted-foreground">Auteur</p>
                </div>
              </div>

              <div className="flex items-center gap-3 sm:ml-auto">
                <div className="text-right">
                  <p className="font-medium text-sm">
                    {new Date(article.publishDate).toLocaleDateString('fr-FR', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                  <p className="text-xs text-muted-foreground">Date de publication</p>
                </div>
              </div>
            </div>
          </div>
        </FadeInSection>

        <FadeInSection delay={0.2} className="mb-12">
          <Card className="border-2">
            <CardContent className="prose prose-sm sm:prose-base dark:prose-invert max-w-none pt-6">
              <div className="space-y-6">
                {article.content.split('\n\n').map((paragraph, index) => {
                  if (paragraph.startsWith('#')) {
                    const level = paragraph.match(/^#+/)?.[0].length || 2;
                    const text = paragraph.replace(/^#+\s/, '');
                    const HeadingTag = `h${level}` as keyof JSX.IntrinsicElements;

                    const getHeadingClass = (headingLevel: number) => {
                      switch (headingLevel) {
                        case 1:
                          return 'text-3xl mt-8 mb-4';
                        case 2:
                          return 'text-2xl mt-6 mb-3';
                        default:
                          return 'text-xl mt-4 mb-2';
                      }
                    };

                    return (
                      <HeadingTag
                        key={index}
                        className={`font-bold text-primary ${getHeadingClass(level)}`}
                      >
                        {text}
                      </HeadingTag>
                    );
                  }

                  if (paragraph.startsWith('-')) {
                    return (
                      <ul key={index} className="list-disc list-inside space-y-2 text-muted-foreground">
                        {paragraph.split('\n').map((item, itemIndex) => (
                          <li key={itemIndex} className="ml-2">
                            {item.replace(/^-\s/, '')}
                          </li>
                        ))}
                      </ul>
                    );
                  }

                  if (paragraph.startsWith('1.')) {
                    return (
                      <ol key={index} className="list-decimal list-inside space-y-2 text-muted-foreground">
                        {paragraph.split('\n').map((item, itemIndex) => (
                          <li key={itemIndex} className="ml-2">
                            {item.replace(/^[\d]\.\s/, '')}
                          </li>
                        ))}
                      </ol>
                    );
                  }

                  return (
                    <p key={index} className="text-muted-foreground leading-relaxed text-justify">
                      {paragraph}
                    </p>
                  );
                })}
              </div>

              <div ref={commentsSectionRef} className="mt-8 flex flex-col gap-4 scroll-mt-28">
                <button
                  className="flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 hover:bg-primary/20 text-primary text-base font-medium w-fit transition"
                  onClick={() => handleLike(article.id)}
                  aria-label="Liker l'article"
                >
                  ?? Like ({likes[article.id] || 0})
                </button>

                <form
                  className="flex flex-col sm:flex-row gap-3 items-start"
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleAddComment(article.id);
                  }}
                >
                  <Textarea
                    placeholder="Ajouter un commentaire..."
                    className="min-h-[120px] flex-1 text-base leading-7 font-medium text-foreground placeholder:text-muted-foreground/80 bg-secondary/45 border-white/10 rounded-2xl px-4 py-3 shadow-inner focus-visible:ring-primary/50"
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                  />
                  <Button type="submit" className="w-full sm:w-auto sm:self-end">
                    Envoyer
                  </Button>
                </form>

                <div className="mt-2 space-y-2 text-sm">
                  {(comments[article.id] || []).map((comment, index) => (
                    <CommentItem
                      key={`${article.id}_${index}`}
                      articleId={article.id}
                      index={index}
                      content={comment}
                      reactions={reactions[`${article.id}_${index}`] || {}}
                      onReact={handleReaction}
                    />
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </FadeInSection>

        {article.tags.length > 0 && (
          <FadeInSection delay={0.3} className="mb-12 pb-8 border-b">
            <div className="flex flex-wrap gap-2 items-center">
              <Tag className="h-5 w-5 text-muted-foreground" />
              {article.tags.map((tag) => (
                <Badge key={tag} variant="outline">
                  {tag}
                </Badge>
              ))}
            </div>
          </FadeInSection>
        )}

        {relatedArticles.length > 0 && (
          <FadeInSection delay={0.4} className="mt-12">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-primary mb-2">Articles connexes</h2>
              <p className="text-muted-foreground">Découvrez d'autres articles sur le même sujet</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedArticles.map((relatedArticle) => (
                <Card key={relatedArticle.id} className="hover:shadow-lg transition-shadow">
                  <Link to={`/blog/${relatedArticle.slug}`} className="block h-full">
                    <div className="aspect-video bg-gradient-mining rounded-t-lg overflow-hidden">
                      <img
                        src={relatedArticle.image}
                        alt={relatedArticle.title}
                        className="w-full h-full object-cover hover:scale-105 transition-transform"
                      />
                    </div>
                    <CardHeader>
                      <Badge variant="outline" className="w-fit text-xs mb-2">
                        {relatedArticle.category}
                      </Badge>
                      <CardTitle className="text-lg line-clamp-2">{relatedArticle.title}</CardTitle>
                      <CardDescription className="line-clamp-2">
                        {relatedArticle.excerpt}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-xs text-muted-foreground">
                        {relatedArticle.readTime} min de lecture
                      </p>
                    </CardContent>
                  </Link>
                </Card>
              ))}
            </div>
          </FadeInSection>
        )}

        <FadeInSection delay={0.5} className="mt-16 pt-12 border-t text-center">
          <h3 className="text-2xl font-bold text-primary mb-4">Vous avez des questions ?</h3>
          <p className="text-muted-foreground mb-6">
            Contactez-nous ou consultez notre FAQ pour plus d'informations
          </p>
          <div className="flex gap-4 justify-center">
            <Button asChild>
              <Link to="/contact">Nous contacter</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/faq">Consulter la FAQ</Link>
            </Button>
          </div>
        </FadeInSection>
      </div>

      <ODGBot />
    </div>
  );
}
