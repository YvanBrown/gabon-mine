import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  ArrowRightLeft,
  BarChart3,
  Blocks,
  Calendar,
  Coins,
  Layers,
  RefreshCw,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  useCreateBlockchainTransaction,
  useTransactionsData,
} from "@/hooks/useMiningBackend";

const tokenFeatures = [
  {
    icon: Coins,
    title: "Jetons d'actifs miniers",
    description:
      "Chaque lot de production est represente par un jeton unique sur la blockchain, garantissant l'authenticite et la propriete de la ressource extraite.",
  },
  {
    icon: Layers,
    title: "Fractionnement",
    description:
      "Les actifs miniers peuvent etre fractionnes en parts numeriques, ouvrant l'acces a de nouveaux investisseurs et partenaires.",
  },
  {
    icon: BarChart3,
    title: "Valorisation en temps reel",
    description:
      "La valeur des jetons est indexee sur les cours des matieres premieres, permettant une evaluation transparente et actualisee.",
  },
];

const tokenProcess = [
  {
    step: "1",
    title: "Creation du jeton",
    description:
      "Un jeton numerique est emis pour chaque lot de ressource extraite. Il contient les metadonnees : type de minerai, volume, operateur, date et localisation.",
  },
  {
    step: "2",
    title: "Enregistrement on-chain",
    description:
      "Le jeton est inscrit sur la blockchain avec un identifiant unique et un hash cryptographique, rendant toute modification impossible.",
  },
  {
    step: "3",
    title: "Echange et transfert",
    description:
      "Les jetons peuvent etre transferes entre parties prenantes (operateurs, acheteurs, autorites) avec un historique complet et verifiable.",
  },
  {
    step: "4",
    title: "Liquidite et valorisation",
    description:
      "Les detenteurs de jetons peuvent suivre la valeur de leurs actifs en temps reel, indexee sur les cours mondiaux des matieres premieres.",
  },
];

const tokenBenefits = [
  {
    icon: ShieldCheck,
    title: "Preuve de propriete",
    description:
      "Chaque jeton constitue une preuve numerique de propriete infalsifiable sur la ressource miniere.",
  },
  {
    icon: Wallet,
    title: "Acces simplifie aux investisseurs",
    description:
      "Le fractionnement en jetons permet a des investisseurs de participer avec des montants reduits.",
  },
  {
    icon: RefreshCw,
    title: "Interoperabilite",
    description:
      "Les jetons sont compatibles avec les standards blockchain, facilitant les echanges sur differentes plateformes.",
  },
];

const MATERIAL_OPTIONS = ["Or", "Fer", "Manganese", "Sable"];

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

const extractQuantityFromAmount = (amount: string) => {
  const match = amount.replace(",", ".").match(/-?\d+(\.\d+)?/);
  if (!match) return 0;
  const parsed = Number(match[0]);
  return Number.isFinite(parsed) ? parsed : 0;
};

const inferMaterial = (amount: string) => {
  const normalizedAmount = normalize(amount);
  const found = MATERIAL_OPTIONS.find((material) =>
    normalizedAmount.includes(normalize(material))
  );
  return found ?? "Non precise";
};

const isTokenizationEvent = (event: {
  type: string;
  amount: string;
  from_address: string;
  to_address: string;
}) => {
  const from = normalize(event.from_address);
  const to = normalize(event.to_address);
  const amount = normalize(event.amount);

  return (
    event.type === "mining" ||
    from.includes("token") ||
    to.includes("token") ||
    MATERIAL_OPTIONS.some((material) => amount.includes(normalize(material)))
  );
};

const formatTxType = (type: string) => {
  if (type === "mining") return "Tokenisation";
  if (type === "transfer") return "Transfert";
  if (type === "validation") return "Validation";
  return type;
};

