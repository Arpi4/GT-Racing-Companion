import React, { useMemo, useState } from "react";
import Modal from "./Modal";
import StatusBadge from "./StatusBadge";

function formatValue(value) {
  if (value === null || value === undefined) return "-";
  if (Array.isArray(value)) return value.join(", ");
  return String(value);
}

function coerceValue(key, rawValue, sampleValue) {
  if (rawValue === "" || rawValue === null || rawValue === undefined) {
    if (typeof sampleValue === "number") return 0;
    return "";
  }
  if (typeof sampleValue === "number") {
    const n = Number(rawValue);
    return Number.isFinite(n) ? n : sampleValue;
  }
  return String(rawValue);
}

export default function EntityTable({
  title,
  columns,
  rows,
  canCreate,
  canEdit,
  canDelete,
  onCreate,
  onUpdate,
  onDelete
}) {
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [modalType, setModalType] = useState(null); // "details" | "create" | "edit" | "delete"
  const [modalRow, setModalRow] = useState(null);
  const [formValues, setFormValues] = useState({});

  const localRows = rows || [];
  const statusColumn = useMemo(() => columns.find((c) => c.key === "status") || null, [columns]);
  const sampleRow = useMemo(() => localRows[0] || {}, [localRows]);

  const statusOptions = useMemo(() => {
    if (!statusColumn) return [];
    return Array.from(new Set(localRows.map((r) => r[statusColumn.key]))).filter(Boolean);
  }, [localRows, statusColumn]);

  const filteredRows = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return localRows.filter((row) => {
      if (statusColumn && statusFilter !== "all" && row[statusColumn.key] !== statusFilter)
        return false;

      if (!q) return true;
      return columns.some((c) => {
        const v = row?.[c.key];
        if (v === null || v === undefined) return false;
        if (Array.isArray(v)) return v.join(", ").toLowerCase().includes(q);
        return String(v).toLowerCase().includes(q);
      });
    });
  }, [localRows, searchText, statusColumn, statusFilter, columns]);

  const openCreate = () => {
    const defaults = {};
    for (const col of columns) {
      const v = sampleRow[col.key];
      defaults[col.key] = typeof v === "number" ? 0 : "";
    }
    setFormValues(defaults);
    setModalRow(null);
    setModalType("create");
  };

  const openEdit = (row) => {
    setFormValues(
      columns.reduce((acc, col) => {
        acc[col.key] = row[col.key];
        return acc;
      }, {})
    );
    setModalRow(row);
    setModalType("edit");
  };

  const openDetails = (row) => {
    setModalRow(row);
    setModalType("details");
  };

  const openDelete = (row) => {
    setModalRow(row);
    setModalType("delete");
  };

  const closeModal = () => {
    setModalType(null);
    setModalRow(null);
    setFormValues({});
  };

  const saveForm = () => {
    if (modalType !== "create" && modalType !== "edit") return;

    const normalized = {};
    for (const col of columns) {
      normalized[col.key] = coerceValue(col.key, formValues[col.key], sampleRow[col.key]);
    }

    if (modalType === "create") {
      const id = `item-${Date.now()}`;
      Promise.resolve(onCreate?.({ id, ...normalized })).then(closeModal);
      return;
    }

    if (modalType === "edit" && modalRow?.id) {
      Promise.resolve(onUpdate?.(modalRow.id, normalized)).then(closeModal);
    }
  };

  const confirmDelete = () => {
    if (modalType !== "delete" || !modalRow?.id) return;
    Promise.resolve(onDelete?.(modalRow.id)).then(closeModal);
  };

  return (
    <section className="card">
      <div className="card-header">
        <h2>{title}</h2>

        <div className="actions">
          {canCreate ? (
            <button className="btn btn-primary" type="button" onClick={openCreate}>
              Új
            </button>
          ) : null}
        </div>
      </div>

      <div className="entity-toolbar">
        <input
          className="input"
          placeholder="Keresés..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
        <span className="result-count">
          Találat: {filteredRows.length} / {localRows.length}
        </span>
        {statusColumn ? (
          <select
            className="select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">Minden státusz</option>
            {statusOptions.map((s) => (
              <option key={s} value={s}>
                {String(s)}
              </option>
            ))}
          </select>
        ) : null}
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.key}>{column.label}</th>
              ))}
              <th>Műveletek</th>
            </tr>
          </thead>
          <tbody>
            {filteredRows.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 1} className="empty-cell">
                  Nincs találat
                </td>
              </tr>
            ) : (
              filteredRows.map((row) => (
                <tr key={row.id}>
                  {columns.map((column) => (
                    <td key={`${row.id}-${column.key}`}>
                      {column.key === "status" ? (
                        <StatusBadge status={row[column.key]} />
                      ) : (
                        formatValue(row[column.key])
                      )}
                    </td>
                  ))}
                  <td className="row-actions">
                    <button className="btn" type="button" onClick={() => openDetails(row)}>
                      Részletek
                    </button>
                    {canEdit ? (
                      <button className="btn" type="button" onClick={() => openEdit(row)}>
                        Szerkesztés
                      </button>
                    ) : null}
                    {canDelete ? (
                      <button className="btn btn-danger" type="button" onClick={() => openDelete(row)}>
                        Törlés
                      </button>
                    ) : null}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="mobile-list">
        {filteredRows.length === 0 ? (
          <div className="mobile-card muted">Nincs találat</div>
        ) : (
          filteredRows.map((row) => (
            <article className="mobile-card" key={`mobile-${row.id}`}>
              {columns.map((column) => (
                <div className="mobile-row" key={`mobile-${row.id}-${column.key}`}>
                  <span className="mobile-key">{column.label}</span>
                  <span className="mobile-value">
                    {column.key === "status" ? (
                      <StatusBadge status={row[column.key]} />
                    ) : (
                      formatValue(row[column.key])
                    )}
                  </span>
                </div>
              ))}
              <div className="mobile-actions">
                <button className="btn" type="button" onClick={() => openDetails(row)}>
                  Részletek
                </button>
                {canEdit ? (
                  <button className="btn" type="button" onClick={() => openEdit(row)}>
                    Szerkesztés
                  </button>
                ) : null}
                {canDelete ? (
                  <button className="btn btn-danger" type="button" onClick={() => openDelete(row)}>
                    Törlés
                  </button>
                ) : null}
              </div>
            </article>
          ))
        )}
      </div>

      <Modal
        open={modalType === "details"}
        title="Részletek"
        onClose={closeModal}
      >
        {modalRow ? (
          <div className="details-grid">
            {columns.map((col) => (
              <div className="details-row" key={col.key}>
                <div className="details-key">{col.label}</div>
                <div className="details-value">
                  {col.key === "status" ? (
                    <StatusBadge status={modalRow[col.key]} />
                  ) : (
                    formatValue(modalRow[col.key])
                  )}
                </div>
              </div>
            ))}
            <div className="details-row">
              <div className="details-key">id</div>
              <div className="details-value">{formatValue(modalRow.id)}</div>
            </div>
          </div>
        ) : null}
      </Modal>

      <Modal
        open={modalType === "delete"}
        title="Törlés megerősítése"
        onClose={closeModal}
        footer={
          <div className="modal-actions">
            <button className="btn" type="button" onClick={closeModal}>
              Mégse
            </button>
            <button className="btn btn-danger" type="button" onClick={confirmDelete}>
              Törlés
            </button>
          </div>
        }
      >
        <p className="muted">
          Biztosan törlöd ezt a rekordot? (Lokális mock adatból törlünk, backend nélkül.)
        </p>
      </Modal>

      <Modal
        open={modalType === "create" || modalType === "edit"}
        title={modalType === "edit" ? "Szerkesztés" : "Új rekord"}
        onClose={closeModal}
        footer={
          <div className="modal-actions">
            <button className="btn" type="button" onClick={closeModal}>
              Mégse
            </button>
            <button className="btn btn-primary" type="button" onClick={saveForm}>
              Mentés
            </button>
          </div>
        }
      >
        <div className="form-grid">
          {columns.map((col) => {
            const sampleValue = sampleRow[col.key];
            const v = formValues[col.key];
            const inputType =
              col.key === "date" || col.key === "sessionDate" ? "date" : typeof sampleValue === "number" ? "number" : "text";

            return (
              <label className="form-field" key={col.key}>
                <span className="form-label">{col.label}</span>
                <input
                  className="input"
                  type={inputType}
                  value={v ?? ""}
                  onChange={(e) =>
                    setFormValues((prev) => ({
                      ...prev,
                      [col.key]: e.target.value
                    }))
                  }
                />
              </label>
            );
          })}
        </div>
      </Modal>
    </section>
  );
}
