import { ChevronRight } from "lucide-react";
import { HOME_ROUTE } from "@/lib/seo/keywordMap";

// Single source of truth: the same questions feed the visible FAQ and the
// homepage FAQPage schema (scripts/prerender.ts). <details> keeps every answer
// in the HTML, so crawlers see exactly what the schema claims.
const faqs = HOME_ROUTE.faqs.map((f) => ({ question: f.q, answer: f.a }));

export function FAQSection() {
  return (
    <section id="faq" className="container max-w-3xl mx-auto px-4 py-14">
      <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-8">
        Host checker FAQ
      </h2>
      <div className="space-y-3">
        {faqs.map((faq) => (
          <details key={faq.question} className="group rounded-lg border bg-card p-4">
            <summary className="cursor-pointer list-none flex items-center justify-between gap-3 font-display font-semibold text-foreground">
              {faq.question}
              <ChevronRight className="h-4 w-4 shrink-0 transition-transform group-open:rotate-90" />
            </summary>
            <p className="mt-3 text-muted-foreground leading-relaxed">{faq.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export { faqs };
