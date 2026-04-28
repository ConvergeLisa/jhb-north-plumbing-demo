import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Building2,
  CalendarPlus,
  CircleDollarSign,
  Clock,
  Handshake,
  MapPinned,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
  Truck,
  Zap,
} from "lucide-react";
import bathroomImg from "./assets/bathroom.png";
import burstGeyserImg from "./assets/burstgeyser.png";
import commercialImg from "./assets/commercial.png";
import heroPlumberImg from "./assets/hero-plumber.png";
import leakImg from "./assets/leak.png";
import newDevImg from "./assets/newdev.png";
import vanImg from "./assets/van.png";
import oldLogo from "./assets/Logo_old.jpg";
import newLogo from "./assets/logo_new.png";
import "./App.css";

const TEL_DISPLAY = "011 675 2695";
const TEL_HREF = "tel:0116752695";
const EMAIL = "jhbnplum@mweb.co.za";
const MAILTO = "mailto:jhbnplum@mweb.co.za";
const ADDRESS = "917 Florin Road, Wilgeheuwel, Johannesburg";

const MAPS_EMBED_SRC = `https://www.google.com/maps?q=${encodeURIComponent(ADDRESS)}&output=embed`;

/* Replace 27820000000 with the real WhatsApp number (country code + number, no + or spaces). */
const WHATSAPP_QUOTE_URL =
  "https://wa.me/27820000000?text=Hi%20JHB%20North%20Plumbing%2C%20please%20send%20a%20quote.";

const TRUST_ITEMS = [
  { label: "20+ Years Experience", Icon: Award },
  { label: "24 Hour Standby", Icon: Clock },
  { label: "9 Fully Equipped Vehicles", Icon: Truck },
  { label: "Fast Response Across Johannesburg", Icon: MapPinned },
];

const SERVICE_CATEGORIES = [
  {
    title: "Repairs & Maintenance",
    description: "Blocked drains, leaks, burst pipes, toilets, taps and ongoing facility upkeep for homes and businesses.",
    coverImage: heroPlumberImg,
    coverAlt: "Professional plumber working on pipework and fittings",
  },
  {
    title: "Leak Detection",
    description: "Acoustic and specialist methods to pinpoint hidden leaks before they cause costly damage.",
    coverImage: leakImg,
    coverAlt: "Plumber inspecting pipework for leaks",
  },
  {
    title: "Geysers & Burst Pipes",
    description: "Geyser replacements, pressure issues and rapid response for bursts and water damage risk.",
    coverImage: burstGeyserImg,
    coverAlt: "Geyser and hot water cylinder installation work",
  },
  {
    title: "Bathrooms & Renovations",
    description: "Full bathroom upgrades and quality finishes, coordinated with your builder or designer.",
    coverImage: bathroomImg,
    coverAlt: "Modern bathroom renovation with quality plumbing fixtures",
  },
  {
    title: "Commercial Plumbing",
    description: "Office parks, retail and industrial maintenance with minimal disruption to operations.",
    coverImage: commercialImg,
    coverAlt: "Commercial plumbing and pipework on site",
  },
  {
    title: "New Developments",
    description: "Residential estates, townhouses and cluster projects from groundworks to handover.",
    coverImage: newDevImg,
    coverAlt: "New residential development plumbing work",
  },
];

const WHY_CHOOSE = [
  { Icon: ShieldCheck, title: "Qualified team", text: "Experienced plumbers and standby crew for technical and emergency work." },
  { Icon: Zap, title: "Fast response", text: "Nine equipped vehicles and structured dispatch across Johannesburg North." },
  { Icon: CircleDollarSign, title: "Competitive rates", text: "Fair pricing with clear scope — no surprises on standard call-outs." },
  { Icon: Handshake, title: "Personalised service", text: "Direct communication and individual attention on every job." },
  { Icon: Sparkles, title: "Quality workmanship", text: "Durable installs and repairs aligned with industry best practice." },
  { Icon: Truck, title: "Fully equipped vehicles", text: "Tools and parts on board so most issues are resolved on the first visit." },
];

const PROJECT_LOCATIONS = [
  "Featherbrooke",
  "Douglasdale",
  "Eagle Canyon",
  "Waterfall Country Estate",
  "Silver Valley Estate",
  "Pretoria",
];

