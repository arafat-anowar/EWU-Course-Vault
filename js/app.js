/**
 * EWU Course Vault — Main Application Controller
 */
(function (global) {
  'use strict';

  const { VaultStorage, VaultSeed, VaultIcons, VaultPreview, VaultMarkdown } = global;
  const { icon } = VaultIcons;
  const { escapeHtml, renderMarkdown } = VaultMarkdown;

  const COURSE_COLORS = [
    '#6366f1',
    '#10b981',
    '#f59e0b',
    '#ec4899',
    '#06b6d4',
    '#8b5cf6',
    '#ef4444',
    '#14b8a6',
  ];

  const CATEGORIES = ['All', 'Lecture', 'Slide', 'Note', 'Lab', 'Assignment', 'Past Paper', 'Reference'];

  const state = {
    view: 'dashboard', // 'dashboard' | 'all-materials' | 'starred' | 'deadlines' | 'course' | 'settings'
    activeCourseId: null,
    courses: [],
    materials: [],
    tasks: [],
    settings: {},
    categoryFilter: 'All',
    sortBy: 'newest',
    searchFilter: '',
    selectedIds: new Set(),
    uploadMode: 'file', // 'file' | 'link'
    pendingFiles: [],
  };

  // DOM helpers
  const $ = (id) => document.getElementById(id);

  function formatBytes(bytes) {
    if (!bytes || bytes <= 0) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB'];
    const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
    return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
  }

  function formatDate(ts) {
    if (!ts) return '';
    return new Date(ts).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }

  function toast(message, type = 'success') {
    const container = $('toastContainer');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 220);
    }, 3200);
  }

  function hydrateStaticIcons() {
    document.querySelectorAll('[data-icon]').forEach((el) => {
      const name = el.getAttribute('data-icon');
      el.innerHTML = icon(name, 17);
    });
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    $('themeIconSlot').innerHTML = icon(theme === 'dark' ? 'sun' : 'moon', 18);
  }

  // Modal helpers
  function openModal(id) {
    const el = $(id);
    if (el) el.classList.remove('hidden');
  }

  function closeModal(id) {
    const el = $(id);
    if (el) el.classList.add('hidden');
    if (id === 'previewModal') {
      VaultPreview.revokeActiveUrl();
      $('previewBody').innerHTML = '';
    }
  }

  function closeAllModals() {
    document.querySelectorAll('.modal-backdrop').forEach((m) => {
      if (!m.classList.contains('hidden')) {
        closeModal(m.id);
      }
    });
  }

  function getMaterialIconName(mat) {
    if (mat.kind === 'link') return 'link';
    const mime = mat.mimeType || '';
    const name = (mat.fileName || '').toLowerCase();
    if (mime.startsWith('image/')) return 'image';
    if (mime.startsWith('video/')) return 'video';
    if (mime.startsWith('audio/')) return 'music';
    if (name.endsWith('.md')) return 'note';
    if (
      /\.(c|cpp|h|py|java|js|ts|html|css|json|sql|sh)$/.test(name) ||
      mime.includes('json')
    ) {
      return 'fileCode';
    }
    return 'fileText';
  }

  // =========================================================================
  // Data Loading & Sidebar Sync
  // =========================================================================

  async function refreshData() {
    const [courses, materials, tasks] = await Promise.all([
      VaultStorage.getCourses(),
      VaultStorage.getMaterials(),
      VaultStorage.getTasks(),
    ]);
    state.courses = courses.sort((a, b) => a.code.localeCompare(b.code));
    state.materials = materials;
    state.tasks = tasks.sort((a, b) => (a.dueDate || '').localeCompare(b.dueDate || ''));
    state.settings = VaultStorage.getSettings();

    await updateStorageIndicator();
    renderSemesterDropdown();
    renderSidebar();
    updateBulkBar();
    renderCurrentView();
  }

  async function updateStorageIndicator() {
    const est = await VaultStorage.getStorageEstimate();
    const used = est.filesBytes || 0;
    $('storageUsageText').textContent = `${formatBytes(used)} stored`;
    const pct = est.quota ? Math.min(100, Math.max(3, Math.round((est.usage / est.quota) * 100))) : 6;
    $('storageBarFill').style.width = `${pct}%`;
  }

  function getFilteredCourses() {
    const sem = state.settings.activeSemester || 'All';
    if (sem === 'All') return state.courses;
    return state.courses.filter((c) => c.semester === sem);
  }

  function renderSemesterDropdown() {
    const select = $('semesterFilterSelect');
    const semesters = Array.from(new Set(state.courses.map((c) => c.semester).filter(Boolean))).sort();
    const current = state.settings.activeSemester || 'All';
    select.innerHTML = `<option value="All">All Semesters</option>` +
      semesters.map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join('');
    select.value = semesters.includes(current) || current === 'All' ? current : 'All';
  }

  function renderSidebar() {
    $('badgeAllCount').textContent = state.materials.length;
    $('badgeStarCount').textContent = state.materials.filter((m) => m.starred).length;
    $('badgeTaskCount').textContent = state.tasks.filter((t) => !t.done).length;

    document.querySelectorAll('.sidebar-nav .nav-item[data-view]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === state.view);
    });

    const listEl = $('sidebarCourseList');
    const courses = getFilteredCourses();
    if (!courses.length) {
      listEl.innerHTML = `<p class="muted-text small" style="padding: 6px 10px;">No courses yet.</p>`;
      return;
    }

    listEl.innerHTML = courses
      .map((c) => {
        const active = state.view === 'course' && state.activeCourseId === c.id ? 'active' : '';
        return `
          <button class="nav-item ${active}" data-course-nav="${escapeHtml(c.id)}">
            <span class="course-nav-dot" style="background:${escapeHtml(c.color || '#6366f1')}"></span>
            <span class="course-nav-meta">
              <span class="course-nav-code">${escapeHtml(c.code)}</span>
              <span class="course-nav-title">${escapeHtml(c.title)}</span>
            </span>
          </button>
        `;
      })
      .join('');

    listEl.querySelectorAll('[data-course-nav]').forEach((btn) => {
      btn.onclick = () => {
        navigateTo('course', btn.getAttribute('data-course-nav'));
        closeMobileSidebar();
      };
    });
  }

  function navigateTo(view, courseId = null) {
    state.view = view;
    state.activeCourseId = courseId;
    state.categoryFilter = 'All';
    state.selectedIds.clear();
    updateBulkBar();
    renderSidebar();
    renderCurrentView();
  }

  // =========================================================================
  // Filtering & Sorting Materials
  // =========================================================================

  function getFilteredMaterials(baseList) {
    let list = baseList.slice();
    const sem = state.settings.activeSemester || 'All';
    if (sem !== 'All' && state.view !== 'course') {
      const courseIdsInSem = new Set(getFilteredCourses().map((c) => c.id));
      list = list.filter((m) => courseIdsInSem.has(m.courseId));
    }

    if (state.categoryFilter !== 'All') {
      list = list.filter((m) => m.category === state.categoryFilter);
    }

    if (state.searchFilter.trim()) {
      const q = state.searchFilter.trim().toLowerCase();
      list = list.filter((m) => {
        const hay = [m.title, m.fileName, m.category, m.description, ...(m.tags || [])]
          .join(' ')
          .toLowerCase();
        return hay.includes(q);
      });
    }

    switch (state.sortBy) {
      case 'oldest':
        list.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
        break;
      case 'title':
        list.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
        break;
      case 'size':
        list.sort((a, b) => (b.size || 0) - (a.size || 0));
        break;
      case 'newest':
      default:
        list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        break;
    }

    return list;
  }

  function renderMaterialRow(mat) {
    const course = state.courses.find((c) => c.id === mat.courseId);
    const courseCode = course ? course.code : 'General';
    const courseColor = course ? course.color : '#6366f1';
    const isChecked = state.selectedIds.has(mat.id);
    const tagsHtml = (mat.tags || [])
      .slice(0, 4)
      .map((t) => `<span class="tag-chip">#${escapeHtml(t)}</span>`)
      .join('');

    return `
      <div class="material-row ${mat.completed ? 'completed' : ''}" data-mat-id="${escapeHtml(mat.id)}">
        <input type="checkbox" class="mat-checkbox" data-select-mat="${escapeHtml(mat.id)}" ${isChecked ? 'checked' : ''} aria-label="Select ${escapeHtml(mat.title)}" />
        <div class="mat-type-icon" style="background:${escapeHtml(courseColor)}22;color:${escapeHtml(courseColor)}">
          ${icon(getMaterialIconName(mat), 19)}
        </div>
        <div class="mat-main" data-preview-mat="${escapeHtml(mat.id)}">
          <div class="mat-title-row">
            <span class="mat-title">${escapeHtml(mat.title)}</span>
            <span class="course-pill">${escapeHtml(courseCode)}</span>
            <span class="cat-badge">${escapeHtml(mat.category || 'Lecture')}</span>
            ${mat.lectureNo ? `<span class="cat-badge">Lec ${escapeHtml(mat.lectureNo)}</span>` : ''}
          </div>
          <div class="mat-meta">
            <span>${escapeHtml(mat.fileName || '')}</span>
            ${mat.size ? `<span>&bull; ${formatBytes(mat.size)}</span>` : ''}
            <span>&bull; ${formatDate(mat.createdAt)}</span>
            ${tagsHtml}
          </div>
        </div>
        <div class="mat-actions">
          <button class="mat-action-btn ${mat.completed ? 'studied' : ''}" data-toggle-study="${escapeHtml(mat.id)}" title="${mat.completed ? 'Studied' : 'Mark as studied'}">
            ${icon('checkCircle', 17)}
          </button>
          <button class="mat-action-btn ${mat.starred ? 'starred' : ''}" data-toggle-star="${escapeHtml(mat.id)}" title="Bookmark / Star">
            ${icon('star', 17)}
          </button>
          <button class="mat-action-btn" data-preview-mat="${escapeHtml(mat.id)}" title="Preview / Open">
            ${icon('eye', 17)}
          </button>
          <button class="mat-action-btn" data-edit-mat="${escapeHtml(mat.id)}" title="Edit details">
            ${icon('edit', 16)}
          </button>
          <button class="mat-action-btn danger" data-delete-mat="${escapeHtml(mat.id)}" title="Delete">
            ${icon('trash', 16)}
          </button>
        </div>
      </div>
    `;
  }

  function bindMaterialRowEvents(rootEl) {
    rootEl.querySelectorAll('[data-preview-mat]').forEach((el) => {
      el.onclick = () => openPreview(el.getAttribute('data-preview-mat'));
    });

    rootEl.querySelectorAll('[data-toggle-star]').forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute('data-toggle-star');
        const mat = state.materials.find((m) => m.id === id);
        if (!mat) return;
        mat.starred = !mat.starred;
        await VaultStorage.saveMaterial(mat);
        await refreshData();
      };
    });

    rootEl.querySelectorAll('[data-toggle-study]').forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute('data-toggle-study');
        const mat = state.materials.find((m) => m.id === id);
        if (!mat) return;
        mat.completed = !mat.completed;
        await VaultStorage.saveMaterial(mat);
        toast(mat.completed ? 'Marked as studied!' : 'Marked as unstudied');
        await refreshData();
      };
    });

    rootEl.querySelectorAll('[data-edit-mat]').forEach((btn) => {
      btn.onclick = () => openEditMaterialModal(btn.getAttribute('data-edit-mat'));
    });

    rootEl.querySelectorAll('[data-delete-mat]').forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute('data-delete-mat');
        const mat = state.materials.find((m) => m.id === id);
        if (!mat) return;
        if (!confirm(`Delete "${mat.title}" permanently?`)) return;
        await VaultStorage.deleteMaterial(id);
        state.selectedIds.delete(id);
        toast('Material deleted', 'warning');
        await refreshData();
      };
    });

    rootEl.querySelectorAll('[data-select-mat]').forEach((chk) => {
      chk.onchange = () => {
        const id = chk.getAttribute('data-select-mat');
        if (chk.checked) state.selectedIds.add(id);
        else state.selectedIds.delete(id);
        updateBulkBar();
      };
    });
  }

  function updateBulkBar() {
    const bar = $('bulkBar');
    const count = state.selectedIds.size;
    if (count === 0) {
      bar.classList.add('hidden');
    } else {
      bar.classList.remove('hidden');
      $('bulkCountText').textContent = `${count} item${count > 1 ? 's' : ''} selected`;
    }
  }

  // =========================================================================
  // View Renderers
  // =========================================================================

  function renderCurrentView() {
    const root = $('mainView');
    if (state.view === 'dashboard') renderDashboard(root);
    else if (state.view === 'all-materials') renderMaterialsPage(root, false);
    else if (state.view === 'starred') renderMaterialsPage(root, true);
    else if (state.view === 'deadlines') renderDeadlinesView(root);
    else if (state.view === 'course') renderCourseDetail(root);
    else if (state.view === 'settings') renderSettingsView(root);
  }

  function renderDashboard(root) {
    const courses = getFilteredCourses();
    const courseIds = new Set(courses.map((c) => c.id));
    const visibleMats =
      state.settings.activeSemester === 'All'
        ? state.materials
        : state.materials.filter((m) => courseIds.has(m.courseId));

    const studiedCount = visibleMats.filter((m) => m.completed).length;
    const totalBytes = visibleMats.reduce((sum, m) => sum + (m.size || 0), 0);
    const pendingTasks = state.tasks.filter((t) => !t.done).slice(0, 4);
    const recentMats = visibleMats.slice().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 6);

    root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Welcome back, ${escapeHtml(state.settings.studentName || 'EWU Student')}</h1>
          <p class="page-subtitle">Your centralized EWU lectures, slides, notes, and deadlines in one vault.</p>
        </div>
        <div class="page-actions">
          <button class="btn btn-secondary" id="dashAddCourseBtn">${icon('plus', 16)} Add Course</button>
          <button class="btn btn-secondary" id="dashQuickNoteBtn">${icon('note', 16)} Write Note</button>
          <button class="btn btn-primary" id="dashUploadBtn">${icon('upload', 16)} Upload Lecture</button>
        </div>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon indigo">${icon('graduation', 22)}</div>
          <div>
            <div class="stat-value">${courses.length}</div>
            <div class="stat-label">Active Courses</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon emerald">${icon('layers', 22)}</div>
          <div>
            <div class="stat-value">${visibleMats.length}</div>
            <div class="stat-label">Uploaded Materials</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon amber">${icon('checkCircle', 22)}</div>
          <div>
            <div class="stat-value">${studiedCount} / ${visibleMats.length}</div>
            <div class="stat-label">Lectures Studied</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon rose">${icon('database', 22)}</div>
          <div>
            <div class="stat-value">${formatBytes(totalBytes)}</div>
            <div class="stat-label">Vault Size</div>
          </div>
        </div>
      </div>

      <div class="section-header">
        <h2 class="section-title">Your Courses</h2>
        <button class="btn btn-ghost btn-sm" id="dashNewCourseLink">+ New Course</button>
      </div>
      ${
        courses.length
          ? `<div class="courses-grid">
              ${courses
                .map((c) => {
                  const mats = state.materials.filter((m) => m.courseId === c.id);
                  const done = mats.filter((m) => m.completed).length;
                  const pct = mats.length ? Math.round((done / mats.length) * 100) : 0;
                  return `
                    <article class="course-card" style="--course-color:${escapeHtml(c.color || '#6366f1')}" data-open-course="${escapeHtml(c.id)}">
                      <div class="course-card-top">
                        <span class="course-code-badge">${escapeHtml(c.code)}</span>
                        <span class="course-semester-tag">${escapeHtml(c.semester)} &bull; ${c.credits || 3} Cr</span>
                      </div>
                      <div>
                        <h3 class="course-card-title">${escapeHtml(c.title)}</h3>
                        <div class="course-card-instructor">${escapeHtml(c.instructor || 'Instructor not set')}</div>
                      </div>
                      <div class="course-progress-wrap">
                        <div class="course-progress-labels">
                          <span>${mats.length} material${mats.length === 1 ? '' : 's'}</span>
                          <span>${pct}% studied</span>
                        </div>
                        <div class="progress-track">
                          <div class="progress-fill" style="width:${pct}%;background:${escapeHtml(c.color || '#6366f1')}"></div>
                        </div>
                      </div>
                    </article>
                  `;
                })
                .join('')}
            </div>`
          : `<div class="empty-state">
              <h4>No courses in this semester</h4>
              <p>Create your first EWU course to organize lectures and notes.</p>
              <button class="btn btn-primary" id="emptyCourseBtn">+ Add First Course</button>
            </div>`
      }

      <div class="section-header">
        <h2 class="section-title">Recent Uploads &amp; Notes</h2>
        <button class="btn btn-ghost btn-sm" id="viewAllMatsBtn">View All &rarr;</button>
      </div>
      ${
        recentMats.length
          ? `<div id="dashRecentList" class="materials-list">${recentMats.map(renderMaterialRow).join('')}</div>`
          : `<div class="empty-state"><p>No materials uploaded yet. Drag &amp; drop a PDF or write your first Markdown note!</p></div>`
      }

      <div class="section-header">
        <h2 class="section-title">Upcoming Deadlines</h2>
        <button class="btn btn-ghost btn-sm" id="viewAllTasksBtn">Manage Tasks &rarr;</button>
      </div>
      ${
        pendingTasks.length
          ? `<div class="task-list">
              ${pendingTasks.map(renderTaskItem).join('')}
            </div>`
          : `<div class="empty-state"><p>All caught up! No pending deadlines.</p></div>`
      }
    `;

    $('dashUploadBtn').onclick = () => openUploadModal();
    $('dashQuickNoteBtn').onclick = () => openNoteModal();
    $('dashAddCourseBtn').onclick = () => openCourseModal();
    $('dashNewCourseLink').onclick = () => openCourseModal();
    if ($('emptyCourseBtn')) $('emptyCourseBtn').onclick = () => openCourseModal();
    $('viewAllMatsBtn').onclick = () => navigateTo('all-materials');
    $('viewAllTasksBtn').onclick = () => navigateTo('deadlines');

    root.querySelectorAll('[data-open-course]').forEach((card) => {
      card.onclick = () => navigateTo('course', card.getAttribute('data-open-course'));
    });

    if ($('dashRecentList')) bindMaterialRowEvents($('dashRecentList'));
    bindTaskEvents(root);
  }

  function renderMaterialsPage(root, starredOnly) {
    const base = starredOnly ? state.materials.filter((m) => m.starred) : state.materials;
    const list = getFilteredMaterials(base);

    root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">${starredOnly ? 'Starred Materials' : 'All Course Materials'}</h1>
          <p class="page-subtitle">${list.length} item${list.length === 1 ? '' : 's'} matching current filters.</p>
        </div>
        <div class="page-actions">
          <button class="btn btn-secondary" id="pageNoteBtn">${icon('note', 16)} Write Note</button>
          <button class="btn btn-primary" id="pageUploadBtn">${icon('upload', 16)} Upload Material</button>
        </div>
      </div>

      ${renderMaterialsToolbar()}

      ${
        list.length
          ? `<div id="materialsContainer" class="materials-list">${list.map(renderMaterialRow).join('')}</div>`
          : `<div class="empty-state">
              <h4>Nothing found</h4>
              <p>Try clearing filters or upload a new lecture/file.</p>
            </div>`
      }
    `;

    $('pageUploadBtn').onclick = () => openUploadModal();
    $('pageNoteBtn').onclick = () => openNoteModal();
    bindMaterialsToolbarEvents();
    if ($('materialsContainer')) bindMaterialRowEvents($('materialsContainer'));
  }

  function renderCourseDetail(root) {
    const course = state.courses.find((c) => c.id === state.activeCourseId);
    if (!course) {
      navigateTo('dashboard');
      return;
    }

    const courseMats = state.materials.filter((m) => m.courseId === course.id);
    const filtered = getFilteredMaterials(courseMats);
    const studied = courseMats.filter((m) => m.completed).length;
    const pct = courseMats.length ? Math.round((studied / courseMats.length) * 100) : 0;

    root.innerHTML = `
      <div class="course-hero" style="--course-color:${escapeHtml(course.color || '#6366f1')}">
        <div class="course-hero-top">
          <div>
            <span class="course-code-badge">${escapeHtml(course.code)} &bull; ${escapeHtml(course.department || '')}</span>
            <h1 class="page-title" style="margin-top:8px;">${escapeHtml(course.title)}</h1>
            <div class="course-hero-meta">
              <span>${escapeHtml(course.semester)}</span>
              <span>&bull; ${course.credits || 3} Credits</span>
              ${course.instructor ? `<span>&bull; Instructor: ${escapeHtml(course.instructor)}</span>` : ''}
              <span>&bull; ${studied}/${courseMats.length} Studied (${pct}%)</span>
            </div>
            ${course.description ? `<p class="page-subtitle" style="margin-top:10px;">${escapeHtml(course.description)}</p>` : ''}
          </div>
          <div class="page-actions">
            <button class="btn btn-ghost btn-sm" id="editCourseBtn">${icon('edit', 15)} Edit</button>
            <button class="btn btn-danger btn-sm" id="deleteCourseBtn">${icon('trash', 15)} Delete</button>
            <button class="btn btn-secondary btn-sm" id="courseNoteBtn">${icon('note', 15)} Write Note</button>
            <button class="btn btn-primary btn-sm" id="courseUploadBtn">${icon('upload', 15)} Upload</button>
          </div>
        </div>
      </div>

      <div id="courseInlineDrop" class="inline-drop-banner" tabindex="0">
        <strong>Quick Dropzone:</strong> Drag &amp; drop lecture PDFs, slides, or code files right here to upload straight into <strong>${escapeHtml(course.code)}</strong>
      </div>

      ${renderMaterialsToolbar()}

      ${
        filtered.length
          ? `<div id="courseMaterialsList" class="materials-list">${filtered.map(renderMaterialRow).join('')}</div>`
          : `<div class="empty-state">
              <h4>No materials in ${escapeHtml(course.code)} yet</h4>
              <p>Upload your lecture slides, PDFs, assignments, or notes using the button or dropzone above.</p>
            </div>`
      }
    `;

    $('courseUploadBtn').onclick = () => openUploadModal(course.id);
    $('courseNoteBtn').onclick = () => openNoteModal(course.id);
    $('editCourseBtn').onclick = () => openCourseModal(course);
    $('deleteCourseBtn').onclick = async () => {
      if (!confirm(`Delete ${course.code} (${course.title}) and all its materials?`)) return;
      await VaultStorage.deleteCourse(course.id);
      toast(`${course.code} deleted`, 'warning');
      navigateTo('dashboard');
      await refreshData();
    };

    const inlineDrop = $('courseInlineDrop');
    inlineDrop.onclick = () => openUploadModal(course.id);
    inlineDrop.ondragover = (e) => {
      e.preventDefault();
      inlineDrop.classList.add('drag-over');
    };
    inlineDrop.ondragleave = () => inlineDrop.classList.remove('drag-over');
    inlineDrop.ondrop = async (e) => {
      e.preventDefault();
      inlineDrop.classList.remove('drag-over');
      const files = Array.from(e.dataTransfer.files || []);
      if (!files.length) return;
      await quickUploadFilesToCourse(files, course.id);
    };

    bindMaterialsToolbarEvents();
    if ($('courseMaterialsList')) bindMaterialRowEvents($('courseMaterialsList'));
  }

  function renderMaterialsToolbar() {
    return `
      <div class="toolbar">
        <div class="filter-pills">
          ${CATEGORIES.map(
            (cat) => `
              <button class="filter-pill ${state.categoryFilter === cat ? 'active' : ''}" data-cat-filter="${cat}">
                ${cat}
              </button>
            `
          ).join('')}
        </div>
        <div class="toolbar-controls">
          <input id="inlineSearchInput" type="search" class="input" style="width:210px;padding:6px 10px;" placeholder="Filter in view..." value="${escapeHtml(state.searchFilter)}" />
          <select id="sortMaterialsSelect" class="select-pill">
            <option value="newest" ${state.sortBy === 'newest' ? 'selected' : ''}>Newest</option>
            <option value="oldest" ${state.sortBy === 'oldest' ? 'selected' : ''}>Oldest</option>
            <option value="title" ${state.sortBy === 'title' ? 'selected' : ''}>Title A-Z</option>
            <option value="size" ${state.sortBy === 'size' ? 'selected' : ''}>Largest</option>
          </select>
        </div>
      </div>
    `;
  }

  function bindMaterialsToolbarEvents() {
    document.querySelectorAll('[data-cat-filter]').forEach((btn) => {
      btn.onclick = () => {
        state.categoryFilter = btn.getAttribute('data-cat-filter');
        renderCurrentView();
      };
    });
    const sortEl = $('sortMaterialsSelect');
    if (sortEl) {
      sortEl.onchange = () => {
        state.sortBy = sortEl.value;
        renderCurrentView();
      };
    }
    const inlineInput = $('inlineSearchInput');
    if (inlineInput) {
      inlineInput.oninput = () => {
        state.searchFilter = inlineInput.value;
        const pos = inlineInput.selectionStart;
        renderCurrentView();
        const fresh = $('inlineSearchInput');
        if (fresh) {
          fresh.focus();
          fresh.setSelectionRange(pos, pos);
        }
      };
    }
  }

  function renderTaskItem(task) {
    const course = state.courses.find((c) => c.id === task.courseId);
    return `
      <div class="task-item ${task.done ? 'done' : ''}">
        <input type="checkbox" class="mat-checkbox" data-toggle-task="${escapeHtml(task.id)}" ${task.done ? 'checked' : ''} />
        <div class="task-title">
          <div>${escapeHtml(task.title)}</div>
          <div class="muted-text small">
            ${course ? `${escapeHtml(course.code)} &bull; ` : ''}Due: ${escapeHtml(task.dueDate || 'No date')}
          </div>
        </div>
        <span class="priority-badge priority-${escapeHtml(task.priority || 'medium')}">${escapeHtml(task.priority || 'medium')}</span>
        <button class="mat-action-btn danger" data-delete-task="${escapeHtml(task.id)}" title="Delete task">${icon('trash', 16)}</button>
      </div>
    `;
  }

  function bindTaskEvents(root) {
    root.querySelectorAll('[data-toggle-task]').forEach((chk) => {
      chk.onchange = async () => {
        const id = chk.getAttribute('data-toggle-task');
        const task = state.tasks.find((t) => t.id === id);
        if (!task) return;
        task.done = chk.checked;
        await VaultStorage.saveTask(task);
        await refreshData();
      };
    });
    root.querySelectorAll('[data-delete-task]').forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute('data-delete-task');
        await VaultStorage.deleteTask(id);
        toast('Task removed', 'warning');
        await refreshData();
      };
    });
  }

  function renderDeadlinesView(root) {
    root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Deadlines &amp; Study Checklist</h1>
          <p class="page-subtitle">Track lab submissions, quizzes, midterms, and finals across your EWU courses.</p>
        </div>
        <div class="page-actions">
          <button class="btn btn-primary" id="addTaskPageBtn">${icon('plus', 16)} Add Deadline</button>
        </div>
      </div>
      ${
        state.tasks.length
          ? `<div class="task-list">${state.tasks.map(renderTaskItem).join('')}</div>`
          : `<div class="empty-state"><h4>No deadlines added yet</h4><p>Add assignments, quizzes, or exam dates to stay organized.</p></div>`
      }
    `;
    $('addTaskPageBtn').onclick = openTaskModal;
    bindTaskEvents(root);
  }

  function renderSettingsView(root) {
    const s = state.settings;
    root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Backup &amp; Vault Settings</h1>
          <p class="page-subtitle">Customize your profile and export/restore all courses, notes, and uploaded files.</p>
        </div>
      </div>

      <div class="settings-grid">
        <section class="settings-card">
          <h3>Student Profile</h3>
          <p class="muted-text small">Displayed on your dashboard header.</p>
          <form id="profileForm" style="margin-top:14px;">
            <div class="form-group">
              <label for="profNameInput">Your Name</label>
              <input id="profNameInput" class="input" type="text" value="${escapeHtml(s.studentName || '')}" />
            </div>
            <div class="form-grid-2">
              <div class="form-group">
                <label for="profIdInput">EWU Student ID</label>
                <input id="profIdInput" class="input" type="text" placeholder="2026-1-60-..." value="${escapeHtml(s.studentId || '')}" />
              </div>
              <div class="form-group">
                <label for="profDeptInput">Department</label>
                <input id="profDeptInput" class="input" type="text" value="${escapeHtml(s.department || 'CSE')}" />
              </div>
            </div>
            <button type="submit" class="btn btn-primary btn-sm">Save Profile</button>
          </form>
        </section>

        <section class="settings-card">
          <h3>Export &amp; Restore Backup</h3>
          <p class="muted-text small">All uploaded files live locally in your browser's IndexedDB. Export a portable JSON backup anytime to move devices or keep a copy in GitHub/Drive.</p>
          <div class="settings-actions">
            <button id="exportFullBtn" class="btn btn-primary btn-sm">${icon('download', 15)} Export Full Vault (.json)</button>
            <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
              ${icon('upload', 15)} Import Backup (.json)
              <input id="importBackupInput" type="file" accept=".json,application/json" hidden />
            </label>
          </div>
          <hr style="border:none;border-top:1px solid var(--border);margin:18px 0;">
          <h4 style="margin:0 0 6px;">Reset / Demo Data</h4>
          <p class="muted-text small">Clear all courses &amp; files, or re-load starter EWU sample courses.</p>
          <div class="settings-actions">
            <button id="reloadSeedBtn" class="btn btn-ghost btn-sm">Restore EWU Starter Courses</button>
            <button id="clearVaultBtn" class="btn btn-danger btn-sm">Clear Entire Vault</button>
          </div>
        </section>
      </div>
    `;

    $('profileForm').onsubmit = (e) => {
      e.preventDefault();
      VaultStorage.saveSettings({
        studentName: $('profNameInput').value.trim() || 'EWU Student',
        studentId: $('profIdInput').value.trim(),
        department: $('profDeptInput').value.trim() || 'CSE',
      });
      toast('Profile updated!');
      refreshData();
    };

    $('exportFullBtn').onclick = async () => {
      toast('Preparing full vault export...');
      const payload = await VaultStorage.exportVault(true);
      const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ewu-course-vault-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast('Backup downloaded!');
    };

    $('importBackupInput').onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const data = JSON.parse(text);
        const replace = confirm('Click OK to MERGE with current vault, or Cancel to abort.');
        if (!replace) return;
        await VaultStorage.importVault(data, 'merge');
        toast('Vault backup imported!');
        await refreshData();
      } catch (err) {
        toast(err.message || 'Failed to import backup file', 'error');
      }
      e.target.value = '';
    };

    $('reloadSeedBtn').onclick = async () => {
      VaultStorage.saveSettings({ seeded: false });
      await VaultSeed.seedStarterData(VaultStorage);
      toast('Starter EWU courses restored!');
      await refreshData();
    };

    $('clearVaultBtn').onclick = async () => {
      if (!confirm('Are you sure? This will delete ALL courses, lectures, files, and tasks!')) return;
      await VaultStorage.clearAllData();
      VaultStorage.saveSettings({ seeded: true });
      toast('Vault cleared.', 'warning');
      await refreshData();
    };
  }

  // =========================================================================
  // Modals: Upload, Note, Course, Edit Material, Preview, Task, Search
  // =========================================================================

  function populateCourseDropdown(selectEl, preselectId) {
    if (!state.courses.length) {
      selectEl.innerHTML = `<option value="">-- Create a course first --</option>`;
      return;
    }
    selectEl.innerHTML = state.courses
      .map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.code)} — ${escapeHtml(c.title)}</option>`)
      .join('');
    if (preselectId && state.courses.some((c) => c.id === preselectId)) {
      selectEl.value = preselectId;
    }
  }

  function setUploadMode(mode) {
    state.uploadMode = mode;
    document.querySelectorAll('[data-upload-mode]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.uploadMode === mode);
    });
    $('uploadFilePane').classList.toggle('hidden', mode !== 'file');
    $('uploadLinkPane').classList.toggle('hidden', mode !== 'link');
  }

  function renderSelectedFilesChips() {
    const listEl = $('selectedFilesList');
    if (!state.pendingFiles.length) {
      listEl.innerHTML = '';
      return;
    }
    listEl.innerHTML = state.pendingFiles
      .map(
        (f, idx) => `
          <span class="selected-file-chip">
            ${escapeHtml(f.name)} (${formatBytes(f.size)})
            <button type="button" class="link-btn" data-remove-file="${idx}" style="text-decoration:none;">&times;</button>
          </span>
        `
      )
      .join('');
    listEl.querySelectorAll('[data-remove-file]').forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.getAttribute('data-remove-file'));
        state.pendingFiles.splice(idx, 1);
        renderSelectedFilesChips();
      };
    });
  }

  function openUploadModal(courseId = null) {
    if (!state.courses.length) {
      toast('Please create a course first!', 'warning');
      openCourseModal();
      return;
    }
    $('uploadForm').reset();
    state.pendingFiles = [];
    renderSelectedFilesChips();
    setUploadMode('file');
    populateCourseDropdown($('matCourseSelect'), courseId || state.activeCourseId);
    openModal('uploadModal');
  }

  async function quickUploadFilesToCourse(files, courseId) {
    let uploaded = 0;
    for (const file of files) {
      const fileId = VaultStorage.uid('file');
      await VaultStorage.saveFileBlob(fileId, file, file.name, file.type);
      await VaultStorage.saveMaterial({
        id: VaultStorage.uid('mat'),
        courseId,
        title: file.name.replace(/\.[^/.]+$/, ''),
        category: 'Lecture',
        lectureNo: '',
        kind: 'file',
        fileId,
        fileName: file.name,
        mimeType: file.type || 'application/octet-stream',
        size: file.size,
        tags: [],
        description: '',
        starred: false,
        completed: false,
        createdAt: Date.now(),
      });
      uploaded++;
    }
    toast(`Uploaded ${uploaded} file${uploaded > 1 ? 's' : ''} to course!`);
    await refreshData();
  }

  function openNoteModal(courseId = null) {
    if (!state.courses.length) {
      toast('Please create a course first!', 'warning');
      openCourseModal();
      return;
    }
    $('noteForm').reset();
    $('noteEditId').value = '';
    $('noteLivePreview').classList.add('hidden');
    $('noteContentInput').classList.remove('hidden');
    $('toggleNotePreviewBtn').textContent = 'Preview';
    populateCourseDropdown($('noteCourseSelect'), courseId || state.activeCourseId);
    openModal('noteModal');
  }

  function openCourseModal(existingCourse = null) {
    $('courseForm').reset();
    const isEdit = Boolean(existingCourse && existingCourse.id);
    $('courseModalTitle').textContent = isEdit ? `Edit ${existingCourse.code}` : 'Add New Course';
    $('courseEditId').value = isEdit ? existingCourse.id : '';
    $('courseCodeInput').value = isEdit ? existingCourse.code : '';
    $('courseDeptInput').value = isEdit ? existingCourse.department || '' : state.settings.department || 'CSE';
    $('courseTitleInput').value = isEdit ? existingCourse.title : '';
    $('courseSemesterInput').value = isEdit
      ? existingCourse.semester
      : state.settings.activeSemester !== 'All'
      ? state.settings.activeSemester
      : 'Fall 2026';
    $('courseCreditsInput').value = isEdit ? existingCourse.credits || 3.0 : 3.0;
    $('courseInstructorInput').value = isEdit ? existingCourse.instructor || '' : '';
    $('courseDescInput').value = isEdit ? existingCourse.description || '' : '';

    const chosenColor = isEdit ? existingCourse.color || COURSE_COLORS[0] : COURSE_COLORS[0];
    $('courseColorInput').value = chosenColor;
    renderColorSwatches(chosenColor);
    openModal('courseModal');
  }

  function renderColorSwatches(selected) {
    const row = $('colorPickerRow');
    row.innerHTML = COURSE_COLORS.map(
      (col) => `
        <button type="button" class="color-swatch ${col === selected ? 'selected' : ''}" data-pick-color="${col}" style="background:${col}" aria-label="Color ${col}"></button>
      `
    ).join('');
    row.querySelectorAll('[data-pick-color]').forEach((btn) => {
      btn.onclick = () => {
        const val = btn.getAttribute('data-pick-color');
        $('courseColorInput').value = val;
        renderColorSwatches(val);
      };
    });
  }

  function openEditMaterialModal(matId) {
    const mat = state.materials.find((m) => m.id === matId);
    if (!mat) return;
    $('editMatId').value = mat.id;
    $('editMatTitleInput').value = mat.title || '';
    populateCourseDropdown($('editMatCourseSelect'), mat.courseId);
    $('editMatCategorySelect').value = mat.category || 'Lecture';
    $('editMatLectureInput').value = mat.lectureNo || '';
    $('editMatTagsInput').value = (mat.tags || []).join(', ');
    $('editMatDescInput').value = mat.description || '';
    openModal('editMaterialModal');
  }

  async function openPreview(matId) {
    const mat = state.materials.find((m) => m.id === matId);
    if (!mat) return;
    const course = state.courses.find((c) => c.id === mat.courseId);
    $('previewCourseBadge').textContent = course ? course.code : 'Course';
    $('previewTitle').textContent = mat.title;
    openModal('previewModal');
    await VaultPreview.renderPreview(mat, course, $('previewBody'), $('previewActions'), {
      formatBytes,
      toast,
    });
  }

  function openTaskModal() {
    $('taskForm').reset();
    populateCourseDropdown($('taskCourseSelect'), state.activeCourseId);
    $('taskDueInput').value = new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10);
    openModal('taskModal');
  }

  function openSearchPalette() {
    $('globalSearchInput').value = '';
    renderSearchResults('');
    openModal('searchModal');
    setTimeout(() => $('globalSearchInput').focus(), 40);
  }

  function renderSearchResults(query) {
    const q = query.trim().toLowerCase();
    const resEl = $('globalSearchResults');

    const matchedCourses = state.courses.filter((c) =>
      `${c.code} ${c.title} ${c.instructor || ''} ${c.semester}`.toLowerCase().includes(q)
    );
    const matchedMats = state.materials.filter((m) =>
      `${m.title} ${m.fileName || ''} ${m.category} ${(m.tags || []).join(' ')} ${m.description || ''}`
        .toLowerCase()
        .includes(q)
    );

    if (!matchedCourses.length && !matchedMats.length) {
      resEl.innerHTML = `<p class="muted-text" style="padding:18px;text-align:center;">No matching courses or materials found.</p>`;
      return;
    }

    let html = '';
    if (matchedCourses.length) {
      html += `<div class="nav-section-label">Courses</div>`;
      html += matchedCourses.slice(0, 5).map(
        (c) => `
          <button class="command-item" data-jump-course="${escapeHtml(c.id)}">
            <span class="course-nav-dot" style="background:${escapeHtml(c.color || '#6366f1')}"></span>
            <span><strong>${escapeHtml(c.code)}</strong> — ${escapeHtml(c.title)}</span>
            <span class="muted-text small" style="margin-left:auto;">${escapeHtml(c.semester)}</span>
          </button>
        `
      ).join('');
    }
    if (matchedMats.length) {
      html += `<div class="nav-section-label">Materials &amp; Lectures</div>`;
      html += matchedMats.slice(0, 10).map((m) => {
        const course = state.courses.find((c) => c.id === m.courseId);
        return `
          <button class="command-item" data-jump-mat="${escapeHtml(m.id)}">
            <span>${icon(getMaterialIconName(m), 16)}</span>
            <span>${escapeHtml(m.title)}</span>
            <span class="course-pill" style="margin-left:auto;">${escapeHtml(course ? course.code : 'File')}</span>
          </button>
        `;
      }).join('');
    }

    resEl.innerHTML = html;
    resEl.querySelectorAll('[data-jump-course]').forEach((btn) => {
      btn.onclick = () => {
        closeModal('searchModal');
        navigateTo('course', btn.getAttribute('data-jump-course'));
      };
    });
    resEl.querySelectorAll('[data-jump-mat]').forEach((btn) => {
      btn.onclick = () => {
        closeModal('searchModal');
        openPreview(btn.getAttribute('data-jump-mat'));
      };
    });
  }

  // Mobile sidebar helpers
  function openMobileSidebar() {
    $('sidebar').classList.add('open');
    $('sidebarOverlay').classList.add('open');
  }
  function closeMobileSidebar() {
    $('sidebar').classList.remove('open');
    $('sidebarOverlay').classList.remove('open');
  }

  // =========================================================================
  // Event Wiring & Init
  // =========================================================================

  function bindGlobalEvents() {
    // Sidebar nav
    document.querySelectorAll('.sidebar-nav .nav-item[data-view]').forEach((btn) => {
      btn.onclick = () => {
        navigateTo(btn.dataset.view);
        closeMobileSidebar();
      };
    });
    document.querySelector('.sidebar-footer .nav-item[data-view="settings"]').onclick = () => {
      navigateTo('settings');
      closeMobileSidebar();
    };

    $('quickUploadBtn').onclick = () => {
      openUploadModal();
      closeMobileSidebar();
    };
    $('quickNoteBtn').onclick = () => {
      openNoteModal();
      closeMobileSidebar();
    };
    $('addCourseSidebarBtn').onclick = () => openCourseModal();
    $('topAddCourseBtn').onclick = () => openCourseModal();

    $('openSidebarBtn').onclick = openMobileSidebar;
    $('closeSidebarBtn').onclick = closeMobileSidebar;
    $('sidebarOverlay').onclick = closeMobileSidebar;

    $('semesterFilterSelect').onchange = (e) => {
      VaultStorage.saveSettings({ activeSemester: e.target.value });
      refreshData();
    };

    $('themeToggleBtn').onclick = () => {
      const next = state.settings.theme === 'dark' ? 'light' : 'dark';
      VaultStorage.saveSettings({ theme: next });
      state.settings.theme = next;
      applyTheme(next);
    };

    // Modal close buttons & backdrop click
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.onclick = () => closeModal(btn.getAttribute('data-close-modal'));
    });
    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.onclick = (e) => {
        if (e.target === backdrop) closeModal(backdrop.id);
      };
    });

    // Search palette
    $('commandSearchBtn').onclick = openSearchPalette;
    $('globalSearchInput').oninput = (e) => renderSearchResults(e.target.value);

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSearchPalette();
      } else if (e.key === 'Escape') {
        closeAllModals();
      }
    });

    // Upload modal tabs & dropzone
    document.querySelectorAll('[data-upload-mode]').forEach((btn) => {
      btn.onclick = () => setUploadMode(btn.dataset.uploadMode);
    });
    $('browseFilesBtn').onclick = () => $('fileInput').click();
    $('fileInput').onchange = (e) => {
      state.pendingFiles.push(...Array.from(e.target.files || []));
      renderSelectedFilesChips();
      e.target.value = '';
    };
    const dropZone = $('dropZone');
    dropZone.ondragover = (e) => {
      e.preventDefault();
      dropZone.classList.add('drag-over');
    };
    dropZone.ondragleave = () => dropZone.classList.remove('drag-over');
    dropZone.ondrop = (e) => {
      e.preventDefault();
      dropZone.classList.remove('drag-over');
      state.pendingFiles.push(...Array.from(e.dataTransfer.files || []));
      renderSelectedFilesChips();
    };

    // Submit Upload Form
    $('uploadForm').onsubmit = async (e) => {
      e.preventDefault();
      const courseId = $('matCourseSelect').value;
      if (!courseId) {
        toast('Please select a course.', 'warning');
        return;
      }
      const category = $('matCategorySelect').value;
      const customTitle = $('matTitleInput').value.trim();
      const lectureNo = $('matLectureNoInput').value.trim();
      const tags = $('matTagsInput')
        .value.split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const description = $('matDescInput').value.trim();

      if (state.uploadMode === 'link') {
        const url = $('linkUrlInput').value.trim();
        if (!url) {
          toast('Please paste a valid URL.', 'warning');
          return;
        }
        await VaultStorage.saveMaterial({
          id: VaultStorage.uid('mat'),
          courseId,
          title: customTitle || url,
          category,
          lectureNo,
          kind: 'link',
          externalUrl: url,
          fileName: 'External Resource',
          mimeType: 'text/uri-list',
          size: 0,
          tags,
          description,
          starred: false,
          completed: false,
          createdAt: Date.now(),
        });
        toast('Link saved to vault!');
      } else {
        if (!state.pendingFiles.length) {
          toast('Please select or drop at least one file.', 'warning');
          return;
        }
        for (const file of state.pendingFiles) {
          const fileId = VaultStorage.uid('file');
          await VaultStorage.saveFileBlob(fileId, file, file.name, file.type);
          await VaultStorage.saveMaterial({
            id: VaultStorage.uid('mat'),
            courseId,
            title:
              state.pendingFiles.length === 1 && customTitle
                ? customTitle
                : file.name.replace(/\.[^/.]+$/, ''),
            category,
            lectureNo,
            kind: 'file',
            fileId,
            fileName: file.name,
            mimeType: file.type || 'application/octet-stream',
            size: file.size,
            tags,
            description,
            starred: false,
            completed: false,
            createdAt: Date.now(),
          });
        }
        toast(`Saved ${state.pendingFiles.length} file(s) to vault!`);
      }

      closeModal('uploadModal');
      await refreshData();
    };

    // Note Modal Preview & Submit
    $('toggleNotePreviewBtn').onclick = () => {
      const textarea = $('noteContentInput');
      const preview = $('noteLivePreview');
      const showingPreview = !preview.classList.contains('hidden');
      if (showingPreview) {
        preview.classList.add('hidden');
        textarea.classList.remove('hidden');
        $('toggleNotePreviewBtn').textContent = 'Preview';
      } else {
        preview.innerHTML = renderMarkdown(textarea.value);
        textarea.classList.add('hidden');
        preview.classList.remove('hidden');
        $('toggleNotePreviewBtn').textContent = 'Edit';
      }
    };

    $('noteForm').onsubmit = async (e) => {
      e.preventDefault();
      const courseId = $('noteCourseSelect').value;
      const title = $('noteTitleInput').value.trim();
      const category = $('noteCategorySelect').value;
      const content = $('noteContentInput').value;
      const tags = $('noteTagsInput')
        .value.split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const safeName = title.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'note';
      const fileName = `${safeName}.md`;
      const blob = new Blob([content], { type: 'text/markdown' });
      const fileId = VaultStorage.uid('file');
      await VaultStorage.saveFileBlob(fileId, blob, fileName, 'text/markdown');
      await VaultStorage.saveMaterial({
        id: VaultStorage.uid('mat'),
        courseId,
        title,
        category,
        lectureNo: '',
        kind: 'file',
        fileId,
        fileName,
        mimeType: 'text/markdown',
        size: blob.size,
        tags,
        description: 'Created with Quick Markdown Note composer',
        starred: false,
        completed: false,
        createdAt: Date.now(),
      });

      closeModal('noteModal');
      toast('Markdown note saved!');
      await refreshData();
    };

    // Course Modal Submit
    $('courseForm').onsubmit = async (e) => {
      e.preventDefault();
      const existingId = $('courseEditId').value;
      const existing = existingId ? state.courses.find((c) => c.id === existingId) : null;
      const course = {
        id: existingId || VaultStorage.uid('course'),
        code: $('courseCodeInput').value.trim().toUpperCase(),
        department: $('courseDeptInput').value.trim().toUpperCase() || 'CSE',
        title: $('courseTitleInput').value.trim(),
        semester: $('courseSemesterInput').value.trim() || 'Fall 2026',
        credits: parseFloat($('courseCreditsInput').value) || 3.0,
        instructor: $('courseInstructorInput').value.trim(),
        color: $('courseColorInput').value || COURSE_COLORS[0],
        description: $('courseDescInput').value.trim(),
        createdAt: existing ? existing.createdAt : Date.now(),
      };
      await VaultStorage.saveCourse(course);
      closeModal('courseModal');
      toast(existingId ? `${course.code} updated!` : `${course.code} added!`);
      await refreshData();
    };

    // Edit Material Form
    $('editMaterialForm').onsubmit = async (e) => {
      e.preventDefault();
      const id = $('editMatId').value;
      const mat = state.materials.find((m) => m.id === id);
      if (!mat) return;
      mat.title = $('editMatTitleInput').value.trim();
      mat.courseId = $('editMatCourseSelect').value;
      mat.category = $('editMatCategorySelect').value;
      mat.lectureNo = $('editMatLectureInput').value.trim();
      mat.tags = $('editMatTagsInput')
        .value.split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      mat.description = $('editMatDescInput').value.trim();
      await VaultStorage.saveMaterial(mat);
      closeModal('editMaterialModal');
      toast('Material updated!');
      await refreshData();
    };

    // Task Modal Submit
    $('taskForm').onsubmit = async (e) => {
      e.preventDefault();
      await VaultStorage.saveTask({
        id: VaultStorage.uid('task'),
        title: $('taskTitleInput').value.trim(),
        courseId: $('taskCourseSelect').value,
        dueDate: $('taskDueInput').value,
        priority: $('taskPrioritySelect').value,
        done: false,
        createdAt: Date.now(),
      });
      closeModal('taskModal');
      toast('Deadline added!');
      await refreshData();
    };

    // Bulk actions
    $('bulkClearBtn').onclick = () => {
      state.selectedIds.clear();
      updateBulkBar();
      renderCurrentView();
    };
    $('bulkStudyBtn').onclick = async () => {
      for (const id of state.selectedIds) {
        const m = state.materials.find((x) => x.id === id);
        if (m) {
          m.completed = true;
          await VaultStorage.saveMaterial(m);
        }
      }
      state.selectedIds.clear();
      toast('Marked selected as studied!');
      await refreshData();
    };
    $('bulkStarBtn').onclick = async () => {
      for (const id of state.selectedIds) {
        const m = state.materials.find((x) => x.id === id);
        if (m) {
          m.starred = !m.starred;
          await VaultStorage.saveMaterial(m);
        }
      }
      state.selectedIds.clear();
      toast('Updated bookmarks!');
      await refreshData();
    };
    $('bulkDeleteBtn').onclick = async () => {
      const count = state.selectedIds.size;
      if (!confirm(`Delete ${count} selected material(s)?`)) return;
      for (const id of state.selectedIds) {
        await VaultStorage.deleteMaterial(id);
      }
      state.selectedIds.clear();
      toast(`Deleted ${count} item(s)`, 'warning');
      await refreshData();
    };
  }

  async function init() {
    hydrateStaticIcons();
    const settings = VaultStorage.getSettings();
    applyTheme(settings.theme || 'dark');
    await VaultStorage.openDB();
    await VaultSeed.seedStarterData(VaultStorage);
    bindGlobalEvents();
    await refreshData();
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
