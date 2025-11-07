'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useDatabase } from '@/contexts/DatabaseContext';
import { 
  Play, 
  Database, 
  History, 
  BookOpen, 
  Zap,
  CheckCircle,
  XCircle,
  Clock,
  ArrowLeft
} from 'lucide-react';
import Link from 'next/link';

interface QueryHistory {
  id: string;
  query: string;
  timestamp: Date;
  success: boolean;
  result?: any;
  error?: string;
  executionTime: number;
}

const SQL_EXAMPLES = [
  {
    title: "Basic SELECT",
    query: "SELECT * FROM customers LIMIT 5;",
    description: "Retrieve first 5 customers"
  },
  {
    title: "JOIN Query",
    query: "SELECT c.name, m.title, r.rental_date\nFROM customers c\nJOIN rentals r ON c.id = r.customer_id\nJOIN movies m ON r.movie_id = m.id\nLIMIT 10;",
    description: "Customer rentals with movie titles"
  },
  {
    title: "Aggregate Functions",
    query: "SELECT COUNT(*) as total_rentals, AVG(amount) as avg_payment\nFROM payments;",
    description: "Total rentals and average payment"
  },
  {
    title: "Window Functions",
    query: "SELECT name, email,\n  ROW_NUMBER() OVER (ORDER BY name) as row_num,\n  DENSE_RANK() OVER (ORDER BY name) as dense_rank\nFROM customers;",
    description: "Customer ranking with window functions"
  }
];

