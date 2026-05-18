<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Tasks — Laravel POC</title>
    <style>
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        body {
            font-family: system-ui, -apple-system, sans-serif;
            background: #f4f5f7;
            color: #1a1a2e;
            min-height: 100vh;
        }

        header {
            background: #1a1a2e;
            color: #fff;
            padding: 1rem 2rem;
            display: flex;
            align-items: center;
            justify-content: space-between;
        }

        header h1 { font-size: 1.25rem; font-weight: 600; }

        .container { max-width: 900px; margin: 2rem auto; padding: 0 1.5rem; }

        .toolbar {
            display: flex;
            gap: .75rem;
            flex-wrap: wrap;
            align-items: center;
            margin-bottom: 1.5rem;
        }

        .filter-btn {
            padding: .4rem 1rem;
            border: 2px solid #ccc;
            background: #fff;
            border-radius: 999px;
            cursor: pointer;
            font-size: .875rem;
            transition: all .15s;
        }

        .filter-btn.active { border-color: #1a1a2e; background: #1a1a2e; color: #fff; }

        .btn-new {
            margin-left: auto;
            padding: .5rem 1.25rem;
            background: #0073e6;
            color: #fff;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-size: .875rem;
            font-weight: 600;
        }

        .btn-new:hover { background: #005bbf; }

        #task-list { display: flex; flex-direction: column; gap: .75rem; }

        .task-card {
            background: #fff;
            border-radius: 8px;
            padding: 1rem 1.25rem;
            box-shadow: 0 1px 3px rgba(0,0,0,.08);
            display: flex;
            align-items: flex-start;
            gap: 1rem;
        }

        .task-body { flex: 1; min-width: 0; }

        .task-title {
            font-weight: 600;
            font-size: .975rem;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }

        .task-desc {
            color: #555;
            font-size: .825rem;
            margin-top: .25rem;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }

        .task-meta { display: flex; gap: .5rem; align-items: center; margin-top: .5rem; }

        .badge {
            display: inline-block;
            padding: .2rem .6rem;
            border-radius: 999px;
            font-size: .75rem;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: .03em;
        }

        .badge-pending    { background: #fff3cd; color: #856404; }
        .badge-in_progress { background: #cfe2ff; color: #084298; }
        .badge-done       { background: #d1e7dd; color: #0a3622; }

        .task-due { font-size: .78rem; color: #888; }

        .task-actions { display: flex; gap: .5rem; flex-shrink: 0; }

        .btn-edit, .btn-del {
            padding: .35rem .75rem;
            border-radius: 5px;
            border: none;
            cursor: pointer;
            font-size: .8rem;
            font-weight: 600;
        }

        .btn-edit { background: #e9ecef; color: #333; }
        .btn-edit:hover { background: #dee2e6; }
        .btn-del  { background: #fde8e8; color: #c0392b; }
        .btn-del:hover  { background: #f5c6c6; }

        .empty {
            text-align: center;
            color: #aaa;
            padding: 3rem 0;
            font-size: .95rem;
        }

        /* Modal */
        dialog {
            border: none;
            border-radius: 10px;
            padding: 0;
            width: 100%;
            max-width: 480px;
            box-shadow: 0 8px 32px rgba(0,0,0,.18);
        }

        dialog::backdrop { background: rgba(0,0,0,.4); }

        .modal-header {
            padding: 1rem 1.25rem;
            border-bottom: 1px solid #eee;
            display: flex;
            align-items: center;
            justify-content: space-between;
        }

        .modal-header h2 { font-size: 1rem; font-weight: 700; }

        .modal-close {
            background: none;
            border: none;
            font-size: 1.4rem;
            cursor: pointer;
            color: #888;
            line-height: 1;
        }

        .modal-body { padding: 1.25rem; display: flex; flex-direction: column; gap: .9rem; }

        label { display: flex; flex-direction: column; gap: .3rem; font-size: .85rem; font-weight: 600; }

        input[type="text"], input[type="date"], select, textarea {
            padding: .5rem .75rem;
            border: 1.5px solid #ccc;
            border-radius: 6px;
            font-size: .9rem;
            font-family: inherit;
            transition: border-color .15s;
        }

        input[type="text"]:focus, input[type="date"]:focus, select:focus, textarea:focus {
            outline: none;
            border-color: #0073e6;
        }

        textarea { resize: vertical; min-height: 80px; }

        .modal-footer {
            padding: 1rem 1.25rem;
            border-top: 1px solid #eee;
            display: flex;
            justify-content: flex-end;
            gap: .75rem;
        }

        .btn-cancel {
            padding: .5rem 1.1rem;
            background: #e9ecef;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-size: .875rem;
        }

        .btn-save {
            padding: .5rem 1.25rem;
            background: #0073e6;
            color: #fff;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-size: .875rem;
            font-weight: 600;
        }

        .btn-save:hover { background: #005bbf; }
        .btn-save:disabled { background: #93c5fd; cursor: not-allowed; }

        .error-msg { color: #c0392b; font-size: .82rem; }
    </style>
</head>
<body>

<header>
    <h1>Tasks — Laravel POC</h1>
</header>

<div class="container">
    <div class="toolbar">
        <button class="filter-btn active" data-status="">Todas</button>
        <button class="filter-btn" data-status="pending">Pendente</button>
        <button class="filter-btn" data-status="in_progress">Em progresso</button>
        <button class="filter-btn" data-status="done">Concluída</button>
        <button class="btn-new" id="btn-new">+ Nova Task</button>
    </div>

    <div id="task-list"><p class="empty">Carregando…</p></div>
</div>

<dialog id="task-modal">
    <div class="modal-header">
        <h2 id="modal-title">Nova Task</h2>
        <button class="modal-close" id="modal-close" type="button">&times;</button>
    </div>
    <div class="modal-body">
        <label>
            Título <span style="color:#c0392b">*</span>
            <input type="text" id="f-title" maxlength="255" placeholder="Ex: Configurar CI/CD">
        </label>
        <label>
            Descrição
            <textarea id="f-desc" placeholder="Detalhes opcionais…"></textarea>
        </label>
        <label>
            Status
            <select id="f-status">
                <option value="pending">Pendente</option>
                <option value="in_progress">Em progresso</option>
                <option value="done">Concluída</option>
            </select>
        </label>
        <label>
            Data de entrega
            <input type="date" id="f-due">
        </label>
        <p class="error-msg" id="form-error" style="display:none"></p>
    </div>
    <div class="modal-footer">
        <button class="btn-cancel" id="btn-cancel" type="button">Cancelar</button>
        <button class="btn-save" id="btn-save" type="button">Salvar</button>
    </div>
</dialog>

<script>
    const API = '/api/tasks';
    let tasks = [];
    let activeFilter = '';
    let editingId = null;

    const list     = document.getElementById('task-list');
    const modal    = document.getElementById('task-modal');
    const btnNew   = document.getElementById('btn-new');
    const btnSave  = document.getElementById('btn-save');
    const btnCancel = document.getElementById('btn-cancel');
    const btnClose  = document.getElementById('modal-close');
    const fTitle   = document.getElementById('f-title');
    const fDesc    = document.getElementById('f-desc');
    const fStatus  = document.getElementById('f-status');
    const fDue     = document.getElementById('f-due');
    const formErr  = document.getElementById('form-error');
    const modalTitle = document.getElementById('modal-title');

    const STATUS_LABEL = { pending: 'Pendente', in_progress: 'Em progresso', done: 'Concluída' };

    async function fetchTasks() {
        const res = await fetch(API);
        tasks = await res.json();
        render();
    }

    function render() {
        const filtered = activeFilter ? tasks.filter(t => t.status === activeFilter) : tasks;

        if (!filtered.length) {
            list.innerHTML = '<p class="empty">Nenhuma task encontrada.</p>';
            return;
        }

        list.innerHTML = filtered.map(t => `
            <div class="task-card">
                <div class="task-body">
                    <div class="task-title">${esc(t.title)}</div>
                    ${t.description ? `<div class="task-desc">${esc(t.description)}</div>` : ''}
                    <div class="task-meta">
                        <span class="badge badge-${t.status}">${STATUS_LABEL[t.status] ?? t.status}</span>
                        ${t.due_date ? `<span class="task-due">Entrega: ${formatDate(t.due_date)}</span>` : ''}
                    </div>
                </div>
                <div class="task-actions">
                    <button class="btn-edit" onclick="openEdit(${t.id})">Editar</button>
                    <button class="btn-del"  onclick="confirmDelete(${t.id}, '${esc(t.title).replace(/'/g, "\\'")}')">Excluir</button>
                </div>
            </div>
        `).join('');
    }

    function esc(str) {
        return String(str ?? '')
            .replace(/&/g,'&amp;').replace(/</g,'&lt;')
            .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    }

    function formatDate(iso) {
        const [y, m, d] = iso.split('-');
        return `${d}/${m}/${y}`;
    }

    // --- Filters ---
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeFilter = btn.dataset.status;
            render();
        });
    });

    // --- Modal ---
    function openCreate() {
        editingId = null;
        modalTitle.textContent = 'Nova Task';
        fTitle.value = '';
        fDesc.value  = '';
        fStatus.value = 'pending';
        fDue.value   = '';
        hideError();
        modal.showModal();
        fTitle.focus();
    }

    function openEdit(id) {
        const t = tasks.find(t => t.id === id);
        if (!t) return;
        editingId = id;
        modalTitle.textContent = 'Editar Task';
        fTitle.value  = t.title ?? '';
        fDesc.value   = t.description ?? '';
        fStatus.value = t.status ?? 'pending';
        fDue.value    = t.due_date ? t.due_date.substring(0, 10) : '';
        hideError();
        modal.showModal();
        fTitle.focus();
    }

    function closeModal() { modal.close(); }

    function hideError() { formErr.style.display = 'none'; formErr.textContent = ''; }
    function showError(msg) { formErr.textContent = msg; formErr.style.display = 'block'; }

    btnNew.addEventListener('click', openCreate);
    btnCancel.addEventListener('click', closeModal);
    btnClose.addEventListener('click', closeModal);

    btnSave.addEventListener('click', async () => {
        const title = fTitle.value.trim();
        if (!title) { showError('O título é obrigatório.'); fTitle.focus(); return; }

        const payload = {
            title,
            description: fDesc.value.trim() || null,
            status: fStatus.value,
            due_date: fDue.value || null,
        };

        btnSave.disabled = true;
        try {
            const url    = editingId ? `${API}/${editingId}` : API;
            const method = editingId ? 'PATCH' : 'POST';
            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                const msg = err.message ?? Object.values(err.errors ?? {}).flat().join(' ');
                showError(msg || 'Erro ao salvar.');
                return;
            }

            closeModal();
            await fetchTasks();
        } catch {
            showError('Falha de conexão.');
        } finally {
            btnSave.disabled = false;
        }
    });

    // --- Delete ---
    async function confirmDelete(id, titleText) {
        if (!confirm(`Excluir "${titleText}"?\n\nEssa ação não pode ser desfeita.`)) return;

        const res = await fetch(`${API}/${id}`, { method: 'DELETE', headers: { 'Accept': 'application/json' } });
        if (res.ok) {
            tasks = tasks.filter(t => t.id !== id);
            render();
        } else {
            alert('Erro ao excluir a task.');
        }
    }

    // Fecha modal ao clicar no backdrop
    modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });

    // Inicializa
    fetchTasks();
</script>
</body>
</html>
