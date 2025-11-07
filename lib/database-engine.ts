// DBFlix Database Engine - LocalStorage-based simulation

export interface TableSchema {
  name: string;
  columns: ColumnDefinition[];
  primaryKey: string[];
  foreignKeys: ForeignKeyDefinition[];
  constraints: ConstraintDefinition[];
}

export interface ColumnDefinition {
  name: string;
  type: 'INTEGER' | 'VARCHAR' | 'DATE' | 'DECIMAL' | 'BOOLEAN';
  nullable: boolean;
  unique?: boolean;
  autoIncrement?: boolean;
  maxLength?: number;
}

export interface ForeignKeyDefinition {
  column: string;
  referencedTable: string;
  referencedColumn: string;
}

export interface ConstraintDefinition {
  name: string;
  type: 'CHECK' | 'UNIQUE' | 'NOT_NULL';
  columns: string[];
  condition?: string;
}

export interface QueryResult {
  success: boolean;
  data?: any[];
  error?: string;
  affectedRows?: number;
  executionTime?: number;
}

export interface FunctionalDependency {
  determinant: string[];
  dependent: string[];
}

class DatabaseEngine {
  private static instance: DatabaseEngine;
  private storageKey = 'dbflix_database';
  private memoryDb: any | null = null;

  private constructor() {
    if (typeof window !== 'undefined') {
      this.initializeDatabase();
    } else {
      // SSR-safe initialization using in-memory store
      this.memoryDb = {
        schemas: this.getInitialSchemas(),
        data: this.getInitialData(),
        views: {},
        metadata: {
          created: new Date().toISOString(),
          version: '1.0.0'
        }
      };
    }
  }

  public static getInstance(): DatabaseEngine {
    if (!DatabaseEngine.instance) {
      DatabaseEngine.instance = new DatabaseEngine();
    }
    return DatabaseEngine.instance;
  }

  private initializeDatabase(): void {
    if (typeof window === 'undefined') {
      return;
    }
    if (!localStorage.getItem(this.storageKey)) {
      const initialData = {
        schemas: this.getInitialSchemas(),
        data: this.getInitialData(),
        views: {},
        metadata: {
          created: new Date().toISOString(),
          version: '1.0.0'
        }
      };
      localStorage.setItem(this.storageKey, JSON.stringify(initialData));
    }
  }

  private getInitialSchemas(): Record<string, TableSchema> {
    return {
      customers: {
        name: 'customers',
        columns: [
          { name: 'customer_id', type: 'INTEGER', nullable: false, autoIncrement: true },
          { name: 'first_name', type: 'VARCHAR', nullable: false, maxLength: 50 },
          { name: 'last_name', type: 'VARCHAR', nullable: false, maxLength: 50 },
          { name: 'email', type: 'VARCHAR', nullable: false, unique: true, maxLength: 100 },
          { name: 'phone', type: 'VARCHAR', nullable: true, maxLength: 15 },
          { name: 'address', type: 'VARCHAR', nullable: true, maxLength: 200 },
          { name: 'registration_date', type: 'DATE', nullable: false }
        ],
        primaryKey: ['customer_id'],
        foreignKeys: [],
        constraints: [
          { name: 'email_unique', type: 'UNIQUE', columns: ['email'] },
          { name: 'email_format', type: 'CHECK', columns: ['email'], condition: "email LIKE '%@%'" }
        ]
      },
      movies: {
        name: 'movies',
        columns: [
          { name: 'movie_id', type: 'INTEGER', nullable: false, autoIncrement: true },
          { name: 'title', type: 'VARCHAR', nullable: false, maxLength: 100 },
          { name: 'genre', type: 'VARCHAR', nullable: false, maxLength: 50 },
          { name: 'release_year', type: 'INTEGER', nullable: false },
          { name: 'director', type: 'VARCHAR', nullable: true, maxLength: 100 },
          { name: 'rating', type: 'VARCHAR', nullable: true, maxLength: 10 },
          { name: 'duration_minutes', type: 'INTEGER', nullable: true },
          { name: 'rental_price', type: 'DECIMAL', nullable: false }
        ],
        primaryKey: ['movie_id'],
        foreignKeys: [],
        constraints: [
          { name: 'year_check', type: 'CHECK', columns: ['release_year'], condition: 'release_year >= 1900 AND release_year <= 2024' },
          { name: 'price_check', type: 'CHECK', columns: ['rental_price'], condition: 'rental_price > 0' }
        ]
      },
      rentals: {
        name: 'rentals',
        columns: [
          { name: 'rental_id', type: 'INTEGER', nullable: false, autoIncrement: true },
          { name: 'customer_id', type: 'INTEGER', nullable: false },
          { name: 'movie_id', type: 'INTEGER', nullable: false },
          { name: 'rental_date', type: 'DATE', nullable: false },
          { name: 'return_date', type: 'DATE', nullable: true },
          { name: 'due_date', type: 'DATE', nullable: false },
          { name: 'status', type: 'VARCHAR', nullable: false, maxLength: 20 }
        ],
        primaryKey: ['rental_id'],
        foreignKeys: [
          { column: 'customer_id', referencedTable: 'customers', referencedColumn: 'customer_id' },
          { column: 'movie_id', referencedTable: 'movies', referencedColumn: 'movie_id' }
        ],
        constraints: [
          { name: 'status_check', type: 'CHECK', columns: ['status'], condition: "status IN ('rented', 'returned', 'overdue')" }
        ]
      },
      payments: {
        name: 'payments',
        columns: [
          { name: 'payment_id', type: 'INTEGER', nullable: false, autoIncrement: true },
          { name: 'rental_id', type: 'INTEGER', nullable: false },
          { name: 'amount', type: 'DECIMAL', nullable: false },
          { name: 'payment_date', type: 'DATE', nullable: false },
          { name: 'payment_method', type: 'VARCHAR', nullable: false, maxLength: 20 }
        ],
        primaryKey: ['payment_id'],
        foreignKeys: [
          { column: 'rental_id', referencedTable: 'rentals', referencedColumn: 'rental_id' }
        ],
        constraints: [
          { name: 'amount_check', type: 'CHECK', columns: ['amount'], condition: 'amount > 0' },
          { name: 'method_check', type: 'CHECK', columns: ['payment_method'], condition: "payment_method IN ('cash', 'card', 'online')" }
        ]
      }
    };
  }

