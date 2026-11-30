// Keeps the last loaded opening tree in IndexedDB so that it survives the
// app (or browser tab) being killed by Android while in the background.

const DB_NAME = 'openingtree-autosave'
const STORE = 'sessions'
const KEY = 'last'
const FEN_KEY = 'openingtree-autosave-fen'

function openDb() {
    return new Promise((resolve, reject) => {
        if (!window.indexedDB) {
            reject(new Error('IndexedDB not available'))
            return
        }
        let request = window.indexedDB.open(DB_NAME, 1)
        request.onupgradeneeded = () => request.result.createObjectStore(STORE)
        request.onsuccess = () => resolve(request.result)
        request.onerror = () => reject(request.error)
    })
}

function withStore(mode, fn) {
    return openDb().then(db => new Promise((resolve, reject) => {
        let tx = db.transaction(STORE, mode)
        let result = fn(tx.objectStore(STORE))
        tx.oncomplete = () => { db.close(); resolve(result && result.result) }
        tx.onerror = () => { db.close(); reject(tx.error) }
        tx.onabort = () => { db.close(); reject(tx.error) }
    }))
}

export function saveSession(session) {
    // stringify so that only plain data is stored (same as the .tree format)
    let data = JSON.stringify(session)
    return withStore('readwrite', store => store.put(data, KEY))
}

export function loadSession() {
    return withStore('readonly', store => store.get(KEY))
        .then(data => data ? JSON.parse(data) : null)
}

export function clearSession() {
    try { window.localStorage.removeItem(FEN_KEY) } catch (e) { }
    return withStore('readwrite', store => store.delete(KEY))
}

export function saveFen(fen) {
    try { window.localStorage.setItem(FEN_KEY, fen) } catch (e) { }
}

export function loadFen() {
    try { return window.localStorage.getItem(FEN_KEY) } catch (e) { return null }
}
