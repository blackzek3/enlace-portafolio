import { HashTable } from '../shared/structures/hash-table.ts';
import {
    DoublyLinkedList,
    type DoublyNode,
} from '../shared/structures/linked-list.ts';
import { Queue } from '../shared/structures/queue.ts';
import { UndoRedoManager } from '../shared/structures/stack.ts';
import type { Project } from './project.model.ts';

function isEditableTarget(target: EventTarget | null): boolean {
    return (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement
    );
}

export async function mountProjectsWorkspace(
    container: HTMLElement
): Promise<void> {
    const browsingHistory = new DoublyLinkedList<Project>();
    let currentHistoryNode: DoublyNode<Project> | null = null;

    const historyManager = new UndoRedoManager<Project[]>();
    const notificationQueue = new Queue<string>();
    const slugIndex = new HashTable<Project>();

    let projects: Project[] = [];

    container.innerHTML = '';

    const wrapper = document.createElement('main');
    wrapper.style.maxWidth = '960px';
    wrapper.style.margin = '0 auto';
    wrapper.style.padding = '1.5rem';
    wrapper.style.display = 'grid';
    wrapper.style.gap = '1rem';

    const heading = document.createElement('h1');
    heading.textContent = 'Enlace-portafolio · Panel de Estructuras (Sprint 3)';

    const statusBar = document.createElement('p');
    statusBar.setAttribute('role', 'status');
    statusBar.textContent = 'Cargando proyectos...';

    // Controles de Undo / Redo (H3.2)
    const toolbar = document.createElement('div');
    toolbar.style.display = 'flex';
    toolbar.style.flexWrap = 'wrap';
    toolbar.style.gap = '0.5rem';

    const undoBtn = document.createElement('button');
    undoBtn.type = 'button';
    const redoBtn = document.createElement('button');
    redoBtn.type = 'button';
    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.textContent = '← Anterior (Lista doble)';
    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.textContent = 'Siguiente (Lista doble) →';

    const exportLink = document.createElement('a');
    exportLink.href = '/api/projects/export';
    exportLink.textContent = 'Exportar CSV';
    exportLink.style.alignSelf = 'center';

    const importLabel = document.createElement('label');
    importLabel.textContent = ' Importar CSV: ';
    const importInput = document.createElement('input');
    importInput.type = 'file';
    importInput.accept = '.csv,text/csv';
    importLabel.appendChild(importInput);

    toolbar.append(undoBtn, redoBtn, prevBtn, nextBtn, exportLink, importLabel);

    // Búsqueda por slug con HashTable (H3.4)
    const searchBox = document.createElement('section');
    searchBox.style.padding = '0.75rem';
    searchBox.style.border = '1px solid #d1d5db';
    searchBox.style.borderRadius = '8px';

    const searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.placeholder = 'Buscar proyecto por slug (Tabla Hash O(1))';
    searchInput.style.width = '65%';

    const searchBtn = document.createElement('button');
    searchBtn.type = 'button';
    searchBtn.textContent = 'Buscar';

    const hashStats = document.createElement('p');
    const searchResult = document.createElement('p');
    searchBox.append(searchInput, searchBtn, hashStats, searchResult);

    // Cola de notificaciones (H3.3)
    const queueBox = document.createElement('section');
    queueBox.style.padding = '0.75rem';
    queueBox.style.border = '1px solid #d1d5db';
    queueBox.style.borderRadius = '8px';

    const queueInfo = document.createElement('p');
    const processNextBtn = document.createElement('button');
    processNextBtn.type = 'button';
    processNextBtn.textContent = 'Procesar siguiente en cola (FIFO)';
    queueBox.append(queueInfo, processNextBtn);

    // Historial de navegación (H3.1)
    const activeBox = document.createElement('p');
    activeBox.textContent = 'Proyecto activo en historial: ninguno';

    // Lista de proyectos
    const listEl = document.createElement('ul');
    listEl.style.listStyle = 'none';
    listEl.style.padding = '0';
    listEl.style.display = 'grid';
    listEl.style.gap = '0.75rem';

    wrapper.append(
        heading,
        statusBar,
        toolbar,
        searchBox,
        queueBox,
        activeBox,
        listEl
    );
    container.appendChild(wrapper);

    function rebuildIndex(): void {
        slugIndex.clear();
        for (const item of projects) {
            slugIndex.set(item.slug, item);
        }
        hashStats.textContent =
            `HashTable · Registros: ${slugIndex.size} · Capacidad: ${slugIndex.getCapacity()} ` +
            `· Factor de carga: ${slugIndex.getLoadFactor().toFixed(2)} ` +
            `· Colisiones: ${slugIndex.getCollisionCount()}`;
    }

    function refreshControls(): void {
        undoBtn.textContent = `Deshacer (${historyManager.undoCount}) [Ctrl+Z]`;
        undoBtn.disabled = !historyManager.canUndo();
        redoBtn.textContent = `Rehacer (${historyManager.redoCount}) [Ctrl+Y]`;
        redoBtn.disabled = !historyManager.canRedo();
        prevBtn.disabled =
            currentHistoryNode === null || currentHistoryNode.prev === null;
        nextBtn.disabled =
            currentHistoryNode === null || currentHistoryNode.next === null;
        queueInfo.textContent =
            `Cola de notificaciones pendientes: ${notificationQueue.size}` +
            (notificationQueue.peek()
                ? ` · Siguiente: "${notificationQueue.peek()}"`
                : '');
        activeBox.textContent = currentHistoryNode
            ? `Historial (${browsingHistory.size}): #${currentHistoryNode.value.id} · ${currentHistoryNode.value.title}`
            : 'Proyecto activo en historial: ninguno';
    }

    function enqueueNotice(message: string): void {
        notificationQueue.enqueue(message);
        refreshControls();
    }

    function applyUndo(): void {
        const action = historyManager.undo();
        if (!action) {
            return;
        }
        projects = [...action.before];
        rebuildIndex();
        renderList();
        enqueueNotice(`Deshecho: ${action.label}`);
    }

    function applyRedo(): void {
        const action = historyManager.redo();
        if (!action) {
            return;
        }
        projects = [...action.after];
        rebuildIndex();
        renderList();
        enqueueNotice(`Rehecho: ${action.label}`);
    }

    function renderList(): void {
        listEl.innerHTML = '';
        for (const project of projects) {
            const li = document.createElement('li');
            li.style.padding = '0.75rem';
            li.style.border = '1px solid #e5e7eb';
            li.style.borderRadius = '8px';

            const title = document.createElement('strong');
            title.textContent = `#${project.id} · ${project.title} (${project.slug})`;

            const desc = document.createElement('p');
            desc.textContent = project.description;

            const actions = document.createElement('div');
            actions.style.display = 'flex';
            actions.style.gap = '0.5rem';

            const visitBtn = document.createElement('button');
            visitBtn.type = 'button';
            visitBtn.textContent = 'Visitar';
            visitBtn.addEventListener('click', () => {
                currentHistoryNode = browsingHistory.append(project);
                enqueueNotice(`Visitado proyecto ${project.slug}`);
            });

            const renameInput = document.createElement('input');
            renameInput.type = 'text';
            renameInput.value = project.title;

            const renameBtn = document.createElement('button');
            renameBtn.type = 'button';
            renameBtn.textContent = 'Renombrar';
            renameBtn.addEventListener('click', () => {
                const nextTitle = renameInput.value.trim();
                if (nextTitle.length < 3 || nextTitle === project.title) {
                    return;
                }
                const before = [...projects];
                const after = projects.map((item) =>
                    item.id === project.id ? { ...item, title: nextTitle } : item
                );
                historyManager.record({
                    label: `Renombrar ${project.slug}`,
                    before,
                    after,
                });
                projects = after;
                rebuildIndex();
                renderList();
                enqueueNotice(`Renombrado ${project.slug} a "${nextTitle}"`);
            });

            actions.append(visitBtn, renameInput, renameBtn);
            li.append(title, desc, actions);
            listEl.appendChild(li);
        }
        refreshControls();
    }

    undoBtn.addEventListener('click', applyUndo);
    redoBtn.addEventListener('click', applyRedo);

    prevBtn.addEventListener('click', () => {
        if (currentHistoryNode?.prev) {
            currentHistoryNode = currentHistoryNode.prev;
            refreshControls();
        }
    });

    nextBtn.addEventListener('click', () => {
        if (currentHistoryNode?.next) {
            currentHistoryNode = currentHistoryNode.next;
            refreshControls();
        }
    });

    searchBtn.addEventListener('click', () => {
        const key = searchInput.value.trim();
        const found = slugIndex.get(key);
        searchResult.textContent = found
            ? `Encontrado: #${found.id} · ${found.title} [${found.status}]`
            : `Sin resultados para "${key}"`;
    });

    processNextBtn.addEventListener('click', () => {
        const item = notificationQueue.dequeue();
        statusBar.textContent = item
            ? `Procesado de la cola: ${item}`
            : 'La cola está vacía.';
        refreshControls();
    });

    importInput.addEventListener('change', () => {
        const file = importInput.files?.item(0);
        if (!file) {
            return;
        }
        void (async () => {
            const csvText = await file.text();
            const response = await fetch('/api/projects/import', {
                method: 'POST',
                headers: { 'Content-Type': 'text/csv' },
                body: csvText,
            });
            const result = (await response.json()) as {
                inserted?: number;
                errors?: Array<{ reason: string }>;
            };
            enqueueNotice(
                `CSV importado: ${result.inserted ?? 0} insertados, ${result.errors?.length ?? 0} errores`
            );
            await loadProjects();
        })();
    });

    window.addEventListener('keydown', (event: KeyboardEvent) => {
        if (isEditableTarget(event.target)) {
            return;
        }
        const key = event.key.toLowerCase();
        if ((event.ctrlKey || event.metaKey) && key === 'z' && !event.shiftKey) {
            event.preventDefault();
            applyUndo();
        } else if (
            (event.ctrlKey || event.metaKey) &&
            (key === 'y' || (key === 'z' && event.shiftKey))
        ) {
            event.preventDefault();
            applyRedo();
        }
    });

    async function loadProjects(): Promise<void> {
        try {
            const response = await fetch('/api/projects?limit=50');
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            projects = (await response.json()) as Project[];
            rebuildIndex();
            renderList();
            statusBar.textContent = `${projects.length} proyectos cargados desde PostgreSQL.`;
        } catch (error: unknown) {
            statusBar.textContent =
                error instanceof Error
                    ? `Error cargando proyectos: ${error.message}`
                    : 'Error inesperado cargando proyectos.';
        }
    }

    await loadProjects();
}