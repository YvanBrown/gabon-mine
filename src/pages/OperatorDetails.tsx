import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Briefcase,
  Calendar,
  Globe,
  Mail,
  MapPin,
  Phone,
  Users,
} from "lucide-react";

import { Navbar } from "@/components/layout/Navbar";
import { FadeInSection, SlideIn } from "@/components/animations/AnimatedTitle";
import { BackButton } from "@/components/navigation/BackButton";
import { CommodityTag } from "@/components/operators/CommodityTag";
import { MapView } from "@/components/operators/MapView";
import { mockOperators } from "@/lib/mockOperators";
import { operatorStatusBadgeClasses } from "@/lib/operators";
import {
  useOperatorsData,
} from "@/hooks/useMiningBackend";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function OperatorDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { data: operatorsData, isLoading } = useOperatorsData();

  const operators = operatorsData?.items ?? mockOperators;
  const operator = operators.find((op) => op.id === id);

  const [selectedCommodityId, setSelectedCommodityId] = useState("");

  useEffect(() => {
    if (!operator) return;
    if (!selectedCommodityId && operator.commodities.length > 0) {
      setSelectedCommodityId(operator.commodities[0].id);
    }
  }, [operator, selectedCommodityId]);

  if (!operator && isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
          <p className="text-muted-foreground">
            Chargement des donnees operateur...
          </p>
        </div>
      </div>
    );
  }

  if (!operator) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
          <h1 className="text-2xl font-bold text-primary mb-4">
            Operateur non trouve
          </h1>
          <Button asChild>
            <Link to="/operators">Retour aux operateurs</Link>
          </Button>
        </div>
      </div>
    );
  }

  const selectedCommodity =
    operator.commodities.find((item) => item.id === selectedCommodityId) ??
    operator.commodities[0];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-4">
        <BackButton className="mb-4" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {operator.image && (
          <FadeInSection className="mb-8 rounded-lg overflow-hidden h-64 sm:h-80">
            <img
              src={operator.image}
              alt={operator.name}
              className="w-full h-full object-cover"
            />
          </FadeInSection>
        )}

        <FadeInSection delay={0.1} className="mb-8">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-primary mb-2">
                {operator.name}
              </h1>
              <p className="text-muted-foreground text-lg">{operator.description}</p>
            </div>
            <Badge
              className={`${operatorStatusBadgeClasses[operator.status]} border-0 h-fit`}
            >
              {operator.status}
            </Badge>
          </div>
        </FadeInSection>

        <SlideIn
          delay={0.2}
          direction="up"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
        >
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Annee de fondation
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{operator.foundedYear}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Siege social
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm">{operator.headquarters}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Users className="h-4 w-4" />
                Employes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{operator.employees}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Briefcase className="h-4 w-4" />
                Type
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm font-medium">{operator.type}</p>
            </CardContent>
          </Card>
        </SlideIn>

        <SlideIn delay={0.3} direction="left" className="mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Coordonnees</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {operator.email && (
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-primary" />
                  <a href={`mailto:${operator.email}`} className="hover:underline">
                    {operator.email}
                  </a>
                </div>
              )}
              {operator.phone && (
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-primary" />
                  <a href={`tel:${operator.phone}`} className="hover:underline">
                    {operator.phone}
                  </a>
                </div>
              )}
              {operator.website && (
                <div className="flex items-center gap-3">
                  <Globe className="h-5 w-5 text-primary" />
                  <a
                    href={`https://${operator.website}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    {operator.website}
                  </a>
                </div>
              )}
            </CardContent>
          </Card>
        </SlideIn>

        <SlideIn delay={0.4} direction="right" className="mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Commodites</CardTitle>
              <CardDescription>Types de minerais exploites</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {operator.commodities.map((commodity) => (
                  <div
                    key={commodity.id}
                    className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                  >
                    <div className="flex-1">
                      <CommodityTag commodity={commodity} showProduction />
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">{commodity.percentage}%</p>
                      <p className="text-xs text-muted-foreground">
                        de la production
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </SlideIn>

        <SlideIn delay={0.5} direction="up" className="mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Permis Miniers</CardTitle>
              <CardDescription>Permis actifs et leurs details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {operator.permits.map((permit) => (
                <div key={permit.id} className="p-4 border rounded-lg space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">{permit.id}</h4>
                    <Badge variant="secondary">{permit.type}</Badge>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm">
                    <div>
                      <p className="text-muted-foreground">Region</p>
                      <p className="font-medium">{permit.region}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Zone</p>
                      <p className="font-medium">{permit.area} km²</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Validite</p>
                      <p className="font-medium">{permit.expiryDate}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Statut</p>
                      <p className="font-medium">{permit.status}</p>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </SlideIn>

        <SlideIn delay={0.6} direction="up" className="mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Localisation des Permis</CardTitle>
              <CardDescription>Voir sur le geoportail</CardDescription>
            </CardHeader>
            <CardContent>
              <MapView permit={operator.permits[0]} height="500px" />
              <Button asChild className="w-full mt-4">
                <Link to={`/map?operator=${operator.id}`}>
                  Voir sur le Geoportail complet
                </Link>
              </Button>
            </CardContent>
          </Card>
        </SlideIn>
      </div>
    </div>
  );
}
