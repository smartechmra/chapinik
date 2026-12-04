import { HomeSplit } from "@/components/home/HomeSplit";
import { PriceList } from "@/components/home/PriceList";
import { NikAssistant } from "@/components/home/NikAssistant";
import { OrderTicket } from "@/components/home/OrderTicket";
import { WorkLedger } from "@/components/home/WorkLedger";
import { FaqBeside } from "@/components/home/FaqBeside";
import { ContactBand } from "@/components/home/ContactBand";
import { ReadyDesignsStrip } from "@/components/home/ReadyDesignsStrip";
import { QuickOrderBand } from "@/components/home/QuickOrderBand";
import { company, faqs } from "@/data/company";

export default function HomePage() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      name: company.name,
      url: company.url,
      description: company.description,
      telephone: company.phones.map((p) => `+98${p.replace(/\D/g, "").replace(/^0/, "")}`),
      address: { "@type": "PostalAddress", streetAddress: company.addressShort, addressLocality: "تهران", addressCountry: "IR" },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];
  return (
    <>
      <HomeSplit />
      <NikAssistant />
      <PriceList />
      <ReadyDesignsStrip />
      <QuickOrderBand />
      <OrderTicket />
      <WorkLedger />
      <FaqBeside />
      <ContactBand />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
