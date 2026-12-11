/**
 * EWU Course Vault — Public Read-Only Application Controller
 * Content is strictly loaded from `data/vault.js` (code-controlled by owner).
 * Supports unique shareable hash links for every semester, course, and material.
 */
(function (global) {
  'use strict';

  const { VAULT_DATA, VaultIcons, VaultPreview, VaultMarkdown } = global;
  const { icon } = VaultIcons;
  const { escapeHtml } = VaultMarkdown;

  const BASE_CATEGORIES = ['All', 'Lecture', 'Note', 'Lab', 'Assignment', 'Book', 'Term Paper', 'Project'];
  const PREFS_KEY = 'ewu_vault_visitor_prefs_v1';

  function loadVisitorPrefs() {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return {
        theme: parsed.theme || 'dark',
        bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
        studied: Array.isArray(parsed.studied) ? parsed.studied : [],
      };
    } catch (_) {
      return { theme: 'dark', bookmarks: [], studied: [] };
    }
  }

  function saveVisitorPrefs(prefs) {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  }

  const prefs = loadVisitorPrefs();

  const state = {
    view: 'dashboard', // 'dashboard' | 'semesters' | 'categories' | 'all-materials' | 'starred' | 'course'
    activeSemesterId: 'All',
    activeCourseCategoryId: 'All',
    activeCourseId: null,
    categoryFilter: 'All',
    sortBy: 'newest',
    searchFilter: '',
  };

  const data = VAULT_DATA || { site: {}, semesters: [], courseCategories: [], courses: [], materials: [] };

  const CATEGORIES = (() => {
    const list = BASE_CATEGORIES.slice();
    const seen = new Set(list.map((c) => c.toLowerCase()));
    (data.materials || []).forEach((m) => {
      if (m.category && !seen.has(m.category.toLowerCase())) {
        seen.add(m.category.toLowerCase());
        list.push(m.category);
      }
    });
    return list;
  })();

  const $ = (id) => document.getElementById(id);

  function toast(message, type = 'success') {
    const container = $('toastContainer');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 220);
    }, 3000);
  }

  function hydrateStaticIcons() {
    document.querySelectorAll('[data-icon]').forEach((el) => {
      el.innerHTML = icon(el.getAttribute('data-icon'), 17);
    });
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    $('themeIconSlot').innerHTML = icon(theme === 'dark' ? 'sun' : 'moon', 18);
  }

  function normalizeExternalUrl(rawUrl) {
    if (!rawUrl) return '';
    const trimmed = String(rawUrl).trim();
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return 'https://' + trimmed;
  }

  function encodeFilePath(path) {
    if (!path) return '';
    return String(path)
      .split('/')
      .map((seg) => encodeURIComponent(seg))
      .join('/');
  }

  // Unique Shareable Hash URLs
  function buildShareUrl(hashPath) {
    const base = window.location.href.split('#')[0];
    return `${base}#${hashPath.replace(/^#/, '')}`;
  }

  function getCourseShareUrl(courseId) {
    return buildShareUrl(`course/${encodeURIComponent(courseId)}`);
  }

  function getMaterialShareUrl(matId) {
    return buildShareUrl(`material/${encodeURIComponent(matId)}`);
  }

  async function copyUniqueLink(url) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
        toast('Unique link copied!');
        return;
      }
    } catch (_) {
      // fallback below
    }
    const ta = document.createElement('textarea');
    ta.value = url;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      toast('Unique link copied!');
    } catch (_) {
      toast('Copy link: ' + url, 'warning');
    }
    ta.remove();
  }

  function syncHashFromState() {
    let targetHash = '#overview';
    if (state.view === 'course' && state.activeCourseId) {
      targetHash = `#course/${encodeURIComponent(state.activeCourseId)}`;
    } else if (state.view === 'semesters') {
      targetHash = '#semesters';
    } else if (state.view === 'categories') {
      targetHash = '#categories';
    } else if (state.view === 'all-materials') {
      targetHash = '#materials';
    } else if (state.view === 'starred') {
      targetHash = '#bookmarks';
    } else if (state.activeCourseCategoryId !== 'All') {
      targetHash = `#category/${encodeURIComponent(state.activeCourseCategoryId)}`;
    } else if (state.activeSemesterId !== 'All') {
      targetHash = `#semester/${encodeURIComponent(state.activeSemesterId)}`;
    }
    if (window.location.hash !== targetHash) {
      history.replaceState(null, '', targetHash);
    }
  }

  function applyRouteFromHash() {
    const raw = (window.location.hash || '').replace(/^#\/?/, '');
    if (!raw || raw === 'overview') {
      state.view = 'dashboard';
      state.activeCourseId = null;
      return;
    }
    const parts = raw.split('/');
    const route = parts[0];
    const arg = parts[1] ? decodeURIComponent(parts[1]) : null;

    if (route === 'semesters') {
      state.view = 'semesters';
      state.activeCourseId = null;
    } else if (route === 'categories') {
      state.view = 'categories';
      state.activeCourseId = null;
    } else if (route === 'category' && arg && getCourseCategory(arg)) {
      state.view = 'dashboard';
      state.activeCourseCategoryId = arg;
      state.activeCourseId = null;
    } else if (route === 'materials') {
      state.view = 'all-materials';
      state.activeCourseId = null;
    } else if (route === 'bookmarks' || route === 'starred') {
      state.view = 'starred';
      state.activeCourseId = null;
    } else if (route === 'semester' && arg && getSemester(arg)) {
      state.view = 'dashboard';
      state.activeSemesterId = arg;
      state.activeCourseId = null;
    } else if (route === 'course' && arg && getCourse(arg)) {
      state.view = 'course';
      state.activeCourseId = arg;
    } else if (route === 'material' && arg) {
      const mat = data.materials.find((m) => m.id === arg);
      if (mat) {
        state.view = 'course';
        state.activeCourseId = mat.courseId;
        renderAll(false);
        openPreview(mat.id, false);
        return;
      }
    }
  }

  function openModal(id) {
    const el = $(id);
    if (el) el.classList.remove('hidden');
  }

  function closeModal(id) {
    const el = $(id);
    if (el) el.classList.add('hidden');
    if (id === 'previewModal') {
      $('previewBody').innerHTML = '';
      syncHashFromState();
    }
  }

  function closeAllModals() {
    document.querySelectorAll('.modal-backdrop').forEach((m) => {
      if (!m.classList.contains('hidden')) closeModal(m.id);
    });
  }

  function getCourse(courseId) {
    return data.courses.find((c) => c.id === courseId);
  }

  function getSemester(semesterId) {
    return data.semesters.find((s) => s.id === semesterId);
  }

  function getCourseCategory(categoryId) {
    return (data.courseCategories || []).find((cat) => cat.id === categoryId);
  }

  function getFilteredCourses() {
    let list = data.courses;
    if (state.activeSemesterId !== 'All') {
      list = list.filter((c) => c.semesterId === state.activeSemesterId);
    }
    if (state.activeCourseCategoryId !== 'All') {
      list = list.filter((c) => c.categoryId === state.activeCourseCategoryId);
    }
    return list;
  }

  function getMaterialIconName(mat) {
    if (mat.url && !mat.filePath) return 'link';
    const target = (mat.filePath || mat.fileName || '').toLowerCase();
    if (/\.(png|jpg|jpeg|gif|webp|svg)$/.test(target)) return 'image';
    if (/\.(mp4|webm|mov|ogg)$/.test(target)) return 'video';
    if (/\.(mp3|wav|m4a|aac)$/.test(target)) return 'music';
    if (target.endsWith('.md') || mat.inlineMarkdown) return 'note';
    if (/\.(c|cpp|h|py|java|js|ts|html|css|json|sql|sh)$/.test(target)) return 'fileCode';
    return 'fileText';
  }

  function isBookmarked(id) {
    return prefs.bookmarks.includes(id);
  }

  function isStudied(id) {
    return prefs.studied.includes(id);
  }

  function toggleBookmark(id) {
    const idx = prefs.bookmarks.indexOf(id);
    if (idx >= 0) prefs.bookmarks.splice(idx, 1);
    else prefs.bookmarks.push(id);
    saveVisitorPrefs(prefs);
    renderAll(false);
  }

  function toggleStudied(id) {
    const idx = prefs.studied.indexOf(id);
    if (idx >= 0) prefs.studied.splice(idx, 1);
    else prefs.studied.push(id);
    saveVisitorPrefs(prefs);
    renderAll(false);
  }

  function getSemesterLabel(sem) {
    if (!sem) return '';
    if (sem.number) {
      return sem.name ? `Semester ${sem.number} (${sem.name})` : `Semester ${sem.number}`;
    }
    return sem.name || sem.id || '';
  }

  function getSemesterShort(sem) {
    if (!sem) return '';
    return sem.number ? `Semester ${sem.number}` : (sem.name || sem.id || '');
  }

  function renderSemesterDropdown() {
    const select = $('semesterFilterSelect');
    const sorted = data.semesters.slice().sort((a, b) => (a.number || 0) - (b.number || 0));
    select.innerHTML =
      `<option value="All">All Semesters</option>` +
      sorted
        .map((s) => `<option value="${escapeHtml(s.id)}">${escapeHtml(getSemesterLabel(s))}</option>`)
        .join('');
    select.value = state.activeSemesterId;
  }

  function renderSidebar() {
    $('badgeSemCount').textContent = data.semesters.length;
    $('badgeCatCount').textContent = (data.courseCategories || []).length;
    $('badgeAllCount').textContent = data.materials.length;
    $('badgeStarCount').textContent = prefs.bookmarks.filter((id) =>
      data.materials.some((m) => m.id === id)
    ).length;

    if (data.site && data.site.ownerName) {
      $('ownerFooterLabel').textContent = `Maintained by ${data.site.ownerName}`;
    }

    document.querySelectorAll('.sidebar-nav .nav-item[data-view]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === state.view);
    });

    const listEl = $('sidebarCourseList');
    const courses = getFilteredCourses();
    if (!courses.length) {
      listEl.innerHTML = `<p class="muted-text small" style="padding: 6px 10px;">No courses in this semester.</p>`;
      return;
    }

    listEl.innerHTML = courses
      .map((c) => {
        const active = state.view === 'course' && state.activeCourseId === c.id ? 'active' : '';
        const subText = c.instructor ? `${c.title} • ${c.instructor}` : c.title;
        return `
          <button class="nav-item ${active}" data-course-nav="${escapeHtml(c.id)}">
            <span class="course-nav-dot" style="background:${escapeHtml(c.color || '#6366f1')}"></span>
            <span class="course-nav-meta">
              <span class="course-nav-code">${escapeHtml(c.code)}</span>
              <span class="course-nav-title">${escapeHtml(subText)}</span>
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
    renderAll(true);
  }

  function renderAll(updateHash = true) {
    if (updateHash) syncHashFromState();
    renderSemesterDropdown();
    renderSidebar();
    renderCurrentView();
  }

  function getFilteredMaterials(baseList) {
    let list = baseList.slice();

    if (state.activeSemesterId !== 'All' && state.view !== 'course') {
      const courseIds = new Set(getFilteredCourses().map((c) => c.id));
      list = list.filter((m) => courseIds.has(m.courseId));
    }

    if (state.categoryFilter !== 'All') {
      list = list.filter(
        (m) => (m.category || '').toLowerCase() === state.categoryFilter.toLowerCase()
      );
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
        list.sort((a, b) => (a.date || '').localeCompare(b.date || ''));
        break;
      case 'title':
        list.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
        break;
      case 'lecture':
        list.sort((a, b) => String(a.lectureNo || '').localeCompare(String(b.lectureNo || '')));
        break;
      case 'newest':
      default:
        list.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
        break;
    }

    return list;
  }

  function renderMaterialRow(mat) {
    const course = getCourse(mat.courseId);
    const courseCode = course ? course.code : 'Course';
    const courseColor = course ? course.color : '#6366f1';
    const starred = isBookmarked(mat.id);
    const studied = isStudied(mat.id);
    const tagsHtml = (mat.tags || [])
      .slice(0, 4)
      .map((t) => `<span class="tag-chip">#${escapeHtml(t)}</span>`)
      .join('');

    const extUrl = mat.url ? normalizeExternalUrl(mat.url) : '';
    const dlButton = mat.filePath
      ? `<a class="mat-action-btn" href="${escapeHtml(encodeFilePath(mat.filePath))}" download="${escapeHtml(mat.fileName || '')}" title="Download file">${icon('download', 16)}</a>`
      : extUrl
      ? `<a class="mat-action-btn" href="${escapeHtml(extUrl)}" target="_blank" rel="noopener noreferrer" title="Open external link">${icon('external', 16)}</a>`
      : '';

    return `
      <div class="material-row ${studied ? 'completed' : ''}">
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
            ${mat.fileName ? `<span>${escapeHtml(mat.fileName)}</span>` : ''}
            ${mat.fileSize ? `<span>&bull; ${escapeHtml(mat.fileSize)}</span>` : ''}
            ${mat.date ? `<span>&bull; ${escapeHtml(mat.date)}</span>` : ''}
            ${tagsHtml}
          </div>
        </div>
        <div class="mat-actions">
          <button class="mat-action-btn ${studied ? 'studied' : ''}" data-toggle-study="${escapeHtml(mat.id)}" title="Mark studied (local)">
            ${icon('checkCircle', 17)}
          </button>
          <button class="mat-action-btn ${starred ? 'starred' : ''}" data-toggle-star="${escapeHtml(mat.id)}" title="Bookmark (local)">
            ${icon('star', 17)}
          </button>
          <button class="mat-action-btn" data-share-mat="${escapeHtml(mat.id)}" title="Copy unique link">
            ${icon('share', 15)}
          </button>
          <button class="mat-action-btn" data-preview-mat="${escapeHtml(mat.id)}" title="Preview">
            ${icon('eye', 17)}
          </button>
          ${dlButton}
        </div>
      </div>
    `;
  }

  function bindMaterialRowEvents(rootEl) {
    rootEl.querySelectorAll('[data-preview-mat]').forEach((el) => {
      el.onclick = () => openPreview(el.getAttribute('data-preview-mat'));
    });
    rootEl.querySelectorAll('[data-share-mat]').forEach((btn) => {
      btn.onclick = () => copyUniqueLink(getMaterialShareUrl(btn.getAttribute('data-share-mat')));
    });
    rootEl.querySelectorAll('[data-toggle-star]').forEach((btn) => {
      btn.onclick = () => toggleBookmark(btn.getAttribute('data-toggle-star'));
    });
    rootEl.querySelectorAll('[data-toggle-study]').forEach((btn) => {
      btn.onclick = () => toggleStudied(btn.getAttribute('data-toggle-study'));
    });
  }

  function renderCurrentView() {
    const root = $('mainView');
    if (state.view === 'dashboard') renderDashboard(root);
    else if (state.view === 'semesters') renderSemestersView(root);
    else if (state.view === 'categories') renderCourseCategoriesView(root);
    else if (state.view === 'all-materials') renderMaterialsPage(root, false);
    else if (state.view === 'starred') renderMaterialsPage(root, true);
    else if (state.view === 'course') renderCourseDetail(root);
  }

  function renderDashboard(root) {
    const courses = getFilteredCourses();
    const courseIds = new Set(courses.map((c) => c.id));
    const visibleMats =
      state.activeSemesterId === 'All' && state.activeCourseCategoryId === 'All'
        ? data.materials
        : data.materials.filter((m) => courseIds.has(m.courseId));

    const recentMats = visibleMats.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 8);
    const courseCats = (data.courseCategories || []).slice().sort((a, b) => (a.sl || 0) - (b.sl || 0));

    root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">${escapeHtml(data.site.title || 'EWU Course Vault')}</h1>
          <p class="page-subtitle">${escapeHtml(data.site.subtitle || '')}</p>
        </div>
        <div class="page-actions">
          <button class="btn btn-secondary" id="dashViewSemestersBtn">${icon('calendar', 16)} Semesters</button>
          <button class="btn btn-secondary" id="dashViewCategoriesBtn">${icon('grid', 16)} Degree Categories</button>
          <button class="btn btn-primary" id="dashViewAllBtn">${icon('layers', 16)} All Materials</button>
        </div>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon indigo">${icon('calendar', 22)}</div>
          <div>
            <div class="stat-value">${data.semesters.length}</div>
            <div class="stat-label">Semesters</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon emerald">${icon('graduation', 22)}</div>
          <div>
            <div class="stat-value">${courses.length}</div>
            <div class="stat-label">Courses</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon amber">${icon('layers', 22)}</div>
          <div>
            <div class="stat-value">${visibleMats.length}</div>
            <div class="stat-label">Uploaded Materials</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon rose">${icon('star', 22)}</div>
          <div>
            <div class="stat-value">${prefs.bookmarks.length}</div>
            <div class="stat-label">My Bookmarks</div>
          </div>
        </div>
      </div>

      <div class="section-header">
        <h2 class="section-title">Courses</h2>
        ${
          state.activeCourseCategoryId !== 'All'
            ? `<button class="btn btn-ghost btn-sm" id="clearCourseCatFilterBtn">Show All Categories</button>`
            : ''
        }
      </div>

      ${
        courseCats.length
          ? `<div class="filter-pills" style="margin-bottom:16px;">
              <button class="filter-pill ${state.activeCourseCategoryId === 'All' ? 'active' : ''}" data-course-cat-filter="All">All Categories</button>
              ${courseCats
                .map(
                  (cat) => `
                    <button class="filter-pill ${state.activeCourseCategoryId === cat.id ? 'active' : ''}" data-course-cat-filter="${escapeHtml(cat.id)}">
                      ${cat.sl}. ${escapeHtml(cat.shortName || cat.name)}
                    </button>
                  `
                )
                .join('')}
            </div>`
          : ''
      }

      ${
        courses.length
          ? `<div class="courses-grid">
              ${courses
                .map((c) => {
                  const sem = getSemester(c.semesterId);
                  const cat = getCourseCategory(c.categoryId);
                  const mats = data.materials.filter((m) => m.courseId === c.id);
                  const done = mats.filter((m) => isStudied(m.id)).length;
                  const pct = mats.length ? Math.round((done / mats.length) * 100) : 0;
                  const instName = c.instructor ? c.instructor : 'TBA';
                  return `
                    <article class="course-card" style="--course-color:${escapeHtml(c.color || '#6366f1')}" data-open-course="${escapeHtml(c.id)}">
                      <div class="course-card-top">
                        <span class="course-code-badge">${escapeHtml(c.code)}</span>
                        <span class="course-semester-tag">${escapeHtml(getSemesterShort(sem))} &bull; ${c.credits || 3} Cr</span>
                      </div>
                      <div>
                        <div class="course-card-head-row">
                          <h3 class="course-card-title">${escapeHtml(c.title)}</h3>
                        </div>
                        <div class="course-card-instructor ${c.instructor ? '' : 'empty'}">
                          ${icon('user', 13)}
                          <span>Instructor: <strong>${escapeHtml(instName)}</strong></span>
                        </div>
                        ${
                          cat
                            ? `<div style="margin-top:7px;"><span class="cat-badge">${cat.sl}. ${escapeHtml(cat.shortName || cat.name)}</span></div>`
                            : ''
                        }
                      </div>
                      <div class="course-progress-wrap">
                        <div class="course-progress-labels">
                          <span>${mats.length} material${mats.length === 1 ? '' : 's'}</span>
                          <span>${done}/${mats.length} studied</span>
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
              <h4>No courses in this selection yet</h4>
              <p>Courses and lecture materials for this semester or category will appear here once added.</p>
            </div>`
      }

      <div class="section-header">
        <h2 class="section-title">Latest Uploads</h2>
        <button class="btn btn-ghost btn-sm" id="dashSeeAllMatsBtn">View All &rarr;</button>
      </div>
      ${
        recentMats.length
          ? `<div id="dashRecentList" class="materials-list">${recentMats.map(renderMaterialRow).join('')}</div>`
          : `<div class="empty-state"><p>No materials uploaded for this selection yet.</p></div>`
      }
    `;

    $('dashViewSemestersBtn').onclick = () => navigateTo('semesters');
    $('dashViewCategoriesBtn').onclick = () => navigateTo('categories');
    $('dashViewAllBtn').onclick = () => navigateTo('all-materials');
    $('dashSeeAllMatsBtn').onclick = () => navigateTo('all-materials');
    if ($('clearCourseCatFilterBtn')) {
      $('clearCourseCatFilterBtn').onclick = () => {
        state.activeCourseCategoryId = 'All';
        renderAll(true);
      };
    }
    root.querySelectorAll('[data-course-cat-filter]').forEach((btn) => {
      btn.onclick = () => {
        state.activeCourseCategoryId = btn.getAttribute('data-course-cat-filter');
        renderAll(true);
      };
    });
    root.querySelectorAll('[data-open-course]').forEach((card) => {
      card.onclick = () => navigateTo('course', card.getAttribute('data-open-course'));
    });
    if ($('dashRecentList')) bindMaterialRowEvents($('dashRecentList'));
  }

  function renderCourseCategoriesView(root) {
    const courseCats = (data.courseCategories || []).slice().sort((a, b) => (a.sl || 0) - (b.sl || 0));
    const totalRequired = courseCats.reduce((sum, cat) => sum + (Number(cat.requiredCredits) || 0), 0) || 140;
    const totalAddedCredits = data.courses.reduce((sum, c) => sum + (Number(c.credits) || 0), 0);
    const totalPct = Math.min(100, Math.round((totalAddedCredits / totalRequired) * 100));

    root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">B.Sc. in CSE Course Categories</h1>
          <p class="page-subtitle">Official 140-credit degree category breakdown and course mapping.</p>
        </div>
      </div>

      <div class="degree-summary-bar">
        <div class="degree-summary-top">
          <strong>Degree Credits Added: ${totalAddedCredits} / ${totalRequired} Credits</strong>
          <span class="muted-text small">${data.courses.length} courses across ${courseCats.length} categories (${totalPct}%)</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${totalPct}%;background:linear-gradient(90deg,var(--accent),var(--emerald))"></div>
        </div>
      </div>

      <div class="categories-grid">
        ${courseCats
          .map((cat) => {
            const catCourses = data.courses.filter((c) => c.categoryId === cat.id);
            const catCredits = catCourses.reduce((sum, c) => sum + (Number(c.credits) || 0), 0);
            const req = Number(cat.requiredCredits) || 0;
            const pct = req ? Math.min(100, Math.round((catCredits / req) * 100)) : 0;

            return `
              <article class="category-card">
                <div class="course-card-top">
                  <span class="course-code-badge">SL ${cat.sl}</span>
                  <span class="course-semester-tag">${catCredits} / ${req} Credits</span>
                </div>
                <h3 class="course-card-title" style="font-size:14.5px;line-height:1.4;">${escapeHtml(cat.name)}</h3>
                <div class="progress-track">
                  <div class="progress-fill" style="width:${pct}%;background:${pct >= 100 ? 'var(--emerald)' : 'var(--accent)'}"></div>
                </div>
                <div class="category-courses-chips">
                  ${
                    catCourses.length
                      ? catCourses
                          .map(
                            (c) => `
                              <button class="category-course-chip" data-cat-open-course="${escapeHtml(c.id)}" title="${escapeHtml(c.title)} (${c.credits} Cr)">
                                ${escapeHtml(c.code)} &bull; ${c.credits} Cr
                              </button>
                            `
                          )
                          .join('')
                      : `<span class="muted-text small">No courses added yet</span>`
                  }
                </div>
                <div style="margin-top:auto;padding-top:4px;">
                  <button class="btn btn-ghost btn-xs" data-filter-this-cat="${escapeHtml(cat.id)}">Filter Dashboard by Category &rarr;</button>
                </div>
              </article>
            `;
          })
          .join('')}
      </div>
    `;

    root.querySelectorAll('[data-cat-open-course]').forEach((btn) => {
      btn.onclick = () => navigateTo('course', btn.getAttribute('data-cat-open-course'));
    });
    root.querySelectorAll('[data-filter-this-cat]').forEach((btn) => {
      btn.onclick = () => {
        state.activeCourseCategoryId = btn.getAttribute('data-filter-this-cat');
        navigateTo('dashboard');
      };
    });
  }

  function renderSemestersView(root) {
    const sorted = data.semesters.slice().sort((a, b) => (a.number || 0) - (b.number || 0));
    root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Semesters</h1>
          <p class="page-subtitle">Select a semester to filter its courses and lecture materials.</p>
        </div>
      </div>

      <div class="semesters-grid">
        ${sorted
          .map((sem) => {
            const semCourses = data.courses.filter((c) => c.semesterId === sem.id);
            const courseIds = new Set(semCourses.map((c) => c.id));
            const matCount = data.materials.filter((m) => courseIds.has(m.courseId)).length;
            const titleText = getSemesterShort(sem);
            return `
              <article class="semester-card" data-pick-sem="${escapeHtml(sem.id)}">
                <div class="course-card-top">
                  <span class="course-code-badge">${escapeHtml(titleText)}</span>
                  ${sem.name ? `<span class="course-semester-tag">${escapeHtml(sem.name)}</span>` : ''}
                </div>
                <h3 class="course-card-title">${escapeHtml(titleText)}</h3>
                <div class="muted-text small" style="margin-top:auto;padding-top:6px;">
                  ${semCourses.length} course${semCourses.length === 1 ? '' : 's'} &bull; ${matCount} material${matCount === 1 ? '' : 's'}
                </div>
              </article>
            `;
          })
          .join('')}
      </div>
    `;

    root.querySelectorAll('[data-pick-sem]').forEach((card) => {
      card.onclick = () => {
        state.activeSemesterId = card.getAttribute('data-pick-sem');
        navigateTo('dashboard');
      };
    });
  }

  function renderMaterialsPage(root, starredOnly) {
    const base = starredOnly ? data.materials.filter((m) => isBookmarked(m.id)) : data.materials;
    const list = getFilteredMaterials(base);

    root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">${starredOnly ? 'My Bookmarked Materials' : 'All Course Materials'}</h1>
          <p class="page-subtitle">${list.length} item${list.length === 1 ? '' : 's'} found.</p>
        </div>
      </div>

      ${renderMaterialsToolbar()}

      ${
        list.length
          ? `<div id="materialsContainer" class="materials-list">${list.map(renderMaterialRow).join('')}</div>`
          : `<div class="empty-state">
              <h4>No materials found</h4>
              <p>${starredOnly ? 'Click the star icon on any lecture to bookmark it locally.' : 'Try clearing your search or category filter.'}</p>
            </div>`
      }
    `;

    bindMaterialsToolbarEvents();
    if ($('materialsContainer')) bindMaterialRowEvents($('materialsContainer'));
  }

  function renderCourseDetail(root) {
    const course = getCourse(state.activeCourseId);
    if (!course) {
      navigateTo('dashboard');
      return;
    }
    const sem = getSemester(course.semesterId);
    const cat = getCourseCategory(course.categoryId);
    const courseMats = data.materials.filter((m) => m.courseId === course.id);
    const filtered = getFilteredMaterials(courseMats);
    const instName = course.instructor ? course.instructor : 'TBA';

    root.innerHTML = `
      <div class="course-hero" style="--course-color:${escapeHtml(course.color || '#6366f1')}">
        <div class="course-hero-top">
          <div>
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;">
              <span class="course-code-badge">${escapeHtml(course.code)}</span>
              <span class="instructor-pill">${icon('user', 14)} Instructor: <strong>${escapeHtml(instName)}</strong></span>
              ${cat ? `<span class="cat-badge">${cat.sl}. ${escapeHtml(cat.shortName || cat.name)}</span>` : ''}
            </div>
            <h1 class="page-title" style="margin-top:10px;">${escapeHtml(course.title)}</h1>
            <div class="course-hero-meta">
              ${sem ? `<span>${escapeHtml(getSemesterLabel(sem))}</span>` : ''}
              <span>&bull; ${course.credits || 3} Credits</span>
              <span>&bull; ${courseMats.length} Materials</span>
            </div>
            ${course.description ? `<p class="page-subtitle" style="margin-top:10px;">${escapeHtml(course.description)}</p>` : ''}
          </div>
          <div class="page-actions">
            <button class="btn btn-secondary btn-sm" id="copyCourseLinkBtn" title="Copy unique link to this course">
              ${icon('share', 15)} Copy Course Link
            </button>
          </div>
        </div>
      </div>

      ${renderMaterialsToolbar()}

      ${
        filtered.length
          ? `<div id="courseMaterialsList" class="materials-list">${filtered.map(renderMaterialRow).join('')}</div>`
          : `<div class="empty-state">
              <h4>No materials match your filter</h4>
              <p>Try switching back to "All" category.</p>
            </div>`
      }
    `;

    $('copyCourseLinkBtn').onclick = () => copyUniqueLink(getCourseShareUrl(course.id));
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
            <option value="lecture" ${state.sortBy === 'lecture' ? 'selected' : ''}>Lecture #</option>
            <option value="title" ${state.sortBy === 'title' ? 'selected' : ''}>Title A-Z</option>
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

  async function openPreview(matId, updateHash = true) {
    const mat = data.materials.find((m) => m.id === matId);
    if (!mat) return;
    const course = getCourse(mat.courseId);
    $('previewCourseBadge').textContent = course ? course.code : 'Course';
    $('previewTitle').textContent = mat.title;
    if (updateHash) {
      history.replaceState(null, '', `#material/${encodeURIComponent(mat.id)}`);
    }
    openModal('previewModal');
    await VaultPreview.renderPreview(mat, course, $('previewBody'), $('previewActions'), {
      toast,
      getMaterialShareUrl,
      copyUniqueLink,
    });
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

    const matchedCourses = data.courses.filter((c) => {
      const sem = getSemester(c.semesterId);
      return `${c.code} ${c.title} ${c.instructor || ''} ${sem ? sem.name : ''}`
        .toLowerCase()
        .includes(q);
    });
    const matchedMats = data.materials.filter((m) =>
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
      html += matchedCourses.slice(0, 6).map((c) => {
        const sem = getSemester(c.semesterId);
        const inst = c.instructor ? ` • ${c.instructor}` : '';
        return `
          <button class="command-item" data-jump-course="${escapeHtml(c.id)}">
            <span class="course-nav-dot" style="background:${escapeHtml(c.color || '#6366f1')}"></span>
            <span><strong>${escapeHtml(c.code)}</strong> — ${escapeHtml(c.title)}${escapeHtml(inst)}</span>
            <span class="muted-text small" style="margin-left:auto;">${escapeHtml(getSemesterShort(sem))}</span>
          </button>
        `;
      }).join('');
    }
    if (matchedMats.length) {
      html += `<div class="nav-section-label">Materials &amp; Lectures</div>`;
      html += matchedMats.slice(0, 12).map((m) => {
        const course = getCourse(m.courseId);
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

  function openMobileSidebar() {
    $('sidebar').classList.add('open');
    $('sidebarOverlay').classList.add('open');
  }
  function closeMobileSidebar() {
    $('sidebar').classList.remove('open');
    $('sidebarOverlay').classList.remove('open');
  }

  function bindGlobalEvents() {
    document.querySelectorAll('.sidebar-nav .nav-item[data-view]').forEach((btn) => {
      btn.onclick = () => {
        navigateTo(btn.dataset.view);
        closeMobileSidebar();
      };
    });

    $('openSidebarBtn').onclick = openMobileSidebar;
    $('closeSidebarBtn').onclick = closeMobileSidebar;
    $('sidebarOverlay').onclick = closeMobileSidebar;

    $('semesterFilterSelect').onchange = (e) => {
      state.activeSemesterId = e.target.value;
      if (state.view === 'course') state.view = 'dashboard';
      renderAll(true);
    };

    $('themeToggleBtn').onclick = () => {
      prefs.theme = prefs.theme === 'dark' ? 'light' : 'dark';
      saveVisitorPrefs(prefs);
      applyTheme(prefs.theme);
    };

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.onclick = () => closeModal(btn.getAttribute('data-close-modal'));
    });
    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.onclick = (e) => {
        if (e.target === backdrop) closeModal(backdrop.id);
      };
    });

    $('commandSearchBtn').onclick = openSearchPalette;
    $('globalSearchInput').oninput = (e) => renderSearchResults(e.target.value);

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSearchPalette();
      } else if (e.key === 'Escape') {
        closeAllModals();
      }
    });

    window.addEventListener('hashchange', () => {
      applyRouteFromHash();
      renderAll(false);
    });
  }

  function init() {
    hydrateStaticIcons();
    applyTheme(prefs.theme);
    bindGlobalEvents();
    applyRouteFromHash();
    renderAll(false);
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
