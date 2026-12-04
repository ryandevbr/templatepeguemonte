import { createFileRoute } from "@tanstack/react-router";

import { Catalog } from "@/components/store/Catalog";
import { Hero, TrustBar } from "@/components/store/Hero";
import { About, HowItWorks, SiteFooter } from "@/components/store/InfoSections";
import { DateCheckDialog, ProductDetailDialog } from "@/components/store/ProductDialogs";
import { QuoteDrawer } from "@/components/store/QuoteDrawer";
import { AnnouncementBar, SiteHeader } from "@/components/store/SiteHeader";
import { StoreProvider } from "@/components/store/store-context";
import { storeConfig } from "@/config/store.config";
import { validateCatalogSearch } from "@/lib/catalog-search";

const title = `${storeConfig.name} — Locação e Pegue e Monte para festas`;

export const Route = createFileRoute("/")({
  validateSearch: validateCatalogSearch,
  head: () => ({
    meta: [
      { title },
      { name: "description", content: storeConfig.shortDescription },
      { property: "og:title", content: title },
      { property: "og:description", content: storeConfig.shortDescription },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: "/og-image.jpg" },
      { name: "twitter:image", content: "/og-image.jpg" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <StoreProvider>
      <AnnouncementBar />
      <SiteHeader />
      <main>
        <Hero />
        <TrustBar />
        <Catalog />
        <HowItWorks />
        <About />
      </main>
      <SiteFooter />
      <ProductDetailDialog />
      <DateCheckDialog />
      <QuoteDrawer />
    </StoreProvider>
  );
}
