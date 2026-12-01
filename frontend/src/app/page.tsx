import React from "react";
import {
  getProduceListingsAction,
  getFarmersAction,
  searchBuyersAction,
  getDemandsAction,
  getOrdersAction,
  getMarketPriceComparisonsAction,
  getAveragePricesAction,
  getDemandTrendsAction,
  checkGatewayHealthAction,
} from "@/app/actions/marketplace";
import { AgriLinkApp } from "@/components/AgriLinkApp";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [
    produce,
    farmers,
    buyers,
    demands,
    orders,
    comparisonsResp,
    averagesResp,
    trends,
    health,
  ] = await Promise.all([
    getProduceListingsAction(),
    getFarmersAction(),
    searchBuyersAction("", "All", "All"),
    getDemandsAction(),
    getOrdersAction(),
    getMarketPriceComparisonsAction(""),
    getAveragePricesAction(),
    getDemandTrendsAction(),
    checkGatewayHealthAction(),
  ]);

  return (
    <AgriLinkApp
      initialProduce={produce}
      initialFarmers={farmers}
      initialBuyers={buyers}
      initialDemands={demands}
      initialOrders={orders}
      initialSummaries={comparisonsResp.comparisons || []}
      initialAverages={averagesResp.calculatedAverages || []}
      initialTrends={trends}
      initialHealth={health}
    />
  );
}
