import { createFileRoute } from "@tanstack/react-router";
import { DirectoryView } from "../components/directory";
import { SiteShell } from "../components/shell";
import { PROD_ORIGIN } from "../lib/constants";
import { loadMessages } from "../lib/i18n";
import { buildNoImageSeoHead } from "../lib/seo-head";

export const Route = createFileRoute("/")({
  loader: async () => ({ m: await loadMessages("en") }),
  head: ({ loaderData }) => buildNoImageSeoHead({
    origin: PROD_ORIGIN, pathname: "/", locale: "en",
    title: loaderData?.m?.metaTitle || "PaceManakin · 2026 Gym, Studio & Personal Training Software Pricing",
    description: loaderData?.m?.metaDesc || "Compare verified 2026 gym management, boutique studio, yoga, Pilates, martial arts, and personal training software prices plus clean-SPDX open-source repos.",
  }),
  component: () => { const { m } = Route.useLoaderData(); return <SiteShell locale="en" barePath="/" m={m}><DirectoryView locale="en" m={m} /></SiteShell>; },
});