const PROJECT_HIGHLIGHTS = [
  "The Palm Continental Hotel",
  "Capella Residence",
  "Douglas Road, Bedfordview",
];

const CLIENT_REFERENCES = [
  "Hanco Developments",
  "Mettle Construction",
  "Harris & Associates",
  "Amacon Projects",
  "Afroprop Natal",
];

const HERO_PANEL_SERVICES = [
  "Blocked drains & maintenance",
  "Burst geysers & leak detection",
  "Bathroom renovations",
  "Commercial & new developments",
];

const initialForm = {
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
  area: "",
  service: "",
  preferredDay: "",
  preferredTime: "",
  emergency: false,
  message: "",
};

function HeaderBrandCompare() {
  return (
    <a
      className="jhb-brand-compare"
      href="#top"
      aria-label="JHB North Plumbing — brand refresh concept (before and after logos)"
    >
      <span className="jhb-brand-compare__pill">
        <span className="jhb-brand-compare__logos">
          <img
            className="jhb-brand-compare__img jhb-brand-compare__img--old"
            src={oldLogo}
            alt="Previous brand mark"
            width={160}
            height={48}
            decoding="async"
          />
          <ArrowRight className="jhb-brand-compare__arrow" strokeWidth={2.25} aria-hidden />
          <img
            className="jhb-brand-compare__img jhb-brand-compare__img--new"
            src={newLogo}
            alt="JHB North Plumbing"
            width={160}
            height={48}
            decoding="async"
          />
        </span>
      </span>
      <span className="jhb-brand-compare__label">Brand refresh concept</span>
    </a>
  );
}

function Header() {
  return (
    <header className="jhb-header">
      <div className="jhb-inner jhb-header__inner">
        <HeaderBrandCompare />
        <nav className="jhb-header__nav" aria-label="Primary actions">
          <a className="jhb-btn jhb-btn--call" href={TEL_HREF}>
            <span className="jhb-btn__icon" aria-hidden="true">
              <Phone className="jhb-icon jhb-icon--btn" strokeWidth={2} />
            </span>
            <span className="jhb-btn__label">Call Now</span>
          </a>
          <a className="jhb-btn jhb-btn--book" href="#appointment">
            Request Booking
          </a>
        </nav>
      </div>
    </header>
  );
}

