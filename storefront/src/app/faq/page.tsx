import Link from "next/link";
import { FaqAccordion } from "@/components/faq/FaqAccordion";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "FAQ",
  description: "Frequently asked questions about Choccor Gourmet Chocolates.",
  path: "/faq/",
});

export default function FaqPage() {
  return (
    <div className="border-b border-[var(--line)]">
      <div className="container-choc section-pad max-w-4xl">
        <p className="eyebrow">Help</p>
        <h1 className="display-lg mt-3">FAQ</h1>
        <p className="mt-4 text-sm leading-relaxed text-muted">
          A few answers to get you started. More details coming soon.
        </p>

        <FaqAccordion />

        <p className="mt-10 text-sm text-muted">
          Need something else?{" "}
          <Link href="/contact/" className="underline underline-offset-4">
            Contact
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
