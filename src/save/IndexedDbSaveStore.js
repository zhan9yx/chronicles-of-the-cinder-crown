/**
 * @file src/save/IndexedDbSaveStore.js
 * WP-02-05 Transactional Browser IndexedDB Save Backend with Readback Verification,
 * Previous-Version `.bak` Backup Ring, and ACID In-Memory IDBFactory for Node Tests.
 *
 * Guarantees:
 * - Atomic `readwrite` IndexedDB transactions update primary slot, `.bak` backup
 *   ring, and slot index together; any mid-flight abort/quota error leaves prior
 *   valid data 100% untouched.
 * - Mandatory post-commit `readonly` readback verification after every write.
 * - NEVER reports false `ok: true` when IndexedDB is unavailable, blocked, fails
 *   readback verification, aborts mid-transaction, or exceeds storage quota.
 * - Zero external dependencies; works identically in browsers/WKWebView and in
 *   Node.js via the exported standard-compliant `createMemoryIndexedDbFactory()`.
 */

import { classifyStorageError } from './LegacySaveAdapter.js';

export const DEFAULT_IDB_DATABASE_NAME = 'cinder_crown_saves_v20';
export const DEFAULT_IDB_DATABASE_VERSION = 1;
export const DEFAULT_IDB_STORE_NAMES = Object.freeze({
  slots: 'slots',
  backups: 'backups',
  index: 'index',
});

function isValidJsonObjectString(raw) {
  if (typeof raw !== 'string' || raw.trim().length === 0) return false;
  try {
    const parsed = JSON.parse(raw);
    return parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed);
  } catch (_err) {
    return false;
  }
}

function makeBackupKey(primaryKey, ringIndex = 0) {
  return ringIndex === 0 ? `${primaryKey}.bak` : `${primaryKey}.bak.${ringIndex}`;
}

function makeFailure(code, message, recoverable = false, extra = {}) {
  return {
    ok: false,
    code,
    errorCode: code,
    message,
    errorMessage: message,
    error: message,
    recoverable: Boolean(recoverable),
    storageBackend: 'none',
    ...extra,
  };
}

function promisifyRequest(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('IndexedDB request failed'));
  });
}

/* ============================================================================
 * STANDARD-COMPLIANT ACID IN-MEMORY IDBFACTORY (FOR NODE & FAULT-INJECTION TESTS)
 * ========================================================================== */

function cloneIdbValue(val) {
  if (val === undefined || val === null) return val;
  if (typeof structuredClone === 'function') return structuredClone(val);
  return JSON.parse(JSON.stringify(val));
}

function estimateByteSize(value) {
  try {
    return JSON.stringify(value).length;
  } catch (_err) {
    return 0;
  }
}

/**
 * Creates a spec-aligned, ACID-transactional in-memory IndexedDB factory (`IDBFactory`)
 * with deterministic fault-injection hooks (quota limit, mid-write abort, open failure,
 * readback mismatch, direct primary corruption) for Node.js testing.
 */