function HeroSection() {
  return (
    <section className="jhb-hero" aria-labelledby="hero-heading">
      <div className="jhb-hero__photo" aria-hidden="true" />
      <div className="jhb-hero__glow" aria-hidden="true" />
      <div className="jhb-hero__mesh" aria-hidden="true" />
      <div className="jhb-inner jhb-hero__grid">
        <div className="jhb-hero__copy">
          <p className="jhb-eyebrow">Johannesburg North Plumbing Specialists</p>
          <h1 id="hero-heading" className="jhb-hero__title">
            Reliable Plumbing Services Built on 20+ Years of Trust
          </h1>
          <p className="jhb-hero__lead">
            Domestic, commercial and industrial plumbing services with qualified staff, emergency standby and fully equipped
            vehicles.
          </p>
          <div className="jhb-hero__actions">
            <a className="jhb-btn jhb-btn--hero-primary" href={TEL_HREF}>
              <Phone className="jhb-icon jhb-icon--btn" strokeWidth={2} aria-hidden />
              Call {TEL_DISPLAY}
            </a>
            <a className="jhb-btn jhb-btn--hero-secondary" href="#appointment">
              <CalendarPlus className="jhb-icon jhb-icon--btn" strokeWidth={2} aria-hidden />
              Request Appointment
            </a>
            <a className="jhb-btn jhb-btn--hero-ghost" href={TEL_HREF}>
              <AlertTriangle className="jhb-icon jhb-icon--btn" strokeWidth={2} aria-hidden />
              Emergency Help
            </a>
          </div>
          <ul className="jhb-trust-pills" aria-label="Trust highlights">
            <li>
              <Award className="jhb-icon jhb-icon--pill" strokeWidth={2} aria-hidden />
              20+ Years Experience
            </li>
            <li>
              <Clock className="jhb-icon jhb-icon--pill" strokeWidth={2} aria-hidden />
              24 Hour Standby
            </li>
            <li>
              <Truck className="jhb-icon jhb-icon--pill" strokeWidth={2} aria-hidden />
              9 Fully Equipped Vehicles
            </li>
            <li>
              <Building2 className="jhb-icon jhb-icon--pill" strokeWidth={2} aria-hidden />
              Domestic + Commercial + Industrial
            </li>
          </ul>
        </div>
        <aside className="jhb-hero__panel-wrap" aria-label="Service snapshot">
          <div className="jhb-service-panel">
            <div className="jhb-service-panel__header">
              <div>
                <p className="jhb-service-panel__label">Live dispatch</p>
                <p className="jhb-service-panel__title">Emergency standby</p>
              </div>
              <span className="jhb-live-pill">
                <span className="jhb-live-pill__dot" aria-hidden="true" />
                Active
              </span>
            </div>
            <p className="jhb-service-panel__intro">Qualified crew on call for urgent leaks, bursts and after-hours support.</p>
            <ul className="jhb-service-panel__list">
              {HERO_PANEL_SERVICES.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <div className="jhb-service-panel__metrics">
              <div>
                <span className="jhb-metric__value">20+</span>
                <span className="jhb-metric__label">Years</span>
              </div>
              <div>
                <span className="jhb-metric__value">9</span>
                <span className="jhb-metric__label">Vehicles</span>
              </div>
              <div>
                <span className="jhb-metric__value">24/7</span>
                <span className="jhb-metric__label">Standby</span>
              </div>
            </div>
            <a className="jhb-service-panel__cta" href={TEL_HREF}>
              Speak to dispatch — {TEL_DISPLAY}
            </a>
          </div>
        </aside>
      </div>
    </section>
  );
}

function TrustBar() {
  return (
    <div className="jhb-trust-bar">
      <div className="jhb-inner">
        <ul className="jhb-trust-bar__list">
          {TRUST_ITEMS.map(({ label, Icon }) => (
            <li key={label}>
              <Icon className="jhb-icon jhb-icon--trust" strokeWidth={2} aria-hidden />
              <span>{label}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function ServicesSection() {
  return (
    <section className="jhb-section jhb-section--light" id="services" aria-labelledby="services-heading">
      <div className="jhb-inner">
        <header className="jhb-section-head">
          <p className="jhb-eyebrow jhb-eyebrow--dark">What we offer</p>
          <h2 id="services-heading" className="jhb-section-title">
            Services built for homes, sites &amp; industry
          </h2>
          <p className="jhb-section-desc">
            One team for maintenance call-outs, specialist detection and large-scale installs — coordinated and on time.
          </p>
        </header>
        <div className="jhb-service-grid">
          {SERVICE_CATEGORIES.map(({ title, description, coverImage, coverAlt }) => (
            <article key={title} className="jhb-service-card">
              <div className="jhb-service-card__media">
                <img src={coverImage} alt={coverAlt} width={800} height={450} loading="lazy" decoding="async" />
              </div>
              <div className="jhb-service-card__body">
                <h3 className="jhb-service-card__title">{title}</h3>
                <p className="jhb-service-card__text">{description}</p>
                <a className="jhb-btn jhb-btn--card" href="#appointment">
                  Request Quote
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function EmergencyStrip() {
  return (
    <section className="jhb-strip-dark" aria-labelledby="emergency-heading">
      <div className="jhb-inner jhb-strip-dark__inner">
        <div>
          <h2 id="emergency-heading" className="jhb-strip-dark__title">
            Plumbing emergency after hours?
          </h2>
          <p className="jhb-strip-dark__text">Calls are diverted to an emergency cellphone after 17:00.</p>
        </div>
        <a className="jhb-btn jhb-btn--strip" href={TEL_HREF}>
          <Phone className="jhb-icon jhb-icon--btn" strokeWidth={2} aria-hidden />
          Call Now — {TEL_DISPLAY}
        </a>
      </div>
    </section>
  );
}

function WhySection() {
  return (
    <section className="jhb-section jhb-section--muted" aria-labelledby="why-heading">
      <div className="jhb-inner">
        <header className="jhb-section-head">
          <p className="jhb-eyebrow jhb-eyebrow--dark">Why JHB North Plumbing</p>
          <h2 id="why-heading" className="jhb-section-title">
            Built for speed, safety &amp; long-term reliability
          </h2>
        </header>
        <div className="jhb-why-grid">
          {WHY_CHOOSE.map(({ Icon, ...item }) => (
            <article key={item.title} className="jhb-why-card">
              <div className="jhb-why-card__icon-wrap" aria-hidden="true">
                <Icon className="jhb-icon jhb-icon--why" strokeWidth={1.75} />
              </div>
              <h3 className="jhb-why-card__title">{item.title}</h3>
              <p className="jhb-why-card__text">{item.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function ProjectsSection() {
  return (
    <section className="jhb-section jhb-section--light" aria-labelledby="projects-heading">
      <div className="jhb-inner">
        <header className="jhb-section-head">
          <p className="jhb-eyebrow jhb-eyebrow--dark">Projects &amp; experience</p>
          <h2 id="projects-heading" className="jhb-section-title">
            Credibility you can verify on the ground
          </h2>
          <p className="jhb-section-desc">
            From flagship hospitality to premium residential — our footprint spans key nodes across Gauteng.
          </p>
        </header>
        <div className="jhb-credibility">
          <div className="jhb-credibility__copy">
            <h3 className="jhb-credibility__title">Equipped fleet, local presence</h3>
            <p className="jhb-credibility__text">
              Nine fully stocked vehicles keep parts and tools on the road so we can respond quickly across Johannesburg North
              and surrounding estates — the same team you will see on commercial sites and residential call-outs.
            </p>
          </div>
          <figure className="jhb-credibility__figure">
            <img
              src={vanImg}
              alt="JHB North Plumbing branded service vehicle"
              width={960}
              height={720}
              loading="lazy"
              decoding="async"
            />
          </figure>
        </div>
        <div className="jhb-split-cards">
          <div className="jhb-info-card">
            <h3 className="jhb-info-card__title">Locations we regularly serve</h3>
            <ul className="jhb-chip-list">
              {PROJECT_LOCATIONS.map((loc) => (
                <li key={loc}>{loc}</li>
              ))}
            </ul>
          </div>
          <div className="jhb-info-card">
            <h3 className="jhb-info-card__title">Representative projects</h3>
            <ul className="jhb-project-list">
              {PROJECT_HIGHLIGHTS.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function ReferencesSection() {
  return (
    <section className="jhb-section jhb-section--dark-soft" aria-labelledby="refs-heading">
      <div className="jhb-inner">
        <header className="jhb-section-head jhb-section-head--on-dark jhb-section-head--refs">
          <p className="jhb-eyebrow">Client references</p>
          <h2 id="refs-heading" className="jhb-section-title">
            Trusted by leading developers &amp; contractors
          </h2>
          <p className="jhb-section-desc jhb-section-desc--on-dark">
            These are just a few of the clients we&apos;ve supported across residential, commercial and large-scale developments.
            Additional references available on request.
          </p>
        </header>
        <ul className="jhb-ref-grid">
          {CLIENT_REFERENCES.map((name) => (
            <li key={name} className="jhb-client-pill">
              {name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function BookingSection({ form, update, onSubmit }) {
  return (
    <section className="jhb-section jhb-section--booking" id="appointment" aria-labelledby="booking-heading">
      <div className="jhb-inner">
        <header className="jhb-section-head">
          <p className="jhb-eyebrow jhb-eyebrow--dark">Book a visit</p>
          <h2 id="booking-heading" className="jhb-section-title">
            Request an appointment
          </h2>
          <p className="jhb-section-desc">
            Share your details and we will confirm timing. For active leaks or bursts, call <a href={TEL_HREF}>{TEL_DISPLAY}</a>{" "}
            first.
          </p>
        </header>
        <div className="jhb-booking-shell">
          <div className="jhb-booking-card">
            <div className="jhb-booking-card__accent" aria-hidden="true" />
            <form className="jhb-booking-form" onSubmit={onSubmit}>
              <div className="jhb-form-grid">
                <div className="jhb-field">
                  <label htmlFor="firstName">First name</label>
                  <input
                    id="firstName"
                    required
                    autoComplete="given-name"
                    value={form.firstName}
                    onChange={(e) => update("firstName", e.target.value)}
                  />
                </div>
                <div className="jhb-field">
                  <label htmlFor="lastName">Last name</label>
                  <input
                    id="lastName"
                    required
                    autoComplete="family-name"
                    value={form.lastName}
                    onChange={(e) => update("lastName", e.target.value)}
                  />
                </div>
                <div className="jhb-field">
                  <label htmlFor="phone">Phone</label>
                  <input
                    id="phone"
                    required
                    type="tel"
                    autoComplete="tel"
                    placeholder={TEL_DISPLAY}
                    value={form.phone}
                    onChange={(e) => update("phone", e.target.value)}
                  />
                </div>
                <div className="jhb-field">
                  <label htmlFor="email">Email</label>
                  <input
                    id="email"
                    required
                    type="email"
                    autoComplete="email"
                    placeholder={EMAIL}
                    value={form.email}
                    onChange={(e) => update("email", e.target.value)}
                  />
                </div>
                <div className="jhb-field jhb-field--full">
                  <label htmlFor="area">Area</label>
                  <input
                    id="area"
                    required
                    autoComplete="address-level2"
                    placeholder="Suburb or area"
                    value={form.area}
                    onChange={(e) => update("area", e.target.value)}
                  />
                </div>
                <div className="jhb-field jhb-field--full">
                  <label htmlFor="service">Service needed</label>
                  <select id="service" required value={form.service} onChange={(e) => update("service", e.target.value)}>
                    <option value="">Select a service</option>
                    <option value="blocked-drain">Blocked drain</option>
                    <option value="burst-geyser">Burst geyser</option>
                    <option value="leaking-pipe">Leaking pipe</option>
                    <option value="leak-detection">Leak detection</option>
                    <option value="bathroom-renovation">Bathroom renovation</option>
                    <option value="commercial">Commercial plumbing</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="new-development">New development</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="jhb-field">
                  <label htmlFor="preferredDay">Preferred day</label>
                  <select id="preferredDay" value={form.preferredDay} onChange={(e) => update("preferredDay", e.target.value)}>
                    <option value="">No preference</option>
                    <option value="mon">Monday</option>
                    <option value="tue">Tuesday</option>
                    <option value="wed">Wednesday</option>
                    <option value="thu">Thursday</option>
                    <option value="fri">Friday</option>
                    <option value="sat">Saturday</option>
                    <option value="any-weekday">Any weekday</option>
                  </select>
                </div>
                <div className="jhb-field">
                  <label htmlFor="preferredTime">Preferred time</label>
                  <select
                    id="preferredTime"
                    value={form.preferredTime}
                    onChange={(e) => update("preferredTime", e.target.value)}
                  >
                    <option value="">No preference</option>
                    <option value="morning">Morning (07:00–11:00)</option>
                    <option value="mid">Midday (11:00–14:00)</option>
                    <option value="afternoon">Afternoon (14:00–17:00)</option>
                    <option value="any-office">Any office hours</option>
                  </select>
                </div>
                <div className="jhb-field jhb-field--full jhb-field--check">
                  <label>
                    <input type="checkbox" checked={form.emergency} onChange={(e) => update("emergency", e.target.checked)} />
                    This is an emergency — we will prioritise; please confirm by phone if urgent
                  </label>
                </div>
                <div className="jhb-field jhb-field--full">
                  <label htmlFor="message">Message</label>
                  <textarea id="message" rows={4} value={form.message} onChange={(e) => update("message", e.target.value)} />
                </div>
              </div>
              <div className="jhb-booking-actions">
                <button type="submit" className="jhb-btn jhb-btn--submit">
                  <Send className="jhb-icon jhb-icon--btn" strokeWidth={2} aria-hidden />
                  Submit booking request
                </button>
                <a className="jhb-btn jhb-btn--outline-dark" href={TEL_HREF}>
                  <Phone className="jhb-icon jhb-icon--btn" strokeWidth={2} aria-hidden />
                  Call Now
                </a>
                <a className="jhb-btn jhb-btn--whatsapp-outline" href={WHATSAPP_QUOTE_URL} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="jhb-icon jhb-icon--btn" strokeWidth={2} aria-hidden />
                  WhatsApp (optional)
                </a>
              </div>
              <p className="jhb-booking-foot">
                Prefer email? <a href={MAILTO}>{EMAIL}</a>
              </p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

function ContactSection() {
  return (
    <section className="jhb-section jhb-section--contact" id="contact" aria-labelledby="contact-heading">
      <div className="jhb-inner">
        <div className="jhb-contact-panel">
          <div className="jhb-contact-panel__grid">
            <div className="jhb-contact-panel__body">
              <header className="jhb-contact-panel__head">
                <p className="jhb-eyebrow jhb-eyebrow--dark">Contact</p>
                <h2 id="contact-heading" className="jhb-contact-panel__title">
                  Visit, call or write
                </h2>
                <p className="jhb-contact-panel__lede">
                  Office hours 07:00–17:00 with immediate answers; after-hours divert for emergencies.
                </p>
              </header>
              <dl className="jhb-contact-dl">
                <div>
                  <dt>Address</dt>
                  <dd>{ADDRESS}</dd>
                </div>
                <div>
                  <dt>Telephone</dt>
                  <dd>
                    <a href={TEL_HREF}>{TEL_DISPLAY}</a>
                  </dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd>
                    <a href={MAILTO}>{EMAIL}</a>
                  </dd>
                </div>
              </dl>
              <div className="jhb-contact-actions">
                <a className="jhb-btn jhb-btn--call" href={TEL_HREF}>
                  <Phone className="jhb-icon jhb-icon--btn" strokeWidth={2} aria-hidden />
                  Call {TEL_DISPLAY}
                </a>
                <a className="jhb-btn jhb-btn--book" href="#appointment">
                  <CalendarPlus className="jhb-icon jhb-icon--btn" strokeWidth={2} aria-hidden />
                  Request booking
                </a>
              </div>
            </div>
            <div className="jhb-contact-panel__map">
              <iframe
                title={`Map: ${ADDRESS}`}
                src={MAPS_EMBED_SRC}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function SiteFooter() {
  return (
    <footer className="jhb-footer">
      <div className="jhb-inner jhb-footer__inner">
        <p className="jhb-footer__line">
          <strong>JHB North Plumbing</strong>
          <span className="jhb-footer__sep" aria-hidden="true">
            ·
          </span>
          <a href={TEL_HREF}>{TEL_DISPLAY}</a>
          <span className="jhb-footer__sep" aria-hidden="true">
            ·
          </span>
          <a href={MAILTO}>{EMAIL}</a>
        </p>
        <p className="jhb-footer__demo">Demo redesign concept by GetSeen</p>
      </div>
    </footer>
  );
}

function MobileDock() {
  return (
    <nav className="jhb-dock" aria-label="Quick actions">
      <a className="jhb-dock__item" href={TEL_HREF}>
        <Phone className="jhb-icon jhb-icon--dock" strokeWidth={2} aria-hidden />
        Call
      </a>
      <a className="jhb-dock__item jhb-dock__item--primary" href="#appointment">
        <CalendarPlus className="jhb-icon jhb-icon--dock" strokeWidth={2} aria-hidden />
        Book
      </a>
      <a className="jhb-dock__item" href={TEL_HREF}>
        <AlertTriangle className="jhb-icon jhb-icon--dock" strokeWidth={2} aria-hidden />
        Emergency
      </a>
    </nav>
  );
}

function FloatActions() {
  return (
    <div className="jhb-fabs" aria-label="Floating shortcuts">
      <a className="jhb-fab jhb-fab--call" href={TEL_HREF} title={`Call ${TEL_DISPLAY}`}>
        <Phone className="jhb-icon jhb-icon--fab" strokeWidth={2} aria-hidden />
        <span className="jhb-visually-hidden">Call {TEL_DISPLAY}</span>
      </a>
      <a
        className="jhb-fab jhb-fab--wa"
        href={WHATSAPP_QUOTE_URL}
        target="_blank"
        rel="noopener noreferrer"
        title="WhatsApp quote"
      >
        <MessageCircle className="jhb-icon jhb-icon--fab" strokeWidth={2} aria-hidden />
        <span className="jhb-visually-hidden">WhatsApp quote</span>
      </a>
    </div>
  );
}

export default function App() {
  const [form, setForm] = useState(initialForm);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    alert(
      "Thank you. This is a demo form — connect your backend or email service to send bookings. For urgent help, call " +
        TEL_DISPLAY +
        "."
    );
  }

  return (
    <div className="jhb-site">
      <Header />
      <main id="top" className="jhb-main">
        <HeroSection />
        <TrustBar />
        <ServicesSection />
        <EmergencyStrip />
        <WhySection />
        <ProjectsSection />
        <ReferencesSection />
        <BookingSection form={form} update={update} onSubmit={handleSubmit} />
        <ContactSection />
      </main>
      <SiteFooter />
      <MobileDock />
      <FloatActions />
    </div>
  );
}
