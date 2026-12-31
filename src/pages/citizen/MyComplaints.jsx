import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { AnimatePresence } from "motion/react";
import { useAuth } from "../../context/AuthContext";
import { confirmResolution, getIssues, toggleUpvote } from "../../api";
import useIssues from "../../hooks/useIssues";
import useSelectedIssue from "../../hooks/useSelectedIssue";
import { countByStatus } from "../../utils/journey";
import DataTable from "../../components/DataTable";
import FilterTabs from "../../components/FilterTabs";
import IssueSheet from "../../components/IssueSheet";
import Page from "../../components/Page";
import complaintColumns from "../../components/complaintColumns";
import { LodgeButton } from "../../components/Header";
import { EmptyState, LoadError, Loading } from "../../components/States";

const fetchMine = () => getIssues({ reporterId: "me" });

export default function MyComplaints() {
  const translation = useTranslation();
  const { t } = translation;
  const { user } = useAuth();
  const { issues, error, refresh, replace } = useIssues(fetchMine);
  const { selected, open, close } = useSelectedIssue(issues);
  const [filter, setFilter] = useState("All");

  const handleUpvote = useCallback(async (id) => replace(await toggleUpvote(id, user.id)), [replace, user.id]);
  const handleConfirm = async (id, answer) => replace(await confirmResolution(id, answer));

  const counts = countByStatus(issues || []);
  const shown = (issues || []).filter((issue) => filter === "All" || issue.status === filter);
  const { title, department, lodged, priority, due, status } = complaintColumns(translation, { onOpen: open });

  return (
    <Page title={t("nav.myComplaints")} subtitle={t("mine.subtitle")}>
      {error && <LoadError message={error} onRetry={refresh} />}
      {!issues && !error && <Loading />}
      {issues?.length === 0 && (
        <EmptyState title={t("home.emptyTitle")} text={t("home.emptyText")}>
          <LodgeButton />
        </EmptyState>
      )}
      {issues?.length > 0 && (
        <>
          <div className="toolbar">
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
          {shown.length > 0 ? (
            <div className="panel">
              <DataTable columns={[title, department, lodged, priority, due, status]} rows={shown} caption={t("nav.myComplaints")} />
            </div>
          ) : (
            <EmptyState title={t("mine.noneTitle", { status: t(`status.${filter}`) })} text={t("mine.noneText")} />
          )}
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
