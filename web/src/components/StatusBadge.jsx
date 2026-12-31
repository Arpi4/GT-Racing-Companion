import React from "react";

const STATUS_STYLES = {
  scheduled: { label: "Következik", className: "badge badge-warning" },
  completed: { label: "Befejezve", className: "badge badge-success" },
  cancelled: { label: "Lemondva", className: "badge badge-danger" }
};

export default function StatusBadge({ status }) {
  const meta = STATUS_STYLES[status] || { label: String(status || "-"), className: "badge" };
  return <span className={meta.className}>{meta.label}</span>;
}

