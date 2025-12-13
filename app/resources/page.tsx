import Link from "next/link";

type Resource = {
  title: string;
  url: string;
  summary: string;
  source: string;
};

const resources: Resource[] = [
  {
    title: "Benefits of Forests (PEFC)",
    url: "https://pefc.org/what-we-do/why-forests-are-important/the-benefits-of-forests",
    summary:
      "Overview of forest ecosystem services: climate regulation, biodiversity, water, livelihoods, and sustainable management.",
    source: "PEFC",
  },
  {
    title: "Birds as Forest Health Indicators",
    url: "https://vt.audubon.org/news/birds-indicators-forest-ecosystem-health",
    summary:
      "Explains how bird communities reflect habitat quality and guide forest management and conservation decisions.",
    source: "Audubon Vermont",
  },
  {
    title: "Birds’ Ecosystem Services",
    url: "https://www.audubon.org/news/6-unexpected-ways-birds-are-important-environment-and-people",
    summary:
      "Birds fertilize soils (guano), spread spores and seeds, control pests, create habitat, and aid sanitation.",
    source: "Audubon Magazine",
  },
  {
    title: "Forest Ecosystem Basics (FSC Adria-Balkan)",
    url: "https://adria-balkan.fsc.org/en/forest-ecosystems",
    summary:
      "Defines forest ecosystems, why they matter, and types (tropical, temperate, boreal) with services and responsible management.",
    source: "FSC Adria-Balkan",
  },
  {
    title: "Forest Birds Atlas (USDA Forest Service)",
    url: "https://apps.fs.usda.gov/forest-atlas/lives-forest-birds.html",
    summary:
      "Interactive resource on forest birds’ distributions, habitats, and conservation insights in U.S. forests.",
    source: "USDA Forest Service",
  },
  {
    title: "Birds & Bats in Tropical Restoration",
    url: "https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0104656",
    summary:
      "Study shows birds and bats disperse seeds differently; planted tree islands accelerate succession via bird-mediated recruitment.",
    source: "PLOS ONE",
  },
  {
    title: "Forest Ecosystem Overview (Embibe)",
    url: "https://www.embibe.com/exams/forest-ecosystem/",
    summary:
      "Educational summary of forest ecosystem definition, characteristics, functions, and examples for students.",
    source: "Embibe",
  },
  {
    title: "Birds Help Save Forests & Livelihoods",
    url: "https://indo-germanbiodiversity.com/articles-details-19.html",
    summary:
      "Highlights birds’ roles in forest conservation and community livelihoods through ecosystem services and ecotourism.",
    source: "Indo-German Biodiversity",
  },
];

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-3xl font-semibold mb-6">Forest & Bird Resources</h1>
      <p className="text-neutral-700 mb-8">
        Curated references on forest ecosystems and the roles birds play in
        forest health, restoration, and human wellbeing.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {resources.map((res) => (
          <article
            key={res.url}
            className="rounded-lg border border-neutral-200 bg-white shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="p-5">
              <h2 className="text-lg font-medium mb-2">{res.title}</h2>
              <p className="text-sm text-neutral-700 mb-4">{res.summary}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-neutral-500">{res.source}</span>
                <Link
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-semibold text-blue-600 hover:text-blue-700"
                >
                  Visit resource →
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