export function createMemoryIndexedDbFactory(options = {}) {
  const databases = new Map();
  let maxBytes = Number.isFinite(options.maxBytes) ? options.maxBytes : Infinity;
  let nextOpenError = options.failOpenError || null;
  let nextWriteError = options.failWriteError || null;
  let corruptReadbackArmed = Boolean(options.corruptNextReadbackOnce);
  let corruptReadbackActive = false;
  let abortNextReadwriteMidFlight = false;

  function computeDbBytes(storeMaps) {
    let total = 0;
    for (const storeMap of storeMaps.values()) {
      for (const entry of storeMap.values()) {
        total += estimateByteSize(entry);
      }
    }
    return total;
  }

  function makeQuotaError() {
    const err = new Error('Simulated IndexedDB storage quota exceeded');
    err.name = 'QuotaExceededError';
    err.code = 22;
    return err;
  }

  function createDatabaseHandle(dbRecord) {
    let closed = false;

    const dbHandle = {
      name: dbRecord.name,
      get version() {
        return dbRecord.version;
      },
      get objectStoreNames() {
        const names = Array.from(dbRecord.stores.keys());
        return {
          length: names.length,
          contains(name) {
            return dbRecord.stores.has(name);
          },
          [Symbol.iterator]() {
            return names[Symbol.iterator]();
          },
        };
      },
      createObjectStore(name, opts = {}) {
        if (!dbRecord.stores.has(name)) {
          dbRecord.stores.set(name, new Map());
          dbRecord.keyPaths.set(name, opts.keyPath || null);
        }
        return { name, keyPath: opts.keyPath || null };
      },
      close() {
        closed = true;
      },
      transaction(storeNamesInput, mode = 'readonly') {
        if (closed) {
          throw new Error('InvalidStateError: IndexedDB database connection is closed');
        }
        const names = Array.isArray(storeNamesInput) ? storeNamesInput : [storeNamesInput];
        for (const sName of names) {
          if (!dbRecord.stores.has(sName)) {
            throw new Error(`NotFoundError: Object store "${sName}" does not exist`);
          }
        }

        // ACID transaction staging: clone participating stores on readwrite;
        // only commit back to dbRecord.stores if transaction completes without abort/error.
        const stagedStores = new Map();
        for (const sName of names) {
          if (mode === 'readwrite') {
            const copy = new Map();
            for (const [k, v] of dbRecord.stores.get(sName).entries()) {
              copy.set(k, cloneIdbValue(v));
            }
            stagedStores.set(sName, copy);
          } else {
            stagedStores.set(sName, dbRecord.stores.get(sName));
          }
        }

        let finished = false;
        let aborted = false;
        let pendingOps = 0;
        let commitScheduled = false;
        let txError = null;

        const tx = {
          mode,
          error: null,
          oncomplete: null,
          onerror: null,
          onabort: null,
          abort() {
            if (finished) return;
            aborted = true;
            finished = true;
            tx.error = txError || Object.assign(new Error('Transaction aborted'), { name: 'AbortError' });
            queueMicrotask(() => {
              if (typeof tx.onabort === 'function') tx.onabort({ target: tx });
            });
          },
          objectStore(storeName) {
            if (!stagedStores.has(storeName)) {
              throw new Error(`NotFoundError: Store "${storeName}" is not in transaction scope`);
            }
            const storeMap = stagedStores.get(storeName);
            const keyPath = dbRecord.keyPaths.get(storeName);

            const scheduleCommitCheck = () => {
              if (commitScheduled || finished) return;
              commitScheduled = true;
              queueMicrotask(() => {
                commitScheduled = false;
                if (finished || pendingOps > 0) return;
                if (aborted) return;

                if (mode === 'readwrite') {
                  // Simulated mid-flight crash right before commit -> discard staged writes!
                  if (abortNextReadwriteMidFlight) {
                    abortNextReadwriteMidFlight = false;
                    txError = Object.assign(new Error('Simulated mid-write IndexedDB crash before commit'), {
                      name: 'AbortError',
                    });
                    tx.abort();
                    return;
                  }

                  // Enforce simulated quota across committed + staged stores
                  if (Number.isFinite(maxBytes)) {
                    const effectiveMaps = new Map(dbRecord.stores);
                    for (const [sKey, sVal] of stagedStores.entries()) {
                      effectiveMaps.set(sKey, sVal);
                    }
                    const projectedBytes = computeDbBytes(effectiveMaps);
                    if (projectedBytes > maxBytes) {
                      txError = makeQuotaError();
                      tx.error = txError;
                      finished = true;
                      aborted = true;
                      if (typeof tx.onerror === 'function') tx.onerror({ target: tx });
                      if (typeof tx.onabort === 'function') tx.onabort({ target: tx });
                      return;
                    }
                  }

                  // Atomic commit of all staged stores
                  for (const [sKey, sVal] of stagedStores.entries()) {
                    dbRecord.stores.set(sKey, sVal);
                  }
                  if (corruptReadbackArmed && stagedStores.has(DEFAULT_IDB_STORE_NAMES.slots)) {
                    corruptReadbackArmed = false;
                    corruptReadbackActive = true;
                  }
                }

                finished = true;
                if (typeof tx.oncomplete === 'function') tx.oncomplete({ target: tx });
              });
            };

            const runOp = (executor) => {
              const req = {
                result: undefined,
                error: null,
                onsuccess: null,
                onerror: null,
              };
              pendingOps += 1;
              queueMicrotask(() => {
                pendingOps -= 1;
                if (aborted || finished) return;
                try {
                  req.result = executor();
                  if (typeof req.onsuccess === 'function') {
                    req.onsuccess({ target: req });
                  }
                  scheduleCommitCheck();
                } catch (err) {
                  req.error = err;
                  txError = err;
                  tx.error = err;
                  if (typeof req.onerror === 'function') {
                    req.onerror({ target: req });
                  }
                  if (typeof tx.onerror === 'function') {
                    tx.onerror({ target: tx });
                  }
                  tx.abort();
                }
              });
              return req;
            };

            return {
              get(key) {
                return runOp(() => {
                  const found = storeMap.has(key) ? cloneIdbValue(storeMap.get(key)) : undefined;
                  if (
                    mode === 'readonly' &&
                    storeName === DEFAULT_IDB_STORE_NAMES.slots &&
                    corruptReadbackActive &&
                    found &&
                    typeof found.payloadJson === 'string'
                  ) {
                    corruptReadbackActive = false;
                    found.payloadJson = found.payloadJson.slice(
                      0,
                      Math.max(0, found.payloadJson.length - 12)
                    );
                  }
                  return found;
                });
              },
              put(value, explicitKey) {
                if (mode !== 'readwrite') {
                  throw new Error('ReadOnlyError: Cannot put in readonly transaction');
                }
                return runOp(() => {
                  if (nextWriteError && storeName === DEFAULT_IDB_STORE_NAMES.slots) {
                    const err = nextWriteError;
                    nextWriteError = null;
                    throw err;
                  }
                  const k = explicitKey !== undefined ? explicitKey : keyPath ? value[keyPath] : undefined;
                  if (k === undefined || k === null) {
                    throw new Error('DataError: Missing key for put()');
                  }
                  storeMap.set(k, cloneIdbValue(value));
                  return k;
                });
              },
              delete(key) {
                if (mode !== 'readwrite') {
                  throw new Error('ReadOnlyError: Cannot delete in readonly transaction');
                }
                return runOp(() => {
                  storeMap.delete(key);
                  return undefined;
                });
              },
              getAllKeys() {
                return runOp(() => Array.from(storeMap.keys()));
              },
              getAll() {
                return runOp(() => Array.from(storeMap.values()).map(cloneIdbValue));
              },
              clear() {
                if (mode !== 'readwrite') {
                  throw new Error('ReadOnlyError: Cannot clear in readonly transaction');
                }
                return runOp(() => {
                  storeMap.clear();
                  return undefined;
                });
              },
            };
          },
        };

        return tx;
      },
    };

    return dbHandle;
  }

  return {
    open(name, version = 1) {
      const req = {
        result: null,
        error: null,
        onupgradeneeded: null,
        onsuccess: null,
        onerror: null,
        onblocked: null,
      };
      queueMicrotask(() => {
        if (nextOpenError) {
          const err = nextOpenError;
          nextOpenError = null;
          req.error = err;
          if (typeof req.onerror === 'function') req.onerror({ target: req });
          return;
        }
        let dbRecord = databases.get(name);
        const needsUpgrade = !dbRecord || dbRecord.version < version;
        if (!dbRecord) {
          dbRecord = {
            name,
            version,
            stores: new Map(),
            keyPaths: new Map(),
          };
          databases.set(name, dbRecord);
        } else if (version > dbRecord.version) {
          dbRecord.version = version;
        }

        const handle = createDatabaseHandle(dbRecord);
        req.result = handle;
        if (needsUpgrade && typeof req.onupgradeneeded === 'function') {
          try {
            req.onupgradeneeded({ target: req });
          } catch (err) {
            req.error = err;
            if (typeof req.onerror === 'function') req.onerror({ target: req });
            return;
          }
        }
        if (typeof req.onsuccess === 'function') {
          req.onsuccess({ target: req });
        }
      });
      return req;
    },
    deleteDatabase(name) {
      const req = { result: undefined, error: null, onsuccess: null, onerror: null };
      queueMicrotask(() => {
        databases.delete(name);
        if (typeof req.onsuccess === 'function') req.onsuccess({ target: req });
      });
      return req;
    },
    // Fault-injection and inspection controls for tests
    _setMaxBytes(limit) {
      maxBytes = Number.isFinite(limit) ? limit : Infinity;
    },
    _failNextOpen(err) {
      nextOpenError = err || null;
    },
    _failNextWrite(err) {
      nextWriteError = err || null;
    },
    _abortNextReadwriteMidFlight(flag = true) {
      abortNextReadwriteMidFlight = Boolean(flag);
    },
    _corruptNextReadbackOnce(flag = true) {
      corruptReadbackArmed = Boolean(flag);
      if (!flag) corruptReadbackActive = false;
    },
    _corruptPrimaryRaw(dbName, key, badPayloadJson) {
      const rec = databases.get(dbName);
      if (!rec) return false;
      const slotsStore = rec.stores.get(DEFAULT_IDB_STORE_NAMES.slots);
      if (!slotsStore) return false;
      const existing = slotsStore.get(key) || { key, meta: {}, updatedAtMs: Date.now() };
      slotsStore.set(key, {
        ...existing,
        key,
        payloadJson: String(badPayloadJson),
      });
      return true;
    },
    _getCommittedSnapshot(dbName = DEFAULT_IDB_DATABASE_NAME) {
      const rec = databases.get(dbName);
      if (!rec) return { slots: {}, backups: {}, index: {} };
      return {
        slots: Object.fromEntries(rec.stores.get(DEFAULT_IDB_STORE_NAMES.slots)?.entries() || []),
        backups: Object.fromEntries(rec.stores.get(DEFAULT_IDB_STORE_NAMES.backups)?.entries() || []),
        index: Object.fromEntries(rec.stores.get(DEFAULT_IDB_STORE_NAMES.index)?.entries() || []),
      };
    },
  };
}

