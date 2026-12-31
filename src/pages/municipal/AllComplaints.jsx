import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { AnimatePresence } from "motion/react";
import { Search } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { DEPARTMENTS, assignIssue, flagIssue, getIssues, getWorkers, mergeIssues, updateIssueStatus } from "../../api";
import useIssues from "../../hooks/useIssues";
import useSelectedIssue from "../../hooks/useSelectedIssue";
import DataTable from "../../components/DataTable";
import FilterTabs from "../../components/FilterTabs";
import IssueSheet from "../../components/IssueSheet";
import Page from "../../components/Page";
import complaintColumns from "../../components/complaintColumns";
import { EmptyState, LoadError, Loading } from "../../components/States";
import { countByStatus, getAddress, getDeadline } from "../../utils/journey";

export default function AllComplaints() {
  const translation = useTranslation();
  const { t } = translation;
  const { user } = useAuth();
  const [workers, setWorkers] = useState([]);
  const [department, setDepartment] = useState("All");
  const [status, setStatus] = useState("All");
  const [isShowingHidden, setIsShowingHidden] = useState(false);
  const [search, setSearch] = useState("");

  const fetchAll = useCallback(() => getIssues({ includeHidden: isShowingHidden ? "true" : undefined }), [isShowingHidden]);
  const { issues, error, refresh, replace } = useIssues(fetchAll);
  const { selected, open, close } = useSelectedIssue(issues);

  useEffect(() => {
    getWorkers().then(setWorkers).catch(() => {});
  }, []);

  // Department and search narrow the list first, so the figures on the tabs match what is shown.
  const narrowed = useMemo(() => {
    const words = search.trim().toLowerCase();
    return (issues || []).filter(
      (issue) =>
        (department === "All" || issue.department === department) &&
        (!words || [issue.title, issue.id, getAddress(issue)].some((value) => value?.toLowerCase().includes(words)))
    );
  }, [issues, department, search]);
  const counts = issues ? countByStatus(narrowed) : {}; // No zeros while the list is still coming
  const rows = narrowed.filter((issue) =>
    status === "Late" ? getDeadline(issue)?.isLate : status === "All" || issue.status === status
  );

  const columns = complaintColumns(translation, {
    onOpen: open,
    sub: (issue) => (
      <>
        {issue.id}, {t(`department.${issue.department}`, issue.department)}{" "}
        {issue.isHidden && <span className="badge pill-danger">{t("moderate.isHidden")}</span>}
      </>
    ),
  });
  const shownColumns = ["title", "lodged", "priority", "due", "status", "assignedTo", "votes"].map((key) => columns[key]);

  return (
    <Page title={t("nav.allComplaints")} subtitle={t("all.subtitle")}>
      <div className="toolbar">
        <FilterTabs
          label={t("mine.filter")}
          value={status}
          onChange={setStatus}
          options={[
            { value: "All", label: t("common.all"), count: counts.total },
            { value: "Late", label: t("stats.overdue"), count: counts.overdue },
            { value: "Pending", label: t("status.Pending"), count: counts.pending },
            { value: "In Progress", label: t("status.In Progress"), count: counts.inProgress },
            { value: "Resolved", label: t("status.Resolved"), count: counts.resolved },
          ]}
        />
        <div className="toolbar__row">
          <span className="search">
            <Search size={18} strokeWidth={2} aria-hidden="true" />
            <input
              type="search"
              className="input"
              aria-label={t("all.search")}
              placeholder={t("all.search")}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </span>
          <select className="select" aria-label={t("issue.department")} value={department} onChange={(event) => setDepartment(event.target.value)}>
            <option value="All">{t("all.anyDepartment")}</option>
            {DEPARTMENTS.map((name) => (
              <option key={name} value={name}>
                {t(`department.${name}`)}
              </option>
            ))}
          </select>
          <label className="check">
            <input type="checkbox" checked={isShowingHidden} onChange={(event) => setIsShowingHidden(event.target.checked)} />
            {t("all.showHidden")}
          </label>
        </div>
      </div>

      {error && <LoadError message={error} onRetry={refresh} />}
      {!issues && !error && <Loading />}
      {issues && rows.length === 0 && <EmptyState title={t("all.noneTitle")} text={t("all.noneText")} />}
      {rows.length > 0 && (
        <div className="panel">
          <DataTable columns={shownColumns} rows={rows} caption={t("nav.allComplaints")} />
        </div>
      )}

      <AnimatePresence>
        {selected && (
          <IssueSheet
            key={selected.id}
            issue={selected}
            currentUser={user}
            workers={workers}
            onClose={close}
            onUpdateStatus={async (id, next, note, extras) =>
              replace(await updateIssueStatus(id, next, note, { ...extras, actorName: user.name }))
            }
            onAssign={async (id, workerId) => replace(await assignIssue(id, workerId))}
            onFlag={async (id, payload) => {
              await flagIssue(id, payload);
              await refresh();
            }}
            onMerge={async (primaryId, duplicateId) => {
              await mergeIssues(primaryId, duplicateId);
              await refresh();
            }}
          />
        )}
      </AnimatePresence>
    </Page>
  );
}
