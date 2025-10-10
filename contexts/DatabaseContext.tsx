'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { dbEngine, QueryResult, TableSchema } from '@/lib/database-engine';

interface DatabaseContextType {
  executeQuery: (sql: string) => QueryResult;
  getTableSchema: (tableName: string) => TableSchema | null;
  getAllSchemas: () => Record<string, TableSchema>;
  getTableData: (tableName: string) => any[];
  createView: (name: string, query: string) => QueryResult;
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

  const executeQuery = (sql: string): QueryResult => {
    const result = dbEngine.executeQuery(sql);
    // Trigger refresh if it was a data-modifying query
    if (sql.trim().toLowerCase().startsWith('insert') || 
        sql.trim().toLowerCase().startsWith('update') || 
        sql.trim().toLowerCase().startsWith('delete')) {
      setRefreshTrigger(prev => prev + 1);
    }
    return result;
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

  const createView = (name: string, query: string): QueryResult => {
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