/* ============================================================================
 * INDEXEDDB SAVE STORE
 * ========================================================================== */

export class IndexedDbSaveStore {
  constructor(options = {}) {
    this.dbName = options.dbName || DEFAULT_IDB_DATABASE_NAME;
    this.dbVersion = Number.isInteger(options.dbVersion)
      ? options.dbVersion
      : DEFAULT_IDB_DATABASE_VERSION;
    this.backupRingSize = Math.max(1, Math.floor(Number(options.backupRingSize ?? 2)));
    this.storeNames = {
      ...DEFAULT_IDB_STORE_NAMES,
      ...(options.storeNames || {}),
    };
    this._injectedFactory = options.idbFactory !== undefined ? options.idbFactory : undefined;
    this._db = null;
    this._openingPromise = null;
  }

  _resolveFactory() {
    if (this._injectedFactory !== undefined) {
      return this._injectedFactory;
    }
    try {
      if (typeof globalThis !== 'undefined' && globalThis.indexedDB) {
        return globalThis.indexedDB;
      }
    } catch (_err) {
      return null;
    }
    return null;
  }

  isAvailable() {
    const factory = this._resolveFactory();
    return Boolean(factory && typeof factory.open === 'function');
  }

  async open() {
    if (this._db) return { ok: true, db: this._db };
    const factory = this._resolveFactory();
    if (!factory || typeof factory.open !== 'function') {
      return makeFailure(
        'STORAGE_UNAVAILABLE',
        'IndexedDB is unavailable or disabled in this runtime',
        false
      );
    }

    if (this._openingPromise) {
      return this._openingPromise;
    }

    this._openingPromise = new Promise((resolve) => {
      let openReq;
      try {
        openReq = factory.open(this.dbName, this.dbVersion);
      } catch (err) {
        this._openingPromise = null;
        resolve(classifyStorageError(err, 'STORAGE_UNAVAILABLE'));
        return;
      }

      openReq.onupgradeneeded = (event) => {
        const db = event?.target?.result || openReq.result;
        if (!db.objectStoreNames.contains(this.storeNames.slots)) {
          db.createObjectStore(this.storeNames.slots, { keyPath: 'key' });
        }
        if (!db.objectStoreNames.contains(this.storeNames.backups)) {
          db.createObjectStore(this.storeNames.backups, { keyPath: 'key' });
        }
        if (!db.objectStoreNames.contains(this.storeNames.index)) {
          db.createObjectStore(this.storeNames.index, { keyPath: 'key' });
        }
      };

      openReq.onsuccess = () => {
        this._db = openReq.result;
        this._openingPromise = null;
        resolve({ ok: true, db: this._db });
      };

      openReq.onerror = () => {
        this._openingPromise = null;
        const classified = classifyStorageError(
          openReq.error || new Error('Failed to open IndexedDB database'),
          'STORAGE_UNAVAILABLE'
        );
        resolve({ ...classified, storageBackend: 'none' });
      };

      openReq.onblocked = () => {
        this._openingPromise = null;
        resolve(
          makeFailure(
            'STORAGE_UNAVAILABLE',
            'IndexedDB open request is blocked by another connection',
            true
          )
        );
      };
    });

    return this._openingPromise;
  }