export default function Tokenisation() {
  const navigate = useNavigate();
  const {
    data: transactionsData,
    isLoading: isTransactionsLoading,
    isError: isTransactionsError,
    error: transactionsError,
  } = useTransactionsData();
  const createTokenizationTx = useCreateBlockchainTransaction();

  const [selectedMaterial, setSelectedMaterial] = useState("Or");
  const [tokenAmount, setTokenAmount] = useState("100");
  const [originActor, setOriginActor] = useState("ODG Mining");
  const [tokenizationFeedback, setTokenizationFeedback] = useState<string | null>(
    null
  );

  const transactions = transactionsData?.items ?? [];

  const tokenizationEvents = useMemo(
    () => transactions.filter(isTokenizationEvent),
    [transactions]
  );

  const tokenizedVolume = useMemo(
    () =>
      tokenizationEvents.reduce(
        (total, event) => total + extractQuantityFromAmount(event.amount),
        0
      ),
    [tokenizationEvents]
  );

  const uniqueMaterialsCount = useMemo(
    () =>
      new Set(tokenizationEvents.map((event) => inferMaterial(event.amount))).size,
    [tokenizationEvents]
  );

  const lastOnChainEvent = useMemo(() => {
    if (!tokenizationEvents.length) return null;
    const sorted = [...tokenizationEvents].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
    return sorted[0];
  }, [tokenizationEvents]);

  const handleTokenize = async () => {
    const numericAmount = Number(tokenAmount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setTokenizationFeedback("Saisissez une quantite valide pour la tokenisation.");
      return;
    }

    if (!originActor.trim()) {
      setTokenizationFeedback("Precisez l'acteur d'origine avant publication.");
      return;
    }

    setTokenizationFeedback(null);

    try {
      const tx = await createTokenizationTx.mutateAsync({
        material: selectedMaterial,
        weight: numericAmount,
        origin: originActor.trim(),
        destination: `TokenVault:${selectedMaterial.toLowerCase()}`,
        status: "confirmed",
      });

      setTokenizationFeedback(
        `Tokenisation enregistree sur la blockchain (TX ${tx.id}).`
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : "Erreur inconnue";
      setTokenizationFeedback(
        `Echec de communication blockchain via API backend: ${message}`
      );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-mining-dark">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-4">
        <button
          onClick={() => navigate(-1)}
          className="mb-4 px-4 py-2 rounded bg-muted text-primary font-medium hover:bg-primary/10 transition"
        >
          ← Retour
        </button>
      </div>

      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="text-center mb-16 sm:mb-20">
          <div className="inline-flex items-center justify-center w-20 h-20 mb-6 bg-gradient-mining rounded-2xl shadow-glow">
            <Coins className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 bg-gradient-mining bg-clip-text text-transparent">
            Tokenisation des ressources minieres
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-3xl mx-auto">
            Transformez les actifs miniers en jetons numeriques sur la blockchain
            pour une gestion transparente, un acces facilite aux investisseurs et
            une valorisation en temps reel.
          </p>
        </div>

        <section className="mb-16 sm:mb-20">
          <Card className="bg-gradient-to-br from-card/95 to-card/80 border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Blocks className="h-5 w-5" />
                Tokenisation en direct
              </CardTitle>
              <CardDescription>
                Meme logique que la tracabilite : source API, stats on-chain et
                publication d'evenements de tokenisation.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-wrap gap-3">
                <Badge variant="outline">
                  Source:{" "}
                  {transactionsData?.source === "api"
                    ? "API backend"
                    : "fallback mock"}
                </Badge>
                {isTransactionsLoading && (
                  <Badge variant="secondary">Chargement blockchain...</Badge>
                )}
                {isTransactionsError && (
                  <Badge variant="destructive">
                    API error:{" "}
                    {transactionsError instanceof Error
                      ? transactionsError.message
                      : "inconnue"}
                  </Badge>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="pt-6">
                    <p className="text-sm text-muted-foreground">
                      Evenements tokenisation
                    </p>
                    <p className="text-2xl font-bold mt-1">
                      {tokenizationEvents.length}
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <p className="text-sm text-muted-foreground">Volume tokenise</p>
                    <p className="text-2xl font-bold mt-1">
                      {tokenizedVolume.toLocaleString("fr-FR")}
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <p className="text-sm text-muted-foreground">
                      Matieres tokenisees
                    </p>
                    <p className="text-2xl font-bold mt-1">{uniqueMaterialsCount}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <p className="text-sm text-muted-foreground">Dernier sync</p>
                    <p className="text-sm font-semibold mt-2">
                      {lastOnChainEvent
                        ? new Date(lastOnChainEvent.timestamp).toLocaleString("fr-FR")
                        : "Aucun evenement"}
                    </p>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <ArrowRightLeft className="h-5 w-5" />
                    Lancer une tokenisation
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Matiere</p>
                      <select
                        className="w-full h-10 rounded-md border bg-background px-3 text-sm"
                        value={selectedMaterial}
                        onChange={(event) => setSelectedMaterial(event.target.value)}
                      >
                        {MATERIAL_OPTIONS.map((material) => (
                          <option key={material} value={material}>
                            {material}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Quantite</p>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={tokenAmount}
                        onChange={(event) => setTokenAmount(event.target.value)}
                        className="w-full h-10 rounded-md border bg-background px-3 text-sm"
                      />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Acteur origine</p>
                      <input
                        type="text"
                        value={originActor}
                        onChange={(event) => setOriginActor(event.target.value)}
                        className="w-full h-10 rounded-md border bg-background px-3 text-sm"
                      />
                    </div>
                  </div>

                  <Button
                    onClick={handleTokenize}
                    disabled={createTokenizationTx.isPending}
                    className="w-full md:w-auto"
                  >
                    {createTokenizationTx.isPending
                      ? "Publication en cours..."
                      : `Tokeniser ${selectedMaterial}`}
                  </Button>

                  {tokenizationFeedback && (
                    <p className="text-sm text-muted-foreground">
                      {tokenizationFeedback}
                    </p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    Derniers evenements de tokenisation
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {tokenizationEvents.length ? (
                    tokenizationEvents.slice(0, 6).map((event) => (
                      <div
                        key={event.id}
                        className="rounded-lg border p-3 flex flex-col gap-2 md:flex-row md:items-center md:justify-between"
                      >
                        <div>
                          <p className="font-medium">
                            {event.id} - {formatTxType(event.type)}
                          </p>
                          <p className="text-xs text-muted-foreground flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" />
                            {new Date(event.timestamp).toLocaleString("fr-FR")}
                          </p>
                        </div>
                        <div className="text-sm">
                          <p className="font-semibold">{event.amount}</p>
                          <p className="text-xs text-muted-foreground">
                            {event.from_address} {"->"} {event.to_address}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Aucun evenement de tokenisation disponible pour le moment.
                    </p>
                  )}
                </CardContent>
              </Card>
            </CardContent>
          </Card>
        </section>

        <section className="mb-16 sm:mb-20">
          <h2 className="text-3xl sm:text-4xl font-bold mb-12 text-center bg-gradient-mining bg-clip-text text-transparent">
            Fonctionnalites cles
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {tokenFeatures.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card
                  key={feature.title}
                  className="bg-gradient-to-br from-card/95 to-card/80 border-border/50 backdrop-blur-sm hover:shadow-mining transition-all duration-300"
                >
                  <CardHeader>
                    <div className="w-12 h-12 bg-mining-gold/20 rounded-xl flex items-center justify-center mb-4">
                      <Icon className="w-6 h-6 text-mining-gold" />
                    </div>
                    <CardTitle className="text-xl">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        <section className="mb-16 sm:mb-20 bg-muted/30 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <h2 className="text-3xl sm:text-4xl font-bold mb-12 text-center bg-gradient-mining bg-clip-text text-transparent">
            Comment fonctionne la tokenisation ?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {tokenProcess.map((item) => (
              <Card
                key={item.step}
                className="bg-gradient-to-br from-card/95 to-card/80 border-border/50 backdrop-blur-sm"
              >
                <CardHeader>
                  <div className="w-12 h-12 bg-mining-gold/20 rounded-xl flex items-center justify-center mb-4">
                    <span className="text-2xl font-bold text-mining-gold">
                      {item.step}
                    </span>
                  </div>
                  <CardTitle>{item.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section className="mb-16 sm:mb-20">
          <h2 className="text-3xl sm:text-4xl font-bold mb-12 text-center bg-gradient-mining bg-clip-text text-transparent">
            Avantages de la tokenisation
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {tokenBenefits.map((benefit) => {
              const Icon = benefit.icon;
              return (
                <Card
                  key={benefit.title}
                  className="bg-gradient-to-br from-card/95 to-card/80 border-border/50 backdrop-blur-sm hover:shadow-mining transition-all duration-300"
                >
                  <CardHeader>
                    <div className="w-12 h-12 bg-mining-gold/20 rounded-xl flex items-center justify-center mb-4">
                      <Icon className="w-6 h-6 text-mining-gold" />
                    </div>
                    <CardTitle className="text-xl">{benefit.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{benefit.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        <section className="text-center">
          <Card className="bg-gradient-to-br from-mining-gold/10 to-mining-emerald/10 border-mining-gold/30 backdrop-blur-sm">
            <CardContent className="py-12 sm:py-16">
              <h3 className="text-2xl sm:text-3xl font-bold mb-4 bg-gradient-mining bg-clip-text text-transparent">
                Decouvrez aussi la tracabilite
              </h3>
              <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
                Suivez chaque ressource de l'extraction a l'export grace a notre
                systeme de tracabilite blockchain.
              </p>
              <Link to="/blockchain/tracabilite">
                <Button size="lg" className="bg-gradient-mining hover:shadow-mining">
                  Voir la tracabilite
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  );
}
