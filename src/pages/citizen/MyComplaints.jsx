import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useAuth } from "../../context/AuthContext";
import { confirmResolution, getIssues, toggleUpvote } from "../../api";
import useIssues from "../../hooks/useIssues";
import useSelectedIssue from "../../hooks/useSelectedIssue";
import { countByStatus } from "../../utils/journey";
import FilterTabs from "../../components/FilterTabs";
import IssueCard from "../../components/IssueCard";
import IssueSheet from "../../components/IssueSheet";
import Page from "../../components/Page";
import { EmptyState, LoadError, Loading } from "../../components/States";

const fetchMine = () => getIssues({ reporterId: "me" });

export default function MyComplaints() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { issues, error, refresh, replace } = useIssues(fetchMine);
  const { selected, open, close } = useSelectedIssue(issues);
  const [filter, setFilter] = useState("All");

  const handleUpvote = useCallback(async (id) => replace(await toggleUpvote(id, user.id)), [replace, user.id]);
  const handleConfirm = async (id, answer) => replace(await confirmResolution(id, answer));

  const counts = countByStatus(issues || []);
  const shown = (issues || []).filter((issue) => filter === "All" || issue.status === filter);

  return (
    <Page title={t("nav.myComplaints")} subtitle={t("mine.subtitle")}>
      {error && <LoadError message={error} onRetry={refresh} />}
      {!issues && !error && <Loading />}
      {issues?.length === 0 && (
        <EmptyState title={t("home.emptyTitle")} text={t("home.emptyText")}>
          <Link to="/citizen/report" className="btn btn-signal">
            {t("nav.reportIssue")}
          </Link>
        </EmptyState>
      )}
      {issues?.length > 0 && (
        <>
          <div style={{ marginBottom: "1.25rem" }}>
            <FilterTabs
              label={t("mine.filter")}
              value={filter}
              onChange={setFilter}
              options={[
                { value: "All", label: t("common.all"), count: counts.total },
                { value: "Pending", label: t("status.Pending"), count: counts.pending },
                { value: "In Progress", label: t("status.In Progress"), count: counts.inProgress },
                { value: "Resolved", label: t("status.Resolved"), count: counts.resolved },
              ]}
            />
          </div>
          <ul className="cards">
            <AnimatePresence mode="popLayout" initial={false}>
              {shown.map((issue) => (
                <m.li
                  key={issue.id}
                  layout
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.15 } }}
                >
                  <IssueCard issue={issue} currentUserId={user.id} onOpen={open} onUpvote={handleUpvote} />
                </m.li>
              ))}
            </AnimatePresence>
          </ul>
          {shown.length === 0 && <EmptyState title={t("mine.noneTitle", { status: t(`status.${filter}`) })} text={t("mine.noneText")} />}
        </>
      )}
      <AnimatePresence>
        {selected && (
          <IssueSheet key={selected.id} issue={selected} currentUser={user} onClose={close} onConfirm={handleConfirm} onUpvote={handleUpvote} />
        )}
      </AnimatePresence>
    </Page>
  );
}
