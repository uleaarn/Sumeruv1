'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { getDB, IDBPDatabase, SumeruDB } from '@/lib/db/index'

const DBContext = createContext<IDBPDatabase<SumeruDB> | null>(null)

export function DBProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<IDBPDatabase<SumeruDB> | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getDB()
      .then(setDb)
      .catch((err) => {
        console.error('Failed to open IndexedDB:', err)
        setError('Storage unavailable. Please enable storage access.')
      })
  }, [])

  if (error) {
    return (
      <div className="min-h-screen bg-void flex items-center justify-center px-8">
        <p className="text-stone text-center font-inter text-sm">{error}</p>
      </div>
    )
  }

  if (!db) {
    // Void screen while DB initializes — brief, near-imperceptible
    return <div className="min-h-screen bg-void" />
  }

  return <DBContext.Provider value={db}>{children}</DBContext.Provider>
}

export function useDB(): IDBPDatabase<SumeruDB> {
  const db = useContext(DBContext)
  if (!db) throw new Error('useDB must be used within DBProvider')
  return db
}
