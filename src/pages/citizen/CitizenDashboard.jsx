import { useCallback } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AnimatePresence } from "motion/react";
import { CheckCircle2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { confirmResolution, getIssues, toggleUpvote } from "../../api";
import useIssues from "../../hooks/useIssues";
import useSelectedIssue from "../../hooks/useSelectedIssue";
import { countByStatus, needsConfirmation } from "../../utils/journey";
import DataTable from "../../components/DataTable";
import Figures from "../../components/Figures";
import IssueSheet from "../../components/IssueSheet";
import Page from "../../components/Page";
import Progress from "../../components/Progress";
import complaintColumns from "../../components/complaintColumns";
import { LodgeButton } from "../../components/Header";
import { EmptyState, LoadError, Loading } from "../../components/States";

const fetchMine = () => getIssues({ reporterId: "me" });
const RECENT = 5;

export default function CitizenDashboard() {
  const translation = useTranslation();
  const { t } = translation;
  const { user } = useAuth();
  const { issues, error, refresh, replace } = useIssues(fetchMine);
  const { selected, open, close } = useSelectedIssue(issues);

  const handleUpvote = useCallback(async (id) => replace(await toggleUpvote(id, user.id)), [replace, user.id]);
  const handleConfirm = async (id, answer) => replace(await confirmResolution(id, answer));

  const counts = countByStatus(issues || []);
  const waiting = (issues || []).filter(needsConfirmation);
  const openCount = counts.total - counts.resolved;
  const { title, lodged, due, status } = complaintColumns(translation, { onOpen: open });

  return (
    <Page
      isHome
      title={t("citizenWelcome", { name: user.name.split(" ")[0] })}
      subtitle={issues ? t(openCount ? "home.open" : "home.nothingOpen", { count: openCount }) : t("citizenSubtitle")}
    >
      {error && <LoadError message={error} onRetry={refresh} />}
      {!issues && !error && <Loading />}
      {issues?.length === 0 && (
        <EmptyState title={t("home.emptyTitle")} text={t("home.emptyText")}>
          <LodgeButton />
        </EmptyState>
      )}
      {issues?.length > 0 && (
        <div className="stack">
          <section className="panel" aria-labelledby="figures">
            <div className="panel__head">
              <h2 id="figures">{t("home.figures")}</h2>
            </div>
            <Figures counts={counts} show={["total", "pending", "inProgress", "resolved"]} />
          </section>

          {waiting.length > 0 && (
            <div className="ask">
              <CheckCircle2 size={24} strokeWidth={2} aria-hidden="true" />
              <p>
                <strong>{t("home.askTitle", { count: waiting.length })}</strong> {waiting[0].title}
              </p>
              <button type="button" className="btn btn-primary" onClick={() => open(waiting[0])}>
                {t("home.askButton")}
              </button>
            </div>
          )}

          <section className="panel" aria-labelledby="recent">
            <div className="panel__head">
              <h2 id="recent">{t("common.recentReports")}</h2>
              <Link to="/citizen/complaints">{t("common.viewAll")}</Link>
            </div>
            <DataTable columns={[title, lodged, due, status]} rows={issues.slice(0, RECENT)} caption={t("common.recentReports")} />
          </section>

          <section className="panel" aria-labelledby="way">
            <div className="panel__head">
              <h2 id="way">{t("way.title")}</h2>
              <Link to="/help">{t("footer.help")}</Link>
            </div>
            <div className="panel__body">
              <Progress />
            </div>
          </section>
        </div>
      )}
      <AnimatePresence>
        {selected && (
          <IssueSheet key={selected.id} issue={selected} currentUser={user} onClose={close} onConfirm={handleConfirm} onUpvote={handleUpvote} />
        )}
      </AnimatePresence>
    </Page>
  );
}