  private getInitialData(): Record<string, any[]> {
    return {
      customers: [
        { customer_id: 1, first_name: 'John', last_name: 'Doe', email: 'john.doe@email.com', phone: '555-0101', address: '123 Main St', registration_date: '2023-01-15' },
        { customer_id: 2, first_name: 'Jane', last_name: 'Smith', email: 'jane.smith@email.com', phone: '555-0102', address: '456 Oak Ave', registration_date: '2023-02-20' },
        { customer_id: 3, first_name: 'Bob', last_name: 'Johnson', email: 'bob.johnson@email.com', phone: '555-0103', address: '789 Pine Rd', registration_date: '2023-03-10' },
        { customer_id: 4, first_name: 'Alice', last_name: 'Williams', email: 'alice.williams@email.com', phone: '555-0104', address: '321 Elm St', registration_date: '2023-04-05' },
        { customer_id: 5, first_name: 'Charlie', last_name: 'Brown', email: 'charlie.brown@email.com', phone: '555-0105', address: '654 Maple Dr', registration_date: '2023-05-12' }
      ],
      movies: [
        { movie_id: 1, title: 'The Matrix', genre: 'Sci-Fi', release_year: 1999, director: 'Wachowski Sisters', rating: 'R', duration_minutes: 136, rental_price: 3.99 },
        { movie_id: 2, title: 'Inception', genre: 'Sci-Fi', release_year: 2010, director: 'Christopher Nolan', rating: 'PG-13', duration_minutes: 148, rental_price: 4.99 },
        { movie_id: 3, title: 'The Godfather', genre: 'Crime', release_year: 1972, director: 'Francis Ford Coppola', rating: 'R', duration_minutes: 175, rental_price: 2.99 },
        { movie_id: 4, title: 'Pulp Fiction', genre: 'Crime', release_year: 1994, director: 'Quentin Tarantino', rating: 'R', duration_minutes: 154, rental_price: 3.49 },
        { movie_id: 5, title: 'The Dark Knight', genre: 'Action', release_year: 2008, director: 'Christopher Nolan', rating: 'PG-13', duration_minutes: 152, rental_price: 4.49 },
        { movie_id: 6, title: 'Forrest Gump', genre: 'Drama', release_year: 1994, director: 'Robert Zemeckis', rating: 'PG-13', duration_minutes: 142, rental_price: 3.99 },
        { movie_id: 7, title: 'The Shawshank Redemption', genre: 'Drama', release_year: 1994, director: 'Frank Darabont', rating: 'R', duration_minutes: 142, rental_price: 3.99 },
        { movie_id: 8, title: 'Avatar', genre: 'Sci-Fi', release_year: 2009, director: 'James Cameron', rating: 'PG-13', duration_minutes: 162, rental_price: 4.99 }
      ],
      rentals: [
        { rental_id: 1, customer_id: 1, movie_id: 1, rental_date: '2024-01-15', return_date: '2024-01-18', due_date: '2024-01-22', status: 'returned' },
        { rental_id: 2, customer_id: 2, movie_id: 3, rental_date: '2024-01-16', return_date: null, due_date: '2024-01-23', status: 'rented' },
        { rental_id: 3, customer_id: 1, movie_id: 5, rental_date: '2024-01-18', return_date: '2024-01-21', due_date: '2024-01-25', status: 'returned' },
        { rental_id: 4, customer_id: 3, movie_id: 2, rental_date: '2024-01-20', return_date: null, due_date: '2024-01-27', status: 'rented' },
        { rental_id: 5, customer_id: 4, movie_id: 7, rental_date: '2024-01-22', return_date: null, due_date: '2024-01-29', status: 'rented' },
        { rental_id: 6, customer_id: 5, movie_id: 4, rental_date: '2024-01-10', return_date: null, due_date: '2024-01-17', status: 'overdue' }
      ],
      payments: [
        { payment_id: 1, rental_id: 1, amount: 3.99, payment_date: '2024-01-15', payment_method: 'card' },
        { payment_id: 2, rental_id: 2, amount: 2.99, payment_date: '2024-01-16', payment_method: 'cash' },
        { payment_id: 3, rental_id: 3, amount: 4.49, payment_date: '2024-01-18', payment_method: 'online' },
        { payment_id: 4, rental_id: 4, amount: 4.99, payment_date: '2024-01-20', payment_method: 'card' },
        { payment_id: 5, rental_id: 5, amount: 3.99, payment_date: '2024-01-22', payment_method: 'online' }
      ]
    };
  }