  close() {
    if (this._db && typeof this._db.close === 'function') {
      try {
        this._db.close();
      } catch (_err) {
        // Ignore close errors
      }
    }
    this._db = null;
    this._openingPromise = null;
  }

  /**
   * Atomically writes `payloadJson` under `key`, rotating any existing valid
   * primary save into the `.bak` backup ring within the same readwrite transaction,
   * then executes a fresh post-commit readonly readback verification.
   */
  async writeRecord(key, payloadJson, meta = {}) {
    if (typeof key !== 'string' || key.trim().length === 0) {
      return makeFailure('VALIDATION_FAILED', 'IndexedDB record key must be a non-empty string');
    }
    if (typeof payloadJson !== 'string' || payloadJson.length === 0) {
      return makeFailure('VALIDATION_FAILED', 'IndexedDB payloadJson must be a non-empty string');
    }

    const opened = await this.open();
    if (!opened.ok) {
      return { ...opened, storageBackend: 'none' };
    }
    const db = opened.db;
    const nowMs = Date.now();

    let previousValidRecord = null;
    let backupRotated = false;

    const commitRes = await new Promise((resolve) => {
      let tx;
      try {
        tx = db.transaction(
          [this.storeNames.slots, this.storeNames.backups, this.storeNames.index],
          'readwrite'
        );
      } catch (err) {
        resolve({ ...classifyStorageError(err, 'ATOMIC_WRITE_FAILED'), storageBackend: 'none' });
        return;
      }

      let settled = false;
      const finish = (result) => {
        if (settled) return;
        settled = true;
        resolve(result);
      };

      tx.oncomplete = () => {
        finish({ ok: true });
      };
      tx.onerror = () => {
        const classified = classifyStorageError(
          tx.error || new Error('IndexedDB write transaction error'),
          'ATOMIC_WRITE_FAILED'
        );
        finish({ ...classified, storageBackend: 'none' });
      };
      tx.onabort = () => {
        const classified = classifyStorageError(
          tx.error || new Error('IndexedDB write transaction aborted mid-flight'),
          'ATOMIC_WRITE_FAILED'
        );
        finish({ ...classified, storageBackend: 'none' });
      };

      const slotsStore = tx.objectStore(this.storeNames.slots);
      const backupsStore = tx.objectStore(this.storeNames.backups);
      const indexStore = tx.objectStore(this.storeNames.index);

      const readReq = slotsStore.get(key);
      readReq.onsuccess = () => {
        const existing = readReq.result;
        const doPrimaryAndIndexPut = () => {
          slotsStore.put({
            key,
            payloadJson,
            meta: meta && typeof meta === 'object' ? { ...meta } : {},
            updatedAtMs: nowMs,
          });
          if (meta && meta.summary && typeof meta.summary === 'object') {
            indexStore.put({
              key,
              summary: { ...meta.summary },
              updatedAtMs: nowMs,
            });
          }
        };

        if (existing && isValidJsonObjectString(existing.payloadJson)) {
          previousValidRecord = existing;
          backupRotated = true;
          const primaryBakKey = makeBackupKey(key, 0);

          if (this.backupRingSize > 1) {
            const oldBakReq = backupsStore.get(primaryBakKey);
            oldBakReq.onsuccess = () => {
              const oldBak = oldBakReq.result;
              if (oldBak && isValidJsonObjectString(oldBak.payloadJson)) {
                backupsStore.put({
                  ...oldBak,
                  key: makeBackupKey(key, 1),
                  primaryKey: key,
                });
              }
              backupsStore.put({
                key: primaryBakKey,
                primaryKey: key,
                payloadJson: existing.payloadJson,
                meta: existing.meta ? { ...existing.meta } : {},
                backedUpAtMs: nowMs,
              });
              doPrimaryAndIndexPut();
            };
          } else {
            backupsStore.put({
              key: primaryBakKey,
              primaryKey: key,
              payloadJson: existing.payloadJson,
              meta: existing.meta ? { ...existing.meta } : {},
              backedUpAtMs: nowMs,
            });
            doPrimaryAndIndexPut();
          }
        } else {
          doPrimaryAndIndexPut();
        }
      };
    });

    if (!commitRes.ok) {
      return commitRes;
    }

    // Post-commit durable readback verification in a fresh readonly transaction
    const readback = await this.readRecord(key);
    if (!readback.ok || readback.value !== payloadJson) {
      // Best-effort rollback to previous valid record if readback failed
      if (previousValidRecord) {
        try {
          await new Promise((resolve) => {
            const rbTx = db.transaction([this.storeNames.slots], 'readwrite');
            rbTx.oncomplete = () => resolve(true);
            rbTx.onerror = () => resolve(false);
            rbTx.onabort = () => resolve(false);
            rbTx.objectStore(this.storeNames.slots).put(previousValidRecord);
          });
        } catch (_rbErr) {
          // Ignore rollback failure; still report READBACK_VERIFICATION_FAILED loudly
        }
      }
      return makeFailure(
        'READBACK_VERIFICATION_FAILED',
        `IndexedDB readback verification failed for key "${key}"`,
        true
      );
    }

    return {
      ok: true,
      key,
      bytesWritten: payloadJson.length,
      backupRotated,
      backupKey: makeBackupKey(key, 0),
      storageBackend: 'indexeddb',
    };
  }

