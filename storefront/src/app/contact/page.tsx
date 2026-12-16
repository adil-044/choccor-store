import { ContactForm } from "./ContactForm";
import { pageMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Contact",
  description: "Contact Choccor Gourmet Chocolates.",
  path: "/contact/",
});

export default function ContactPage() {
  return (
    <div className="border-b border-[var(--line)]">
      <div className="container-choc section-pad">
        <p className="eyebrow">Studio</p>
        <h1 className="display-lg mt-3">Contact</h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
          Reach out about orders, trays, lifestyle gifts, or the fundraiser.
        </p>

        <div className="mt-12 grid gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div>
              <p className="label-caps">Details</p>
              <ul className="mt-4 space-y-3 text-sm text-charcoal/85">
                <li>
                  <span className="text-muted">Owner</span>
                  <br />
                  {SITE.owner}
                </li>
                <li>
                  <span className="text-muted">Phone</span>
                  <br />
                  <a
                    href={SITE.phoneHref}
                    className="underline underline-offset-4 focus-ring rounded-sm"
                  >
                    {SITE.phone}
                  </a>
                </li>
                <li>
                  <span className="text-muted">Email</span>
                  <br />
                  <a
                    href={SITE.emailHref}
                    className="underline underline-offset-4 focus-ring rounded-sm"
                  >
                    {SITE.email}
                  </a>
                </li>
                <li>
                  <span className="text-muted">Facebook</span>
                  <br />
                  <a
                    href={SITE.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-4 focus-ring rounded-sm"
                  >
                    {SITE.social.facebookHandle}
                  </a>
                </li>
                <li>
                  <span className="text-muted">Instagram</span>
                  <br />
                  {SITE.social.instagramHandle}
                </li>
                <li>
                  <span className="text-muted">TikTok</span>
                  <br />
                  {SITE.social.tiktokHandle}
                </li>
              </ul>
            </div>
          </div>
          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  );
}