  public getDatabase(): any {
    if (typeof window === 'undefined') {
      return this.memoryDb;
    }
    const data = localStorage.getItem(this.storageKey);
    return data ? JSON.parse(data) : null;
  }

  public getTableSchema(tableName: string): TableSchema | null {
    const db = this.getDatabase();
    return db?.schemas[tableName] || null;
  }

  public getAllSchemas(): Record<string, TableSchema> {
    const db = this.getDatabase();
    return db?.schemas || {};
  }

  public getTableData(tableName: string): any[] {
    const db = this.getDatabase();
    return db?.data[tableName] || [];
  }

  public executeQuery(sql: string): QueryResult {
    const startTime = performance.now();
    
    try {
      // Simple SQL parser for basic operations
      const trimmedSql = sql.trim().toLowerCase();
      
      if (trimmedSql.startsWith('select')) {
        return this.executeSelect(sql);
      } else if (trimmedSql.startsWith('insert')) {
        return this.executeInsert(sql);
      } else if (trimmedSql.startsWith('update')) {
        return this.executeUpdate(sql);
      } else if (trimmedSql.startsWith('delete')) {
        return this.executeDelete(sql);
      } else {
        return {
          success: false,
          error: 'Unsupported SQL operation',
          executionTime: performance.now() - startTime
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        executionTime: performance.now() - startTime
      };
    }
  }

  private executeSelect(sql: string): QueryResult {
    const startTime = performance.now();
    
    try {
      // Basic SELECT parser - handles simple queries
      const selectMatch = sql.match(/select\s+(.+?)\s+from\s+(\w+)(?:\s+where\s+(.+?))?(?:\s+order\s+by\s+(.+?))?(?:\s+limit\s+(\d+))?/i);
      
      if (!selectMatch) {
        throw new Error('Invalid SELECT syntax');
      }

      const [, columns, tableName, whereClause, orderBy, limit] = selectMatch;
      const tableData = this.getTableData(tableName);
      
      if (!tableData) {
        throw new Error(`Table '${tableName}' not found`);
      }

      let result = [...tableData];

      // Apply WHERE clause (basic implementation)
      if (whereClause) {
        result = this.applyWhereClause(result, whereClause);
      }

      // Apply ORDER BY (basic implementation)
      if (orderBy) {
        result = this.applyOrderBy(result, orderBy);
      }

      // Apply LIMIT
      if (limit) {
        result = result.slice(0, parseInt(limit));
      }

      // Select specific columns
      if (columns.trim() !== '*') {
        const selectedColumns = columns.split(',').map(col => col.trim());
        result = result.map(row => {
          const newRow: any = {};
          selectedColumns.forEach(col => {
            if (row.hasOwnProperty(col)) {
              newRow[col] = row[col];
            }
          });
          return newRow;
        });
      }

      return {
        success: true,
        data: result,
        executionTime: performance.now() - startTime
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        executionTime: performance.now() - startTime
      };
    }
  }

  private executeInsert(sql: string): QueryResult {
    const startTime = performance.now();
    
    try {
      // Basic INSERT parser
      const insertMatch = sql.match(/insert\s+into\s+(\w+)\s*\(([^)]+)\)\s*values\s*\(([^)]+)\)/i);
      
      if (!insertMatch) {
        throw new Error('Invalid INSERT syntax');
      }

      const [, tableName, columnsList, valuesList] = insertMatch;
      const columns = columnsList.split(',').map(col => col.trim());
      const values = valuesList.split(',').map(val => val.trim().replace(/["']/g, ''));

      if (columns.length !== values.length) {
        throw new Error('Column count does not match value count');
      }

      const db = this.getDatabase();
      const tableData = db.data[tableName];
      
      if (!tableData) {
        throw new Error(`Table '${tableName}' not found`);
      }

      const newRow: any = {};
      columns.forEach((col, index) => {
        newRow[col] = values[index];
      });

      // Auto-increment primary key if needed
      const schema = this.getTableSchema(tableName);
      if (schema) {
        const autoIncrementCol = schema.columns.find(col => col.autoIncrement);
        if (autoIncrementCol && !newRow[autoIncrementCol.name]) {
          const maxId = Math.max(
            ...tableData.map((row: Record<string, any>) => (row[autoIncrementCol.name] as number) || 0)
          );
          newRow[autoIncrementCol.name] = maxId + 1;
        }
      }

      tableData.push(newRow);
      localStorage.setItem(this.storageKey, JSON.stringify(db));

      return {
        success: true,
        affectedRows: 1,
        executionTime: performance.now() - startTime
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        executionTime: performance.now() - startTime
      };
    }
  }

  private executeUpdate(sql: string): QueryResult {
    // Basic UPDATE implementation
    return {
      success: false,
      error: 'UPDATE not implemented yet',
      executionTime: 0
    };
  }

  private executeDelete(sql: string): QueryResult {
    // Basic DELETE implementation
    return {
      success: false,
      error: 'DELETE not implemented yet',
      executionTime: 0
    };
  }

  private applyWhereClause(data: any[], whereClause: string): any[] {
    // Very basic WHERE clause implementation
    // This is a simplified version - a real implementation would need a proper SQL parser
    return data.filter(row => {
      // Handle simple equality conditions like "column = value"
      const eqMatch = whereClause.match(/(\w+)\s*=\s*["']?([^"'\s]+)["']?/i);
      if (eqMatch) {
        const [, column, value] = eqMatch;
        return String(row[column]) === value;
      }
      return true;
    });
  }

  private applyOrderBy(data: any[], orderBy: string): any[] {
    const [column, direction = 'ASC'] = orderBy.trim().split(/\s+/);
    
    return data.sort((a, b) => {
      const aVal = a[column];
      const bVal = b[column];
      
      if (aVal < bVal) return direction.toUpperCase() === 'DESC' ? 1 : -1;
      if (aVal > bVal) return direction.toUpperCase() === 'DESC' ? -1 : 1;
      return 0;
    });
  }

  public createView(name: string, query: string): QueryResult {
    const db = this.getDatabase();
    db.views[name] = {
      name,
      query,
      created: new Date().toISOString()
    };
    if (typeof window === 'undefined') {
      this.memoryDb = db;
    } else {
      localStorage.setItem(this.storageKey, JSON.stringify(db));
    }
    
    return {
      success: true,
      executionTime: 0
    };
  }

  public getViews(): Record<string, any> {
    const db = this.getDatabase();
    return db?.views || {};
  }

  public resetDatabase(): void {
    if (typeof window === 'undefined') {
      this.memoryDb = {
        schemas: this.getInitialSchemas(),
        data: this.getInitialData(),
        views: {},
        metadata: { created: new Date().toISOString(), version: '1.0.0' }
      };
      return;
    }
    localStorage.removeItem(this.storageKey);
    this.initializeDatabase();
  }

  public exportDatabase(): string {
    if (typeof window === 'undefined') {
      return JSON.stringify(this.memoryDb || {});
    }
    return localStorage.getItem(this.storageKey) || '{}';
  }

  public importDatabase(data: string): boolean {
    try {
      const parsed = JSON.parse(data); // Validate JSON
      if (typeof window === 'undefined') {
        this.memoryDb = parsed;
      } else {
        localStorage.setItem(this.storageKey, data);
      }
      return true;
    } catch {
      return false;
    }
  }
}

export const dbEngine = DatabaseEngine.getInstance();
export default DatabaseEngine;