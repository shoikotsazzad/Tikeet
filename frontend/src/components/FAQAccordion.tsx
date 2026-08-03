import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { getFaqs } from "@/lib/server-data";

export async function FAQAccordion() {
  const faqs = await getFaqs();

  if (faqs.length === 0) return null;

  return (
    <section className="mx-auto w-full max-w-7xl px-6 py-20 sm:px-10 sm:py-24">
      <h2 className="mb-10 text-center text-2xl font-semibold tracking-tight sm:mb-12">
        Frequently Asked Questions
      </h2>
      <Accordion className="mx-auto max-w-2xl">
        {faqs.map((faq) => (
          <AccordionItem key={faq._id} value={faq._id}>
            <AccordionTrigger>{faq.question}</AccordionTrigger>
            <AccordionContent>{faq.answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
