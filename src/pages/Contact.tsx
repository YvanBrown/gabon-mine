import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Phone, MapPin, Send, MessageSquare, Facebook, Linkedin } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { FadeInSection, SlideIn } from "@/components/animations/AnimatedTitle";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { getContactSubmissionErrorMessage, submitContactRequest } from "@/lib/api/contact";

export default function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await submitContactRequest({
        name: formData.name.trim(),
        email: formData.email.trim(),
        subject: formData.subject.trim(),
        message: formData.message.trim(),
      });

      toast({
        title: "Message envoyé",
        description: response.requestId
          ? `Votre demande a été enregistrée (ref: ${response.requestId}).`
          : "Nous vous répondrons dans les plus brefs délais.",
      });

      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch (error) {
      toast({
        title: "Envoi impossible",
        description: getContactSubmissionErrorMessage(error),
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const contactInfo = [
    {
      icon: Mail,
      title: "Email",
      value: "contact.ogoouedigitalgold@gmail.com",
      description: "Écrivez-nous pour toute question",
    },
    {
      icon: Phone,
      title: "Téléphone",
      value: "+241 66 48 43 41 / +241 76 36 47 59",
      description: "Du lundi au vendredi, 8h-17h",
    },
    {
      icon: MapPin,
      title: "Adresse",
      value: "Charbonnages Ondongo",
      description: "Après l'école conventionnée",
    },
  ];

  const socialLinks = [
    {
      icon: Facebook,
      name: "Facebook",
      url: "#",
    },
    {
      icon: Linkedin,
      name: "LinkedIn",
      url: "#",
    },
  ];

  return (
    <div>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-4">
        <button
          onClick={() => navigate(-1)}
          className="mb-4 px-4 py-2 rounded bg-muted text-primary font-medium hover:bg-primary/10 transition"
        >
          {"<- Retour"}
        </button>
      </div>
      <FadeInSection>
        <div className="text-center mb-8 sm:mb-12">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-primary mb-3 sm:mb-4">
            Contactez-Nous
          </h1>
          <p className="text-base sm:text-lg lg:text-xl text-muted-foreground max-w-3xl mx-auto px-2">
            Notre équipe est à votre disposition pour répondre à vos questions sur la plateforme
            ODG Mining et les données minières du Gabon.
          </p>
        </div>
      </FadeInSection>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        <SlideIn direction="left" delay={0.2}>
          <div className="space-y-4 sm:space-y-6 lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MessageSquare className="mr-2 h-5 w-5" />
                  Informations de Contact
                </CardTitle>
                <CardDescription>Plusieurs moyens de nous joindre</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {contactInfo.map((info, index) => (
                  <motion.div
                    key={info.title}
                    className="flex items-start space-x-4"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + index * 0.1 }}
                  >
                    <div className="p-3 bg-primary/10 rounded-lg flex-shrink-0">
                      <info.icon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-sm">{info.title}</h3>
                      <p className="text-primary font-medium break-words text-sm">{info.value}</p>
                      <p className="text-xs text-muted-foreground mt-1">{info.description}</p>
                    </div>
                  </motion.div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Réseaux Sociaux</CardTitle>
                <CardDescription>Suivez-nous sur nos réseaux</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {socialLinks.map((social) => (
                  <a
                    key={social.name}
                    href={social.url}
                    className="flex items-center space-x-3 p-3 rounded-lg border border-border hover:bg-muted transition-colors"
                  >
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <social.icon className="h-5 w-5 text-primary" />
                    </div>
                    <span className="font-medium text-sm">{social.name}</span>
                  </a>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Assistance ODGBot</CardTitle>
                <CardDescription>Besoin d'aide immédiate ?</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Notre assistant virtuel ODGBot est disponible 24h/24 pour répondre à vos
                  questions courantes.
                </p>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    toast({
                      title: "ODGBot",
                      description: "Le chatbot est disponible en bas à droite de votre écran.",
                    });
                  }}
                >
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Ouvrir ODGBot
                </Button>
              </CardContent>
            </Card>
          </div>
        </SlideIn>

        <SlideIn direction="right" delay={0.4}>
          <Card className="lg:col-span-2 mt-6 lg:mt-0">
            <CardHeader>
              <CardTitle className="flex items-center text-base sm:text-lg">
                <Send className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
                Formulaire de Contact
              </CardTitle>
              <CardDescription>Envoyez-nous un message detaille</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nom complet</Label>
                    <Input
                      id="name"
                      name="name"
                      type="text"
                      placeholder="Votre nom"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="votre@email.com"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subject">Sujet</Label>
                  <Input
                    id="subject"
                    name="subject"
                    type="text"
                    placeholder="Objet de votre message"
                    value={formData.subject}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message">Message</Label>
                  <Textarea
                    id="message"
                    name="message"
                    placeholder="DÉcrivez votre demande en détail..."
                    rows={6}
                    value={formData.message}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button type="submit" className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <motion.div
                        className="flex items-center"
                        animate={{ opacity: [1, 0.5, 1] }}
                        transition={{ repeat: Infinity, duration: 1 }}
                      >
                        Envoi en cours...
                      </motion.div>
                    ) : (
                      <>
                        <Send className="mr-2 h-4 w-4" />
                        Envoyer le Message
                      </>
                    )}
                  </Button>
                </motion.div>
              </form>
            </CardContent>
          </Card>
        </SlideIn>
      </div>

      <SlideIn direction="up" delay={0.6}>
        <Card className="mt-12">
          <CardContent className="text-center py-8">
            <h3 className="text-lg font-medium mb-2">Questions Fréquentes</h3>
            <p className="text-muted-foreground mb-4">
              Consultez notre FAQ pour trouver rapidement des réponses aux questions les plus
              courantes.
            </p>
            <Button variant="outline" asChild>
              <a href="/faq">Consulter la FAQ</a>
            </Button>
          </CardContent>
        </Card>
      </SlideIn>
    </div>
  );
}
