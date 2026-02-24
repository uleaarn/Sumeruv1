import { openDB, IDBPDatabase } from 'idb'
import type { SumeruDB } from './schema'

let dbPromise: Promise<IDBPDatabase<SumeruDB>> | null = null

export function getDB(): Promise<IDBPDatabase<SumeruDB>> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('IndexedDB not available on server'))
  }

  if (!dbPromise) {
    dbPromise = openDB<SumeruDB>('sumeru_db', 1, {
      upgrade(db, oldVersion) {
        if (oldVersion < 1) {
          // sankalpa store
          const sankalpStore = db.createObjectStore('sankalpa', { keyPath: 'id' })
          sankalpStore.createIndex('by-isActive', 'isActive')
          sankalpStore.createIndex('by-status', 'status')
          sankalpStore.createIndex('by-startDate', 'startDate')

          // sessions store
          const sessionStore = db.createObjectStore('sessions', { keyPath: 'id' })
          sessionStore.createIndex('by-sankalpId', 'sankalpId')
          sessionStore.createIndex('by-localDate', 'localDate')
          sessionStore.createIndex('by-timestampStart', 'timestampStart')
          sessionStore.createIndex('by-isCorrected', 'isCorrected')

          // corrections store
          const corrStore = db.createObjectStore('corrections', { keyPath: 'id' })
          corrStore.createIndex('by-originalSessionId', 'originalSessionId')
          corrStore.createIndex('by-correctedAt', 'correctedAt')
        }
      },
      blocked() {
        console.warn('sumeru_db blocked — close other tabs')
      },
      blocking() {
        // Another tab needs to upgrade — release our connection
        dbPromise = null
      },
    })
  }

  return dbPromise
}

export type { IDBPDatabase, SumeruDB }
