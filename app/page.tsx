"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { DailyProfitChart } from "@/components/daily-profit-chart"
import { ProfitsByOfferChart } from "@/components/profits-by-offer-chart"
import { ProfitsByAffiliateChart } from "@/components/profits-by-affiliate-chart"
import { PieChartComponent } from "@/components/pie-chart-component"
import { Loader2, TrendingUp, DollarSign, Users, Target, AlertTriangle, Calendar } from "lucide-react"
import { 
  validateDateRange, 
  getMaxDate, 
  getMinDate, 
  getDefaultStartDate, 
  getDefaultEndDate 
} from "@/lib/utils"

interface ApiResponse {
  success: boolean
  data: {
    offers: Array<{ 
      name: string; 
      profit: number; 
      revenue: number; 
      cost: number; 
      conversions: number; 
      clicks: number 
    }>
    affiliates: Array<{ 
      name: string; 
      profit: number; 
      revenue: number; 
      cost: number; 
      conversions: number; 
      clicks: number 
    }>
    period: {
      start_date: string
      end_date: string
    }
    metadata: {
      offers_incomplete: boolean
      affiliates_incomplete: boolean
      total_offers_found: number
      total_affiliates_found: number
    }
  }
  error?: string
}

export default function EverflowDashboard() {
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [data, setData] = useState<ApiResponse['data'] | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  // Initialiser avec des dates par défaut
  useEffect(() => {
    setStartDate(getDefaultStartDate())
    setEndDate(getDefaultEndDate())
  }, [])

  const fetchData = async () => {
    // Validation des dates
    const validation = validateDateRange(startDate, endDate)
    if (!validation.isValid) {
      setError(validation.error || "Erreur de validation des dates")
      return
    }

    setLoading(true)
    setError("")

    try {
      const response = await fetch("/api/everflow", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          startDate,
          endDate,
        }),
      })

      const result: ApiResponse = await response.json()

      if (!response.ok) {
        throw new Error(result.error || "Erreur lors de la récupération des données")
      }

      if (!result.success) {
        throw new Error(result.error || "Réponse API invalide")
      }

      setData(result.data)

    } catch (err) {
      console.error("Erreur fetch:", err)
      setError(err instanceof Error ? err.message : "Une erreur est survenue")
    } finally {
      setLoading(false)
    }
  }

  // Calcul des métriques globales
  const totalProfit = data ? [...data.offers, ...data.affiliates].reduce((sum, item) => sum + item.profit, 0) / 2 : 0
  const totalRevenue = data ? [...data.offers, ...data.affiliates].reduce((sum, item) => sum + item.revenue, 0) / 2 : 0
  const totalConversions = data ? [...data.offers, ...data.affiliates].reduce((sum, item) => sum + item.conversions, 0) / 2 : 0
  const avgMargin = totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100) : 0

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(value)
  }

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('en-US').format(value)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Dashboard Everflow
          </h1>
          <p className="text-slate-600">Visualisation des performances par offre et affilié</p>
        </div>

        {/* Formulaire de sélection de dates avec validation */}
        <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-blue-600" />
              Sélection de la période
            </CardTitle>
            <CardDescription>
              Choisissez une plage de dates (max 1 an, données des 2 dernières années uniquement)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div className="space-y-2">
                <Label htmlFor="start-date">Date de début</Label>
                <Input 
                  id="start-date" 
                  type="date" 
                  value={startDate} 
                  onChange={(e) => setStartDate(e.target.value)}
                  min={getMinDate()}
                  max={getMaxDate()}
                  className="border-slate-200" 
                />
                <p className="text-xs text-slate-500">
                  Minimum: {new Date(getMinDate()).toLocaleDateString('fr-FR')}
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="end-date">Date de fin</Label>
                <Input 
                  id="end-date" 
                  type="date" 
                  value={endDate} 
                  onChange={(e) => setEndDate(e.target.value)}
                  min={startDate || getMinDate()}
                  max={getMaxDate()}
                  className="border-slate-200" 
                />
                <p className="text-xs text-slate-500">
                  Maximum: {new Date(getMaxDate()).toLocaleDateString('fr-FR')}
                </p>
              </div>
              <Button 
                onClick={fetchData} 
                disabled={loading || !startDate || !endDate} 
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Chargement...
                  </>
                ) : (
                  "Générer les graphiques"
                )}
              </Button>
            </div>
            
            {error && (
              <Alert variant="destructive" className="mt-4">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Boutons de dates pré-définies */}
            <div className="flex flex-wrap gap-2 mt-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const end = getDefaultEndDate()
                  const start = new Date(end)
                  start.setDate(start.getDate() - 6)
                  setStartDate(start.toISOString().split('T')[0])
                  setEndDate(end)
                }}
              >
                7 derniers jours
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const end = getDefaultEndDate()
                  const start = new Date(end)
                  start.setDate(start.getDate() - 29)
                  setStartDate(start.toISOString().split('T')[0])
                  setEndDate(end)
                }}
              >
                30 derniers jours
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const end = getDefaultEndDate()
                  const start = new Date(end)
                  start.setDate(start.getDate() - 89)
                  setStartDate(start.toISOString().split('T')[0])
                  setEndDate(end)
                }}
              >
                3 derniers mois
              </Button>
            </div>
          </CardContent>
        </Card>

        {data && (
          <>
            {/* Métriques principales */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="shadow-lg border-0 bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-blue-100 text-sm font-medium">Profit Total</p>
                      <p className="text-2xl font-bold">{formatCurrency(totalProfit)}</p>
                    </div>
                    <DollarSign className="h-8 w-8 text-blue-200" />
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-lg border-0 bg-gradient-to-br from-green-500 to-green-600 text-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-green-100 text-sm font-medium">Revenus</p>
                      <p className="text-2xl font-bold">{formatCurrency(totalRevenue)}</p>
                    </div>
                    <TrendingUp className="h-8 w-8 text-green-200" />
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-lg border-0 bg-gradient-to-br from-purple-500 to-purple-600 text-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-purple-100 text-sm font-medium">Conversions</p>
                      <p className="text-2xl font-bold">{formatNumber(totalConversions)}</p>
                    </div>
                    <Target className="h-8 w-8 text-purple-200" />
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-lg border-0 bg-gradient-to-br from-orange-500 to-orange-600 text-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-orange-100 text-sm font-medium">Marge Moyenne</p>
                      <p className="text-2xl font-bold">{avgMargin.toFixed(1)}%</p>
                    </div>
                    <Users className="h-8 w-8 text-orange-200" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Header du rapport avec période */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <CardTitle className="text-xl">
                      Rapport du {new Date(data.period.start_date).toLocaleDateString('fr-FR')} au {new Date(data.period.end_date).toLocaleDateString('fr-FR')}
                    </CardTitle>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <Badge variant="outline">Profit total: {formatCurrency(totalProfit)}</Badge>
                      <Badge variant="outline">Revenus: {formatCurrency(totalRevenue)}</Badge>
                      <Badge variant="outline">Conversions: {formatNumber(totalConversions)}</Badge>
                      <Badge variant="outline">Marge: {avgMargin.toFixed(1)}%</Badge>
                    </div>
                  </div>
                  {(data.metadata.offers_incomplete || data.metadata.affiliates_incomplete) && (
                    <Badge variant="destructive">Données incomplètes</Badge>
                  )}
                </div>
              </CardHeader>
            </Card>

            {/* Graphiques principaux */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Profit par jour - Composant séparé */}
              <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle>Évolution du profit par jour</CardTitle>
                  <CardDescription>
                    Répartition simulée sur la période sélectionnée
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <DailyProfitChart 
                    data={[...data.offers, ...data.affiliates]}
                    startDate={data.period.start_date}
                    endDate={data.period.end_date}
                  />
                </CardContent>
              </Card>

              {/* Profit par affilié - Composant séparé */}
              <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle>Top affiliés par profit</CardTitle>
                  <CardDescription>
                    Les 6 meilleurs affiliés de la période
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ProfitsByAffiliateChart data={data.affiliates.slice(0, 6)} />
                </CardContent>
              </Card>
            </div>

            {/* Graphiques détaillés avec onglets */}
            <Tabs defaultValue="offers" className="space-y-4">
              <TabsList className="grid w-full grid-cols-2 bg-slate-100">
                <TabsTrigger value="offers">Analyse des offres</TabsTrigger>
                <TabsTrigger value="affiliates">Analyse des affiliés</TabsTrigger>
              </TabsList>

              <TabsContent value="offers" className="space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Graphique en barres - Offres */}
                  <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                    <CardHeader>
                      <CardTitle>Profit par offre ($)</CardTitle>
                      <CardDescription>
                        Toutes les offres classées par profit décroissant
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ProfitsByOfferChart data={data.offers} />
                    </CardContent>
                  </Card>

                  {/* Graphique en secteurs - Offres */}
                  <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                    <CardHeader>
                      <CardTitle>Répartition des profits par offre</CardTitle>
                      <CardDescription>
                        Distribution en pourcentage (top 8)
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <PieChartComponent data={data.offers} title="offres" />
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="affiliates" className="space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Graphique en barres - Affiliés */}
                  <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                    <CardHeader>
                      <CardTitle>Profit par affilié ($)</CardTitle>
                      <CardDescription>
                        Tous les affiliés classés par profit décroissant
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ProfitsByAffiliateChart data={data.affiliates} />
                    </CardContent>
                  </Card>

                  {/* Graphique en secteurs - Affiliés */}
                  <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                    <CardHeader>
                      <CardTitle>Répartition des profits par affilié</CardTitle>
                      <CardDescription>
                        Distribution en pourcentage (top 8)
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <PieChartComponent data={data.affiliates} title="affiliés" />
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>

            {/* Métadonnées et statistiques */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Informations techniques</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="font-medium text-slate-700">Offres trouvées</p>
                    <p className="text-2xl font-bold text-blue-600">{data.metadata.total_offers_found}</p>
                  </div>
                  <div>
                    <p className="font-medium text-slate-700">Affiliés trouvés</p>
                    <p className="text-2xl font-bold text-green-600">{data.metadata.total_affiliates_found}</p>
                  </div>
                  <div>
                    <p className="font-medium text-slate-700">Offres affichées</p>
                    <p className="text-2xl font-bold text-purple-600">{data.offers.length}</p>
                  </div>
                  <div>
                    <p className="font-medium text-slate-700">Affiliés affichés</p>
                    <p className="text-2xl font-bold text-orange-600">{data.affiliates.length}</p>
                  </div>
                </div>

                {/* Période de données */}
                <div className="mt-6 pt-4 border-t border-slate-200">
                  <div className="flex items-center justify-between text-sm text-slate-600">
                    <span>Période analysée:</span>
                    <span className="font-medium">
                      {Math.ceil((new Date(data.period.end_date).getTime() - new Date(data.period.start_date).getTime()) / (1000 * 60 * 60 * 24) + 1)} jour(s)
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm text-slate-600 mt-1">
                    <span>Dernière mise à jour:</span>
                    <span className="font-medium">{new Date().toLocaleString('fr-FR')}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  )
}