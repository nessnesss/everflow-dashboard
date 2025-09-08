import { type NextRequest, NextResponse } from "next/server";

const EVERFLOW_API_KEY = "GbYeyGhASJ6vbpW27nWzbA";
const EVERFLOW_BASE_URL = "https://api.eflow.team/v1";

// Interface pour typer les données Everflow
interface EverflowColumn {
  column_type: string;
  id?: string | number;
  label?: string;
}

interface EverflowReporting {
  imp?: number;
  total_click?: number;
  unique_click?: number;
  cv?: number;
  total_cv?: number;
  payout?: number;
  revenue?: number;
  profit?: number;
  cost?: number;
  margin?: number;
}

interface EverflowTableItem {
  columns: EverflowColumn[];
  reporting?: EverflowReporting;
}

interface EverflowResponse {
  table?: EverflowTableItem[];
  incomplete_results?: boolean;
}

export async function POST(request: NextRequest) {
  try {
    const { startDate, endDate } = await request.json();

    // Validation des dates
    if (!startDate || !endDate) {
      return NextResponse.json(
        {
          success: false,
          error: "Les dates de début et de fin sont requises",
        },
        { status: 400 }
      );
    }

    // Validation du format des dates (YYYY-MM-DD)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(startDate) || !dateRegex.test(endDate)) {
      return NextResponse.json(
        {
          success: false,
          error: "Format de date invalide. Utilisez YYYY-MM-DD",
        },
        { status: 400 }
      );
    }

    console.log(
      `[API] Récupération des données pour ${startDate} - ${endDate}`
    );

    // Payload de base pour les requêtes Everflow
    const baseReportingPayload = {
      from: startDate,
      to: endDate,
      timezone_id: 67, // UTC timezone
      currency_id: "USD",
      query: {
        filters: [],
      },
    };

    // Appels API parallèles pour optimiser les performances
    const [offersResponse, affiliatesResponse] = await Promise.all([
      // Récupération des profits par offre
      fetch(`${EVERFLOW_BASE_URL}/networks/reporting/entity/table`, {
        method: "POST",
        headers: {
          "X-Eflow-API-Key": EVERFLOW_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...baseReportingPayload,
          columns: [{ column: "offer" }],
        }),
      }),

      // Récupération des profits par affilié
      fetch(`${EVERFLOW_BASE_URL}/networks/reporting/entity/table`, {
        method: "POST",
        headers: {
          "X-Eflow-API-Key": EVERFLOW_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...baseReportingPayload,
          columns: [{ column: "affiliate" }],
        }),
      }),
    ]);

    console.log("[API] Offers response status:", offersResponse.status);
    console.log("[API] Affiliates response status:", affiliatesResponse.status);

    // Gestion des erreurs API avec plus de détails
    if (!offersResponse.ok) {
      const offersError = await offersResponse.text();
      console.error("[API] Offers error:", offersError);
      return NextResponse.json(
        {
          success: false,
          error: `Erreur API Everflow (offers): ${offersResponse.status}`,
          details: offersError,
        },
        { status: offersResponse.status }
      );
    }

    if (!affiliatesResponse.ok) {
      const affiliatesError = await affiliatesResponse.text();
      console.error("[API] Affiliates error:", affiliatesError);
      return NextResponse.json(
        {
          success: false,
          error: `Erreur API Everflow (affiliates): ${affiliatesResponse.status}`,
          details: affiliatesError,
        },
        { status: affiliatesResponse.status }
      );
    }

    const offersData: EverflowResponse = await offersResponse.json();
    const affiliatesData: EverflowResponse = await affiliatesResponse.json();

    console.log(
      "[API] Offers data structure:",
      offersData.table?.length || 0,
      "items"
    );
    console.log(
      "[API] Affiliates data structure:",
      affiliatesData.table?.length || 0,
      "items"
    );

    // Vérifier si les données sont complètes
    if (offersData.incomplete_results) {
      console.warn("[API] Résultats incomplets pour les offres");
    }
    if (affiliatesData.incomplete_results) {
      console.warn("[API] Résultats incomplets pour les affiliés");
    }

    // Traitement des données d'offres
    const profitsByOffer =
      offersData.table
        ?.map((item: EverflowTableItem) => {
          // Trouver la colonne offre
          const offerColumn = item.columns.find(
            (col: EverflowColumn) => col.column_type === "offer"
          );

          // Extraire les métriques de reporting
          const reporting = item.reporting || {};

          return {
            name:
              offerColumn?.label || `Offre ${offerColumn?.id || "Inconnue"}`,
            profit: parseFloat(String(reporting.profit || 0)),
            revenue: parseFloat(String(reporting.revenue || 0)),
            cost: parseFloat(String(reporting.payout || 0)), // Le coût peut être le payout
            conversions: parseInt(String(reporting.total_cv || 0)),
            clicks: parseInt(String(reporting.total_click || 0)),
          };
        })
        .filter((item) => item.profit !== 0 || item.revenue !== 0) // Inclure même les profits à 0 s'il y a du revenu
        .sort((a, b) => b.profit - a.profit) // Trier par profit décroissant
        .slice(0, 10) || []; // Top 10

    // Traitement des données d'affiliés
    const profitsByAffiliate =
      affiliatesData.table
        ?.map((item: EverflowTableItem) => {
          // Trouver la colonne affilié
          const affiliateColumn = item.columns.find(
            (col: EverflowColumn) => col.column_type === "affiliate"
          );

          // Extraire les métriques de reporting
          const reporting = item.reporting || {};

          return {
            name:
              affiliateColumn?.label ||
              `Affilié ${affiliateColumn?.id || "Inconnu"}`,
            profit: parseFloat(String(reporting.profit || 0)),
            revenue: parseFloat(String(reporting.revenue || 0)),
            cost: parseFloat(String(reporting.payout || 0)), // Le coût peut être le payout
            conversions: parseInt(String(reporting.total_cv || 0)),
            clicks: parseInt(String(reporting.total_click || 0)),
          };
        })
        .filter((item) => item.profit !== 0 || item.revenue !== 0) // Inclure même les profits à 0 s'il y a du revenu
        .sort((a, b) => b.profit - a.profit) // Trier par profit décroissant
        .slice(0, 10) || []; // Top 10

    console.log("[API] Processed offers:", profitsByOffer.length);
    console.log("[API] Processed affiliates:", profitsByAffiliate.length);

    // Log des totaux pour débogage
    const totalOffersProfit = profitsByOffer.reduce(
      (sum, item) => sum + item.profit,
      0
    );
    const totalAffiliatesProfit = profitsByAffiliate.reduce(
      (sum, item) => sum + item.profit,
      0
    );

    console.log(
      "[API] Total profits - Offers:",
      totalOffersProfit,
      "Affiliates:",
      totalAffiliatesProfit
    );

    return NextResponse.json({
      success: true,
      data: {
        offers: profitsByOffer,
        affiliates: profitsByAffiliate,
        period: {
          start_date: startDate,
          end_date: endDate,
        },
        metadata: {
          offers_incomplete: offersData.incomplete_results || false,
          affiliates_incomplete: affiliatesData.incomplete_results || false,
          total_offers_found: offersData.table?.length || 0,
          total_affiliates_found: affiliatesData.table?.length || 0,
        },
      },
    });
  } catch (error) {
    console.error("[API] Erreur API Everflow:", error);

    // Gestion d'erreur plus détaillée
    const errorMessage =
      error instanceof Error ? error.message : "Erreur inconnue";

    return NextResponse.json(
      {
        success: false,
        error: "Erreur lors de la récupération des données",
        details: errorMessage,
      },
      { status: 500 }
    );
  }
}

// Route GET pour tester l'API et la connexion Everflow
export async function GET() {
  try {
    // Test de connexion avec un appel simple
    const testResponse = await fetch(
      `${EVERFLOW_BASE_URL}/networks/reporting/entity/summary`,
      {
        method: "POST",
        headers: {
          "X-Eflow-API-Key": EVERFLOW_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "2025-09-01",
          to: "2025-09-01",
          timezone_id: 67,
          currency_id: "USD",
          columns: [{ column: "offer" }],
          query: { filters: [] },
        }),
      }
    );

    console.log("[TEST] Test response status:", testResponse.status);

    if (testResponse.ok) {
      const testData = await testResponse.json();
      return NextResponse.json({
        success: true,
        message: "API Everflow disponible et fonctionnelle",
        test_data: testData,
        endpoints: {
          stats: "POST /api/everflow/stats",
        },
      });
    } else {
      const error = await testResponse.text();
      return NextResponse.json({
        success: false,
        message: "Problème de connexion Everflow",
        status: testResponse.status,
        error: error,
      });
    }
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: "Erreur de test API",
      error: error instanceof Error ? error.message : "Erreur inconnue",
    });
  }
}
