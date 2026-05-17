"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import s from "./page.module.css";

type TaskStatus = "pending" | "in_progress" | "done";
type Filter = TaskStatus | "all";

type Task = {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  due_date: string | null;
  created_at: string;
};

type FormData = {
  title: string;
  description: string;
  status: TaskStatus;
  due_date: string;
};

const EMPTY_FORM: FormData = {
  title: "",
  description: "",
  status: "pending",
  due_date: "",
};

const STATUS_META: Record<
  TaskStatus,
  { label: string; cls: string; dot: string }
> = {
  pending:     { label: "pending",     cls: s.statusPending,    dot: s.dotPending    },
  in_progress: { label: "in progress", cls: s.statusInProgress, dot: s.dotInProgress },
  done:        { label: "done",        cls: s.statusDone,       dot: s.dotDone       },
};

const FILTER_LABELS: Record<Filter, string> = {
  all:         "all",
  pending:     "pending",
  in_progress: "in progress",
  done:        "done",
};

function formatDate(d: string | null) {
  if (!d) return null;
  const [y, m, day] = d.split("-");
  const months = ["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];
  return `${months[Number(m) - 1]} ${day}, ${y}`;
}

function padId(id: number) {
  return `#${String(id).padStart(3, "0")}`;
}

export default function TasksPage() {
  const [tasks, setTasks]         = useState<Task[]>([]);
  const [filter, setFilter]       = useState<Filter>("all");
  const [loading, setLoading]     = useState(true);
  const [drawerOpen, setDrawer]   = useState(false);
  const [editing, setEditing]     = useState<Task | null>(null);
  const [form, setForm]           = useState<FormData>(EMPTY_FORM);
  const [submitting, setSub]      = useState(false);
  const [fieldErrors, setFE]      = useState<Record<string, string[]>>({});
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [deleting, setDeleting]   = useState(false);
  const [flash, setFlash]         = useState<string | null>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch("/api/tasks");
      setTasks(await r.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (drawerOpen) setTimeout(() => titleRef.current?.focus(), 60);
  }, [drawerOpen]);

  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(null), 2400);
    return () => clearTimeout(t);
  }, [flash]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFE({});
    setDrawer(true);
  };

  const openEdit = (task: Task) => {
    setEditing(task);
    setForm({
      title:       task.title,
      description: task.description ?? "",
      status:      task.status,
      due_date:    task.due_date ?? "",
    });
    setFE({});
    setDrawer(true);
  };

  const closeDrawer = () => { setDrawer(false); setEditing(null); setFE({}); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSub(true);
    setFE({});

    const body = {
      title:       form.title,
      status:      form.status,
      description: form.description || undefined,
      due_date:    form.due_date    || undefined,
    };

    const url    = editing ? `/api/tasks/${editing.id}` : "/api/tasks";
    const method = editing ? "PUT" : "POST";

    const r = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    setSub(false);

    if (!r.ok) {
      const data = await r.json();
      setFE(data.errors ?? {});
      return;
    }

    closeDrawer();
    await load();
    setFlash(editing ? "Task updated." : "Task created.");
  };

  const handleDelete = async (id: number) => {
    setDeleting(true);
    await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    setDeleting(false);
    setConfirmId(null);
    setTasks((prev) => prev.filter((t) => t.id !== id));
    setFlash("Task deleted.");
  };

  const filtered = filter === "all" ? tasks : tasks.filter((t) => t.status === filter);
  const counts: Record<Filter, number> = {
    all:         tasks.length,
    pending:     tasks.filter((t) => t.status === "pending").length,
    in_progress: tasks.filter((t) => t.status === "in_progress").length,
    done:        tasks.filter((t) => t.status === "done").length,
  };

  return (
    <div className={s.root}>
      {/* ── HEADER ── */}
      <header className={s.header}>
        <div className={s.headerInner}>
          <div className={s.brand}>
            <span className={s.brandSlash}>//</span>
            <span className={s.brandName}>tasks</span>
          </div>
          <button className={s.newBtn} onClick={openCreate}>
            <span className={s.plus}>+</span> new task
          </button>
        </div>
      </header>

      <main className={s.main}>
        {/* ── FILTER TABS ── */}
        <nav className={s.filters}>
          {(["all", "pending", "in_progress", "done"] as Filter[]).map((f) => (
            <button
              key={f}
              className={`${s.filterTab} ${filter === f ? s.filterActive : ""}`}
              onClick={() => setFilter(f)}
            >
              {FILTER_LABELS[f]}
              <span className={`${s.count} ${filter === f ? s.countActive : ""}`}>
                {counts[f]}
              </span>
            </button>
          ))}
        </nav>

        {/* ── FLASH ── */}
        {flash && <div className={s.flash}>{flash}</div>}

        {/* ── TABLE ── */}
        <div className={s.tableWrap}>
          {loading ? (
            <div className={s.state}>
              {[...Array(4)].map((_, i) => (
                <div key={i} className={s.skeleton} style={{ "--i": i } as React.CSSProperties} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className={s.state}>
              <p className={s.empty}>
                {filter === "all" ? "no tasks yet" : `no ${FILTER_LABELS[filter]} tasks`}
              </p>
              {filter === "all" && (
                <button className={s.emptyCreate} onClick={openCreate}>
                  create first task →
                </button>
              )}
            </div>
          ) : (
            <table className={s.table}>
              <thead>
                <tr>
                  <th className={s.thId}>id</th>
                  <th className={s.thTitle}>title</th>
                  <th className={s.thStatus}>status</th>
                  <th className={s.thDate}>due date</th>
                  <th className={s.thActions} />
                </tr>
              </thead>
              <tbody>
                {filtered.map((task, i) => (
                  <tr
                    key={task.id}
                    className={`${s.row} ${confirmId === task.id ? s.rowConfirm : ""}`}
                    style={{ "--i": i } as React.CSSProperties}
                  >
                    <td className={s.tdId}>{padId(task.id)}</td>
                    <td className={s.tdTitle}>
                      <span className={s.titleText}>{task.title}</span>
                      {task.description && (
                        <span className={s.desc}>{task.description}</span>
                      )}
                    </td>
                    <td className={s.tdStatus}>
                      <span className={`${s.statusPill} ${STATUS_META[task.status].cls}`}>
                        <span className={`${s.dot} ${STATUS_META[task.status].dot}`} />
                        {STATUS_META[task.status].label}
                      </span>
                    </td>
                    <td className={s.tdDate}>
                      {formatDate(task.due_date) ?? <span className={s.noDate}>—</span>}
                    </td>
                    <td className={s.tdActions}>
                      {confirmId === task.id ? (
                        <div className={s.confirmRow}>
                          <span className={s.confirmMsg}>delete?</span>
                          <button
                            className={s.confirmYes}
                            onClick={() => handleDelete(task.id)}
                            disabled={deleting}
                          >
                            {deleting ? "…" : "yes"}
                          </button>
                          <button
                            className={s.confirmNo}
                            onClick={() => setConfirmId(null)}
                          >
                            no
                          </button>
                        </div>
                      ) : (
                        <div className={s.actions}>
                          <button
                            className={s.editBtn}
                            onClick={() => openEdit(task)}
                          >
                            edit
                          </button>
                          <button
                            className={s.deleteBtn}
                            onClick={() => setConfirmId(task.id)}
                          >
                            del
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <footer className={s.footer}>
          {tasks.length} task{tasks.length !== 1 ? "s" : ""} total
        </footer>
      </main>

      {/* ── DRAWER BACKDROP ── */}
      {drawerOpen && (
        <div className={s.backdrop} onClick={closeDrawer} />
      )}

      {/* ── DRAWER ── */}
      <aside className={`${s.drawer} ${drawerOpen ? s.drawerOpen : ""}`}>
        <div className={s.drawerHeader}>
          <span className={s.drawerTitle}>
            {editing ? `edit ${padId(editing.id)}` : "new task"}
          </span>
          <button className={s.drawerClose} onClick={closeDrawer}>
            ✕
          </button>
        </div>

        <form className={s.form} onSubmit={handleSubmit} noValidate>
          {/* Title */}
          <div className={s.field}>
            <label className={s.label} htmlFor="title">
              title <span className={s.required}>*</span>
            </label>
            <input
              ref={titleRef}
              id="title"
              className={`${s.input} ${fieldErrors.title ? s.inputError : ""}`}
              type="text"
              value={form.title}
              maxLength={255}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="what needs to be done?"
            />
            {fieldErrors.title && (
              <span className={s.fieldErr}>{fieldErrors.title[0]}</span>
            )}
          </div>

          {/* Description */}
          <div className={s.field}>
            <label className={s.label} htmlFor="description">
              description
              <span className={s.optional}> optional</span>
            </label>
            <textarea
              id="description"
              className={s.textarea}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="details, context, links…"
              rows={3}
            />
          </div>

          {/* Status */}
          <div className={s.field}>
            <label className={s.label} htmlFor="status">
              status
            </label>
            <div className={s.statusGroup}>
              {(["pending", "in_progress", "done"] as TaskStatus[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`${s.statusOpt} ${form.status === st ? s.statusOptActive : ""} ${STATUS_META[st].cls}`}
                  onClick={() => setForm((f) => ({ ...f, status: st }))}
                >
                  <span className={`${s.dot} ${STATUS_META[st].dot}`} />
                  {STATUS_META[st].label}
                </button>
              ))}
            </div>
          </div>

          {/* Due date */}
          <div className={s.field}>
            <label className={s.label} htmlFor="due_date">
              due date
              <span className={s.optional}> optional</span>
            </label>
            <input
              id="due_date"
              className={s.input}
              type="date"
              value={form.due_date}
              onChange={(e) => setForm((f) => ({ ...f, due_date: e.target.value }))}
            />
          </div>

          <div className={s.formFooter}>
            <button
              type="button"
              className={s.cancelBtn}
              onClick={closeDrawer}
            >
              cancel
            </button>
            <button
              type="submit"
              className={s.submitBtn}
              disabled={submitting || !form.title.trim()}
            >
              {submitting ? "saving…" : editing ? "save changes" : "create task"}
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}
