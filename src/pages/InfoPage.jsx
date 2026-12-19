import AppShell from "../components/AppShell";

const PAGE_CONTENT = {
  about: {
    title: "About CivicCare",
    subtitle: "Smart India Hackathon 2025 — Problem Statement SIH25031",
    sections: [
      {
        heading: "Purpose",
        body: [
          "CivicCare is a crowdsourced civic issue reporting and resolution prototype designed for Smart India Hackathon 2025 (Problem Statement SIH25031, Government of Jharkhand — Clean & Green Technology).",
          "It enables citizens to submit potholes, garbage accumulation, water leaks, drainage blockages, and streetlight outages with photo evidence, GPS coordinates, and optional voice input in English or Hindi.",
        ],
      },
      {
        heading: "Key Capabilities",
        list: [
          "Automatic categorization, critical-hazard prioritization, and department routing.",
          "Transparent activity timelines with SLA countdown indicators.",
          "Mandatory after-photo resolution proof with citizen confirmation and rating.",
          "Public clustered map, duplicate detection, and department performance leaderboard.",
        ],
      },
      {
        heading: "Prototype Notice",
        body: [
          "CivicCare is a student hackathon prototype. It is not an official Government of India or Government of Jharkhand service.",
        ],
      },
    ],
  },
  help: {
    title: "Help & User Guide",
    subtitle: "How to report and track civic issues on CivicCare",
    sections: [
      {
        heading: "Reporting an Issue (Citizens)",
        list: [
          "Sign in or create a citizen account from the Login page.",
          "Open 'Report an Issue', fill in the title, verify auto-detected location or drag the map pin, describe the issue (or record a voice note), and attach up to 3 photos.",
          "Submit your complaint and note the reference ID (e.g. CC-202501) to track updates under 'My Complaints'.",
        ],
      },
      {
        heading: "Verifying Resolutions",
        body: [
          "When staff mark an issue as Resolved, they must upload an after-photo proof. Open the resolved report to compare before/after images, then Confirm & Rate or Reopen with a reason.",
        ],
      },
      {
        heading: "Accessibility Controls",
        body: [
          "Use the top utility bar to skip to main content, scale text size (A-, A, A+), enable High-Contrast mode, toggle Light/Dark theme, or switch between English and Hindi.",
        ],
      },
    ],
  },
  accessibility: {
    title: "Accessibility Statement",
    subtitle: "Designed following GIGW and WCAG 2.1 Level AA guidelines",
    sections: [
      {
        heading: "Our Commitment",
        body: [
          "CivicCare aims to provide an inclusive, accessible interface for all users, including people using screen readers, keyboard-only navigation, or adjusted text sizes.",
        ],
      },
      {
        heading: "Supported Accessibility Features",
        list: [
          "Semantic HTML landmarks (header, nav, main, footer) and skip-to-main-content link.",
          "Visible 3px keyboard focus indicators and focus-trapped dialogs closing with Escape.",
          "Text-size adjustment controls (A-, A, A+), High-Contrast toggle, and Light/Dark themes.",
          "Status badges paired with text labels and icons (never color alone).",
          "Bilingual English and Hindi interface using Noto Sans and Noto Sans Devanagari.",
          "Reduced-motion respect via prefers-reduced-motion media query.",
        ],
      },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    subtitle: "How prototype data is handled in CivicCare",
    sections: [
      {
        heading: "Data Collected",
        body: [
          "When using the prototype, CivicCare stores account details (name, email, role), report descriptions, uploaded issue photos, and GPS coordinates submitted by users.",
        ],
      },
      {
        heading: "Public Map Visibility",
        body: [
          "The Public Issue Map strips personal email addresses and exposes only issue descriptions, categories, statuses, locations, and upvote counts.",
        ],
      },
      {
        heading: "Prototype Advisory",
        body: [
          "Please do not submit sensitive personal identification numbers, financial details, or confidential documents into this SIH25031 prototype.",
        ],
      },
    ],
  },
  terms: {
    title: "Terms of Use",
    subtitle: "Acceptable use terms for the CivicCare SIH25031 prototype",
    sections: [
      {
        heading: "Demonstration Purpose",
        body: [
          "CivicCare is provided as an educational and hackathon demonstration project for Smart India Hackathon 2025. Reports submitted are not routed to live municipal offices.",
        ],
      },
      {
        heading: "Acceptable Use",
        list: [
          "Submit accurate, respectful reports free from abusive or unlawful content.",
          "Do not attempt to bypass rate limits or upload malicious files.",
          "Administrators may hide or flag spam or duplicate reports.",
        ],
      },
    ],
  },
};

export default function InfoPage({ page = "about" }) {
  const data = PAGE_CONTENT[page] || PAGE_CONTENT.about;

  return (
    <AppShell
      title={data.title}
      subtitle={data.subtitle}
      breadcrumbs={[{ label: "Home", to: "/login" }, { label: data.title }]}
    >
      <article className="prose-card">
        {data.sections.map((section) => (
          <section key={section.heading}>
            <h2>{section.heading}</h2>
            {section.body?.map((p, idx) => <p key={idx}>{p}</p>)}
            {section.list && (
              <ul>
                {section.list.map((item, idx) => <li key={idx}>{item}</li>)}
              </ul>
            )}
          </section>
        ))}
      </article>
    </AppShell>
  );
}
