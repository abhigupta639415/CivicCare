import { useTranslation } from "react-i18next";
import Page from "../components/Page";
import { INFO } from "../i18n/info";

export default function InfoPage({ page }) {
  const { i18n } = useTranslation();
  const { title, subtitle, sections } = (INFO[i18n.language] || INFO.en)[page];

  return (
    <Page title={title} subtitle={subtitle}>
      <article className="panel prose">
        {sections.map((section) => (
          <section key={section.heading}>
            <h2>{section.heading}</h2>
            {section.body?.map((text) => (
              <p key={text}>{text}</p>
            ))}
            {section.list && (
              <ul>
                {section.list.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </article>
    </Page>
  );
}