  /**
   * Reads the primary record for `key` plus backup availability metadata.
   */
  async readRecord(key) {
    const opened = await this.open();
    if (!opened.ok) {
      return { ...opened, value: null, hasBackup: false };
    }
    const db = opened.db;
    try {
      const tx = db.transaction([this.storeNames.slots, this.storeNames.backups], 'readonly');
      const [primaryRec, backupRec] = await Promise.all([
        promisifyRequest(tx.objectStore(this.storeNames.slots).get(key)),
        promisifyRequest(tx.objectStore(this.storeNames.backups).get(makeBackupKey(key, 0))),
      ]);
      return {
        ok: true,
        key,
        value: primaryRec ? primaryRec.payloadJson : null,
        meta: primaryRec?.meta || null,
        updatedAtMs: primaryRec?.updatedAtMs || null,
        hasBackup: Boolean(backupRec && typeof backupRec.payloadJson === 'string'),
        storageBackend: 'indexeddb',
      };
    } catch (err) {
      return {
        ...classifyStorageError(err, 'STORAGE_UNAVAILABLE'),
        storageBackend: 'none',
        value: null,
        hasBackup: false,
      };
    }
  }

  /**
   * Reads the `.bak` backup record(s) for `key` (ring index 0 = most recent prior valid save).
   */
  async readBackupRecord(key, ringIndex = 0) {
    const opened = await this.open();
    if (!opened.ok) {
      return { ...opened, value: null };
    }
    const db = opened.db;
    const backupKey = makeBackupKey(key, ringIndex);
    try {
      const tx = db.transaction([this.storeNames.backups], 'readonly');
      const rec = await promisifyRequest(tx.objectStore(this.storeNames.backups).get(backupKey));
      return {
        ok: true,
        key,
        backupKey,
        value: rec ? rec.payloadJson : null,
        meta: rec?.meta || null,
        backedUpAtMs: rec?.backedUpAtMs || null,
        storageBackend: 'indexeddb',
      };
    } catch (err) {
      return {
        ...classifyStorageError(err, 'STORAGE_UNAVAILABLE'),
        storageBackend: 'none',
        value: null,
      };
    }
  }

