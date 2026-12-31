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
import { PriorityBadge, SlaBadge, StatusBadge } from "../../components/Badges";
import { EmptyState, LoadError, Loading } from "../../components/States";
import { countByStatus, getAddress, getDeadline, getVotes } from "../../utils/journey";

export default function AllComplaints() {
  const { t } = useTranslation();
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

  const columns = [
    {
      key: "title",
      header: t("issue.title"),
      isLead: true,
      render: (issue) => (
        <span className="table__title">
          <button type="button" onClick={() => open(issue)}>
            {issue.title}
          </button>
          <span className="table__sub small" style={{ display: "block", fontWeight: 400 }}>
            {issue.id}, {t(`department.${issue.department}`, issue.department)}
            {issue.isHidden && <span className="badge pill-danger" style={{ marginLeft: "0.5rem" }}>{t("moderate.isHidden")}</span>}
          </span>
        </span>
      ),
    },
    { key: "priority", header: t("issue.urgency"), render: (issue) => <PriorityBadge priority={issue.priority} /> },
    { key: "sla", header: t("issue.due"), render: (issue) => <SlaBadge issue={issue} /> },
    { key: "status", header: t("issue.status"), render: (issue) => <StatusBadge status={issue.status} /> },
    { key: "assignedTo", header: t("issue.assignedTo"), render: (issue) => issue.assignedTo || <span className="muted">{t("issue.nobody")}</span> },
    { key: "votes", header: t("issue.votes"), isNumber: true, render: getVotes },
  ];

  return (
    <Page title={t("nav.allComplaints")} subtitle={t("all.subtitle")}>
      <div className="toolbar">
        <FilterTabs
          label={t("mine.filter")}
          value={status}
          onChange={setStatus}
          options={[
            { value: "All", label: t("common.all"), count: counts.total },
            { value: "Late", label: t("chart.overdue"), count: counts.overdue },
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
      {!issues && !error && <Loading shape="rows" />}
      {issues && rows.length === 0 && <EmptyState title={t("all.noneTitle")} text={t("all.noneText")} />}
      {rows.length > 0 && (
        <div className="panel">
          <DataTable columns={columns} rows={rows} caption={t("nav.allComplaints")} />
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
