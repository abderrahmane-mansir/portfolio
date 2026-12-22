import { ContactButton } from "@/components/contact/contact-button";
import { PfeHeading } from "./pfe-heading";
import { siteConfig } from "@/lib/metadata";
import { AvailabilityGlass } from "./availability-glass";
import "./pfe.css";

export function PfeAvailability() {
  return (
    <section
      className="pfe-availability"
      aria-label="PFE internship availability"
    >
      <PfeHeading />
      <div data-pfe className="pfe-band">
        <div className="pfe-marquee" aria-hidden="true">
          {["AI ENGINEERING", "PFE Internship"].map((label) => (
            <div key={label} className="pfe-track">
              {[0, 1].map((copy) => (
                <span key={copy}>{(label + " — ").repeat(3)}</span>
              ))}
            </div>
          ))}
        </div>
        <AvailabilityGlass>
          <div className="pfe-copy">
            <p>Open to PFE internships</p>
            <h2>AI &amp; Machine Learning</h2>
            <div>Morocco or abroad · Open to relocation</div>
          </div>
          <div className="pfe-details">
            <time dateTime="2027-02">February 2027</time>
            <span>4–6 months</span>
            <div className="pfe-action">
              <ContactButton
                glass
                mailto={`mailto:${siteConfig.email}?subject=PFE%20internship%20%E2%80%94%20February%202027`}
              />
            </div>
          </div>
        </AvailabilityGlass>
      </div>
    </section>
  );
}