  /**
   * Deletes primary record (and optionally its `.bak` backups and index entry) atomically.
   */
  async deleteRecord(key, options = {}) {
    const opened = await this.open();
    if (!opened.ok) {
      return opened;
    }
    const db = opened.db;
    const deleteBackup = options.deleteBackup === true;

    return new Promise((resolve) => {
      let tx;
      try {
        tx = db.transaction(
          [this.storeNames.slots, this.storeNames.backups, this.storeNames.index],
          'readwrite'
        );
      } catch (err) {
        resolve({ ...classifyStorageError(err, 'ATOMIC_WRITE_FAILED'), storageBackend: 'none' });
        return;
      }

      let settled = false;
      const finish = (res) => {
        if (settled) return;
        settled = true;
        resolve(res);
      };

      tx.oncomplete = () => finish({ ok: true, key, storageBackend: 'indexeddb' });
      tx.onerror = () =>
        finish({
          ...classifyStorageError(tx.error || new Error('IndexedDB delete failed'), 'ATOMIC_WRITE_FAILED'),
          storageBackend: 'none',
        });
      tx.onabort = () =>
        finish({
          ...classifyStorageError(tx.error || new Error('IndexedDB delete aborted'), 'ATOMIC_WRITE_FAILED'),
          storageBackend: 'none',
        });

      tx.objectStore(this.storeNames.slots).delete(key);
      tx.objectStore(this.storeNames.index).delete(key);
      if (deleteBackup) {
        for (let i = 0; i < this.backupRingSize; i += 1) {
          tx.objectStore(this.storeNames.backups).delete(makeBackupKey(key, i));
        }
      }
    });
  }

