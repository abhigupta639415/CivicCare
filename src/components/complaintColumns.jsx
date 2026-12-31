import { PriorityBadge, SlaBadge, StatusBadge } from "./Badges";
import { getCategory } from "../utils/categories";
import { getVotes } from "../utils/journey";
import { formatDate } from "../utils/format";

/** Every column a list of complaints can have. Each page picks the ones its reader needs. */
export default function complaintColumns({ t, i18n }, { onOpen, sub } = {}) {
  return {
    title: {
      key: "title",
      header: t("issue.title"),
      isLead: true,
      render: (issue) => (
        <>
          <span className="table__title">
            {onOpen ? (
              <button type="button" onClick={() => onOpen(issue)}>
                {issue.title}
              </button>
            ) : (
              issue.title
            )}
          </span>
          <span className="table__sub">{sub ? sub(issue) : `${issue.id}, ${t(`category.${getCategory(issue.category).slug}`)}`}</span>
        </>
      ),
    },
    department: { key: "department", header: t("issue.department"), render: (issue) => t(`department.${issue.department}`, issue.department) },
    lodged: { key: "lodged", header: t("issue.lodged"), className: "nowrap", render: (issue) => formatDate(issue.createdAt, i18n.language) },
    priority: { key: "priority", header: t("issue.urgency"), render: (issue) => <PriorityBadge priority={issue.priority} /> },
    due: { key: "due", header: t("issue.due"), render: (issue) => <SlaBadge issue={issue} /> },
    status: { key: "status", header: t("issue.status"), render: (issue) => <StatusBadge status={issue.status} /> },
    assignedTo: { key: "assignedTo", header: t("issue.assignedTo"), render: (issue) => issue.assignedTo || <span className="muted">{t("issue.nobody")}</span> },
    votes: { key: "votes", header: t("issue.votes"), isNumber: true, render: getVotes },
  };
}
