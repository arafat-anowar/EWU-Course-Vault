/**
 * EWU Course Vault - Storage Layer (IndexedDB + LocalStorage Settings)
 * Stores courses, material metadata, actual binary file blobs, and study tasks.
 */
(function (global) {
  'use strict';

  const DB_NAME = 'ewu_course_vault_db';
  const DB_VERSION = 1;
  const STORES = {
    COURSES: 'courses',
    MATERIALS: 'materials',
    FILES: 'files',
    TASKS: 'tasks',
  };

  let dbInstance = null;

  function openDB() {
    if (dbInstance) return Promise.resolve(dbInstance);
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(STORES.COURSES)) {
          const courseStore = db.createObjectStore(STORES.COURSES, { keyPath: 'id' });
          courseStore.createIndex('semester', 'semester', { unique: false });
          courseStore.createIndex('code', 'code', { unique: false });
        }
        if (!db.objectStoreNames.contains(STORES.MATERIALS)) {
          const matStore = db.createObjectStore(STORES.MATERIALS, { keyPath: 'id' });
          matStore.createIndex('courseId', 'courseId', { unique: false });
          matStore.createIndex('category', 'category', { unique: false });
          matStore.createIndex('createdAt', 'createdAt', { unique: false });
        }
        if (!db.objectStoreNames.contains(STORES.FILES)) {
          db.createObjectStore(STORES.FILES, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORES.TASKS)) {
          const taskStore = db.createObjectStore(STORES.TASKS, { keyPath: 'id' });
          taskStore.createIndex('courseId', 'courseId', { unique: false });
          taskStore.createIndex('dueDate', 'dueDate', { unique: false });
        }
      };

      request.onsuccess = (event) => {
        dbInstance = event.target.result;
        dbInstance.onversionchange = () => {
          dbInstance.close();
          dbInstance = null;
        };
        resolve(dbInstance);
      };

      request.onerror = (event) => {
        reject(event.target.error || new Error('Failed to open IndexedDB'));
      };
    });
  }

  function withStore(storeName, mode, callback) {
    return openDB().then(
      (db) =>
        new Promise((resolve, reject) => {
          const tx = db.transaction(storeName, mode);
          const store = tx.objectStore(storeName);
          let result;
          try {
            result = callback(store, tx);
          } catch (err) {
            reject(err);
            return;
          }
          tx.oncomplete = () => {
            if (typeof IDBRequest !== 'undefined' && result instanceof IDBRequest) {
              resolve(result.result);
            } else {
              resolve(result);
            }
          };
          tx.onerror = () => reject(tx.error || new Error('IndexedDB transaction failed'));
          tx.onabort = () => reject(tx.error || new Error('IndexedDB transaction aborted'));
        })
    );
  }

  function getAll(storeName) {
    return withStore(storeName, 'readonly', (store) => store.getAll());
  }

  function getById(storeName, id) {
    return withStore(storeName, 'readonly', (store) => store.get(id));
  }

  function putItem(storeName, item) {
    return withStore(storeName, 'readwrite', (store) => store.put(item)).then(() => item);
  }

  function deleteItem(storeName, id) {
    return withStore(storeName, 'readwrite', (store) => store.delete(id));
  }

  function clearStore(storeName) {
    return withStore(storeName, 'readwrite', (store) => store.clear());
  }

  // Generate unique IDs
  function uid(prefix = 'id') {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return `${prefix}_${crypto.randomUUID().slice(0, 12)}`;
    }
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }

  // Blob <-> Base64 helpers for full vault backup/restore
  function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  function dataUrlToBlob(dataUrl, fallbackType = 'application/octet-stream') {
    const parts = dataUrl.split(',');
    const meta = parts[0] || '';
    const base64 = parts[1] || '';
    const mimeMatch = meta.match(/data:([^;]+);base64/);
    const mime = mimeMatch ? mimeMatch[1] : fallbackType;
    const binary = atob(base64);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new Blob([bytes], { type: mime });
  }

  // Public API
  const VaultStorage = {
    STORES,
    uid,
    openDB,

    // Courses
    getCourses: () => getAll(STORES.COURSES),
    saveCourse: (course) => putItem(STORES.COURSES, course),
    async deleteCourse(courseId) {
      const materials = await this.getMaterials();
      const toDelete = materials.filter((m) => m.courseId === courseId);
      for (const mat of toDelete) {
        await this.deleteMaterial(mat.id);
      }
      const tasks = await this.getTasks();
      for (const t of tasks.filter((x) => x.courseId === courseId)) {
        await deleteItem(STORES.TASKS, t.id);
      }
      await deleteItem(STORES.COURSES, courseId);
    },

    // Materials & Files
    getMaterials: () => getAll(STORES.MATERIALS),
    getMaterial: (id) => getById(STORES.MATERIALS, id),
    saveMaterial: (material) => putItem(STORES.MATERIALS, material),

    async saveFileBlob(id, blob, fileName, mimeType) {
      return putItem(STORES.FILES, {
        id,
        blob,
        fileName: fileName || 'file',
        mimeType: mimeType || blob.type || 'application/octet-stream',
        size: blob.size || 0,
        savedAt: Date.now(),
      });
    },

    getFileRecord: (id) => getById(STORES.FILES, id),

    async deleteMaterial(materialId) {
      const mat = await getById(STORES.MATERIALS, materialId);
      if (mat && mat.fileId) {
        await deleteItem(STORES.FILES, mat.fileId);
      }
      await deleteItem(STORES.MATERIALS, materialId);
    },

    // Tasks / Deadlines
    getTasks: () => getAll(STORES.TASKS),
    saveTask: (task) => putItem(STORES.TASKS, task),
    deleteTask: (id) => deleteItem(STORES.TASKS, id),

    // Storage Quota
    async getStorageEstimate() {
      const files = await getAll(STORES.FILES);
      const localUsedBytes = files.reduce((acc, f) => acc + (f.size || 0), 0);
      if (navigator.storage && navigator.storage.estimate) {
        try {
          const est = await navigator.storage.estimate();
          return {
            filesBytes: localUsedBytes,
            usage: est.usage || localUsedBytes,
            quota: est.quota || 0,
          };
        } catch (_) {
          // ignore
        }
      }
      return { filesBytes: localUsedBytes, usage: localUsedBytes, quota: 0 };
    },

    // Full Vault Export (JSON with embedded base64 files)
    async exportVault(includeFiles = true) {
      const [courses, materials, tasks, files] = await Promise.all([
        getAll(STORES.COURSES),
        getAll(STORES.MATERIALS),
        getAll(STORES.TASKS),
        includeFiles ? getAll(STORES.FILES) : Promise.resolve([]),
      ]);

      const encodedFiles = [];
      if (includeFiles) {
        for (const f of files) {
          if (f && f.blob instanceof Blob) {
            const dataUrl = await blobToBase64(f.blob);
            encodedFiles.push({
              id: f.id,
              fileName: f.fileName,
              mimeType: f.mimeType,
              size: f.size,
              savedAt: f.savedAt,
              dataUrl,
            });
          }
        }
      }

      return {
        app: 'EWU Course Vault',
        version: 1,
        exportedAt: new Date().toISOString(),
        includesFiles: includeFiles,
        settings: this.getSettings(),
        courses,
        materials,
        tasks,
        files: encodedFiles,
      };
    },

    // Full Vault Import
    async importVault(payload, mode = 'merge') {
      if (!payload || !Array.isArray(payload.courses) || !Array.isArray(payload.materials)) {
        throw new Error('Invalid EWU Course Vault backup file.');
      }

      if (mode === 'replace') {
        await this.clearAllData();
      }

      for (const c of payload.courses) {
        await putItem(STORES.COURSES, c);
      }
      if (Array.isArray(payload.files)) {
        for (const f of payload.files) {
          if (f && f.id && f.dataUrl) {
            const blob = dataUrlToBlob(f.dataUrl, f.mimeType);
            await putItem(STORES.FILES, {
              id: f.id,
              blob,
              fileName: f.fileName || 'file',
              mimeType: f.mimeType || blob.type,
              size: blob.size,
              savedAt: f.savedAt || Date.now(),
            });
          }
        }
      }
      for (const m of payload.materials) {
        await putItem(STORES.MATERIALS, m);
      }
      if (Array.isArray(payload.tasks)) {
        for (const t of payload.tasks) {
          await putItem(STORES.TASKS, t);
        }
      }
      if (payload.settings && mode === 'replace') {
        this.saveSettings(payload.settings);
      }
    },

    async clearAllData() {
      await Promise.all([
        clearStore(STORES.COURSES),
        clearStore(STORES.MATERIALS),
        clearStore(STORES.FILES),
        clearStore(STORES.TASKS),
      ]);
    },

    // Preferences in localStorage
    getSettings() {
      try {
        const raw = localStorage.getItem('ewu_vault_settings');
        const parsed = raw ? JSON.parse(raw) : {};
        return Object.assign(
          {
            theme: 'dark',
            studentName: 'EWU Student',
            studentId: '',
            department: 'CSE',
            activeSemester: 'All',
            seeded: false,
            demoDismissed: false,
          },
          parsed
        );
      } catch (_) {
        return {
          theme: 'dark',
          studentName: 'EWU Student',
          studentId: '',
          department: 'CSE',
          activeSemester: 'All',
          seeded: false,
          demoDismissed: false,
        };
      }
    },

    saveSettings(patch) {
      const current = this.getSettings();
      const next = Object.assign({}, current, patch);
      localStorage.setItem('ewu_vault_settings', JSON.stringify(next));
      return next;
    },
  };

  global.VaultStorage = VaultStorage;
})(window);