  /**
   * Lists all primary records (and backup presence) matching an optional key prefix.
   */
  async listRecords(prefix = '') {
    const opened = await this.open();
    if (!opened.ok) {
      return { ...opened, records: [] };
    }
    const db = opened.db;
    try {
      const tx = db.transaction([this.storeNames.slots, this.storeNames.backups], 'readonly');
      const [allSlots, allBackups] = await Promise.all([
        promisifyRequest(tx.objectStore(this.storeNames.slots).getAll()),
        promisifyRequest(tx.objectStore(this.storeNames.backups).getAll()),
      ]);
      const backupSet = new Set();
      for (const b of allBackups || []) {
        if (b && b.primaryKey && typeof b.payloadJson === 'string') {
          backupSet.add(b.primaryKey);
        }
      }
      const records = (allSlots || [])
        .filter((rec) => rec && typeof rec.key === 'string' && rec.key.startsWith(prefix))
        .map((rec) => ({
          key: rec.key,
          value: rec.payloadJson,
          meta: rec.meta || null,
          updatedAtMs: rec.updatedAtMs || null,
          hasBackup: backupSet.has(rec.key),
        }));
      return {
        ok: true,
        records,
        storageBackend: 'indexeddb',
      };
    } catch (err) {
      return {
        ...classifyStorageError(err, 'STORAGE_UNAVAILABLE'),
        storageBackend: 'none',
        records: [],
      };
    }
  }
}

export function createIndexedDbSaveStore(options = {}) {
  return new IndexedDbSaveStore(options);
}
