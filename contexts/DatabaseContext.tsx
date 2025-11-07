'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { dbEngine, TableSchema } from '@/lib/database-engine';

interface DatabaseContextType {
  executeQuery: (sql: string) => Promise<any>;
  getTableSchema: (tableName: string) => TableSchema | null;
  getAllSchemas: () => Record<string, TableSchema>;
  getTableData: (tableName: string) => any[];
  getTableNames: () => string[];
  createView: (name: string, query: string) => { success: boolean; executionTime?: number; error?: string };
  getViews: () => Record<string, any>;
  resetDatabase: () => void;
  exportDatabase: () => string;
  importDatabase: (data: string) => boolean;
  isLoading: boolean;
  refreshData: () => void;
}

const DatabaseContext = createContext<DatabaseContextType | undefined>(undefined);

export function DatabaseProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    // Initialize database on mount
    setIsLoading(false);
  }, []);

  const executeQuery = async (sql: string): Promise<any> => {
    const start = Date.now();
    try {
      const res = await fetch('/api/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sql })
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || 'Query failed');
      }

      const unified = {
        columns: json.columns || [],
        rows: json.rows || [],
        data: json.rows || [],
        executionTime: json.executionTime ?? (Date.now() - start)
      };

      if (sql.trim().toLowerCase().startsWith('insert') ||
          sql.trim().toLowerCase().startsWith('update') ||
          sql.trim().toLowerCase().startsWith('delete')) {
        setRefreshTrigger(prev => prev + 1);
      }

      return unified;
    } catch (err) {
      // Fallback to local engine if server query fails
      const local = dbEngine.executeQuery(sql);
      const columns = local?.data && local.data.length > 0 ? Object.keys(local.data[0]) : [];
      return {
        columns,
        rows: local.data || [],
        data: local.data || [],
        executionTime: local.executionTime || 0,
        error: local.error
      };
    }
  };

  const getTableSchema = (tableName: string): TableSchema | null => {
    return dbEngine.getTableSchema(tableName);
  };

  const getAllSchemas = (): Record<string, TableSchema> => {
    return dbEngine.getAllSchemas();
  };

  const getTableData = (tableName: string): any[] => {
    return dbEngine.getTableData(tableName);
  };

  const getTableNames = (): string[] => {
    return Object.keys(dbEngine.getAllSchemas());
  };

  const createView = (name: string, query: string): { success: boolean; executionTime?: number; error?: string } => {
    const result = dbEngine.createView(name, query);
    setRefreshTrigger(prev => prev + 1);
    return result;
  };

  const getViews = (): Record<string, any> => {
    return dbEngine.getViews();
  };

  const resetDatabase = (): void => {
    dbEngine.resetDatabase();
    setRefreshTrigger(prev => prev + 1);
  };

  const exportDatabase = (): string => {
    return dbEngine.exportDatabase();
  };

  const importDatabase = (data: string): boolean => {
    const success = dbEngine.importDatabase(data);
    if (success) {
      setRefreshTrigger(prev => prev + 1);
    }
    return success;
  };

  const refreshData = (): void => {
    setRefreshTrigger(prev => prev + 1);
  };

  const value: DatabaseContextType = {
    executeQuery,
    getTableSchema,
    getAllSchemas,
    getTableData,
    getTableNames,
    createView,
    getViews,
    resetDatabase,
    exportDatabase,
    importDatabase,
    isLoading,
    refreshData
  };

  return (
    <DatabaseContext.Provider value={value}>
      {children}
    </DatabaseContext.Provider>
  );
}

export function useDatabase(): DatabaseContextType {
  const context = useContext(DatabaseContext);
  if (context === undefined) {
    throw new Error('useDatabase must be used within a DatabaseProvider');
  }
  return context;
}

export default DatabaseContext;