export default function QueryConsolePage() {
  const { executeQuery, getTableNames, getTableSchema } = useDatabase();
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [history, setHistory] = useState<QueryHistory[]>([]);
  const [activeTab, setActiveTab] = useState('console');

  useEffect(() => {
    // Load query history from localStorage
    const savedHistory = localStorage.getItem('dbflix-query-history');
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
  }, []);

  const saveToHistory = (queryData: Omit<QueryHistory, 'id'>) => {
    const newHistory = [
      {
        ...queryData,
        id: Date.now().toString()
      },
      ...history.slice(0, 49) // Keep only last 50 queries
    ];
    setHistory(newHistory);
    localStorage.setItem('dbflix-query-history', JSON.stringify(newHistory));
  };

  const executeSQL = async () => {
    if (!query.trim()) return;
    
    setIsExecuting(true);
    setError(null);
    setResult(null);
    
    const startTime = Date.now();
    
    try {
      const queryResult = await executeQuery(query);
      const executionTime = Date.now() - startTime;

      setResult(queryResult);
      saveToHistory({
        query,
        timestamp: new Date(),
        success: true,
        result: queryResult,
        executionTime
      });
    } catch (err: any) {
      const executionTime = Date.now() - startTime;
      const errorMessage = err.message || 'Unknown error occurred';
      
      setError(errorMessage);
      saveToHistory({
        query,
        timestamp: new Date(),
        success: false,
        error: errorMessage,
        executionTime
      });
    } finally {
      setIsExecuting(false);
    }
  };

  const loadExample = (exampleQuery: string) => {
    setQuery(exampleQuery);
    setActiveTab('console');
  };

  const loadFromHistory = (historyItem: QueryHistory) => {
    setQuery(historyItem.query);
    setActiveTab('console');
  };

  const tableNames = getTableNames();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <div className="border-b border-white/10 bg-black/20 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="sm" className="text-white hover:bg-white/10">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600">
                  <Database className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-white">Query Console</h1>
                  <p className="text-gray-300 text-sm">Execute SQL queries with real-time results</p>
                </div>
              </div>
            </div>
            <Badge variant="secondary" className="bg-green-500/20 text-green-400 border-green-500/30">
              <Zap className="w-3 h-3 mr-1" />
              Live Database
            </Badge>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-black/20 border border-white/10">
            <TabsTrigger value="console" className="data-[state=active]:bg-white/10 text-white">
              <Play className="w-4 h-4 mr-2" />
              Console
            </TabsTrigger>
            <TabsTrigger value="examples" className="data-[state=active]:bg-white/10 text-white">
              <BookOpen className="w-4 h-4 mr-2" />
              Examples
            </TabsTrigger>
            <TabsTrigger value="schema" className="data-[state=active]:bg-white/10 text-white">
              <Database className="w-4 h-4 mr-2" />
              Schema
            </TabsTrigger>
            <TabsTrigger value="history" className="data-[state=active]:bg-white/10 text-white">
              <History className="w-4 h-4 mr-2" />
              History
            </TabsTrigger>
          </TabsList>

          <TabsContent value="console" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Query Input */}
              <Card className="bg-black/20 border-white/10 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Play className="w-5 h-5" />
                    SQL Query
                  </CardTitle>
                  <CardDescription className="text-gray-300">
                    Write your SQL query below and execute it
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="relative">
                    <Textarea
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="SELECT * FROM customers WHERE...\n\n-- Write your SQL query here"
                      className="min-h-[200px] bg-slate-900/50 border-white/20 text-white font-mono text-sm resize-none"
                      style={{ fontFamily: 'Consolas, Monaco, "Courier New", monospace' }}
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      onClick={executeSQL} 
                      disabled={!query.trim() || isExecuting}
                      className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                    >
                      {isExecuting ? (
                        <>
                          <Clock className="w-4 h-4 mr-2 animate-spin" />
                          Executing...
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4 mr-2" />
                          Execute Query
                        </>
                      )}
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => setQuery('')}
                      className="border-white/20 text-white hover:bg-white/10"
                    >
                      Clear
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Results */}
              <Card className="bg-black/20 border-white/10 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    {error ? (
                      <XCircle className="w-5 h-5 text-red-400" />
                    ) : result ? (
                      <CheckCircle className="w-5 h-5 text-green-400" />
                    ) : (
                      <Database className="w-5 h-5" />
                    )}
                    Query Results
                  </CardTitle>
                  <CardDescription className="text-gray-300">
                    {error ? 'Query execution failed' : result ? `${result.rows?.length || 0} rows returned` : 'Execute a query to see results'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {error && (
                    <Alert className="border-red-500/50 bg-red-500/10">
                      <XCircle className="h-4 w-4 text-red-400" />
                      <AlertDescription className="text-red-300">
                        {error}
                      </AlertDescription>
                    </Alert>
                  )}
                  
                  {result && result.rows && (
                    <ScrollArea className="h-[300px] w-full">
                      <Table>
                        <TableHeader>
                          <TableRow className="border-white/10">
                            {result.columns.map((column: string) => (
                              <TableHead key={column} className="text-gray-300">
                                {column}
                              </TableHead>
                            ))}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {result.rows.map((row: any, index: number) => (
                            <TableRow key={index} className="border-white/10">
                              {result.columns.map((column: string) => (
                                <TableCell key={column} className="text-white">
                                  {row[column]?.toString() || 'NULL'}
                                </TableCell>
                              ))}
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </ScrollArea>
                  )}
                  
                  {!result && !error && (
                    <div className="text-center py-12 text-gray-400">
                      <Database className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No query executed yet</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="examples" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {SQL_EXAMPLES.map((example, index) => (
                <Card key={index} className="bg-black/20 border-white/10 backdrop-blur-sm hover:bg-black/30 transition-colors cursor-pointer" onClick={() => loadExample(example.query)}>
                  <CardHeader>
                    <CardTitle className="text-white text-lg">{example.title}</CardTitle>
                    <CardDescription className="text-gray-300">{example.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <pre className="bg-slate-900/50 p-4 rounded-lg text-sm text-gray-300 overflow-x-auto">
                      <code>{example.query}</code>
                    </pre>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="schema" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {tableNames.map((tableName) => {
                const schema = getTableSchema(tableName);
                return (
                  <Card key={tableName} className="bg-black/20 border-white/10 backdrop-blur-sm">
                    <CardHeader>
                      <CardTitle className="text-white text-lg flex items-center gap-2">
                        <Database className="w-5 h-5" />
                        {tableName}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {schema?.columns.map((column) => (
                          <div key={column.name} className="flex items-center justify-between p-2 bg-slate-900/30 rounded">
                            <span className="text-white font-mono text-sm">{column.name}</span>
                            <Badge variant="outline" className="text-xs border-white/20 text-gray-300">
                              {column.type}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="history" className="space-y-6">
            <Card className="bg-black/20 border-white/10 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-white">Query History</CardTitle>
                <CardDescription className="text-gray-300">
                  Recent queries and their results
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[500px]">
                  <div className="space-y-4">
                    {history.length === 0 ? (
                      <div className="text-center py-12 text-gray-400">
                        <History className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>No query history yet</p>
                      </div>
                    ) : (
                      history.map((item) => (
                        <div 
                          key={item.id} 
                          className="p-4 bg-slate-900/30 rounded-lg border border-white/10 hover:bg-slate-900/50 transition-colors cursor-pointer"
                          onClick={() => loadFromHistory(item)}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              {item.success ? (
                                <CheckCircle className="w-4 h-4 text-green-400" />
                              ) : (
                                <XCircle className="w-4 h-4 text-red-400" />
                              )}
                              <span className="text-sm text-gray-300">
                                {item.timestamp.toLocaleString()}
                              </span>
                            </div>
                            <Badge variant="outline" className="text-xs border-white/20 text-gray-300">
                              {item.executionTime}ms
                            </Badge>
                          </div>
                          <pre className="text-sm text-white font-mono bg-black/20 p-2 rounded overflow-x-auto">
                            {item.query}
                          </pre>
                          {item.error && (
                            <p className="text-red-300 text-sm mt-2">{item.error}</p>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}