'use client';

import { useState, useContext, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DatabaseContext } from '@/contexts/DatabaseContext';
import { 
  BarChart3, 
  PieChart, 
  TrendingUp, 
  Calculator,
  Hash,
  Target,
  Activity,
  Play,
  RefreshCw
} from 'lucide-react';

interface AggregateQuery {
  id: string;
  name: string;
  description: string;
  sql: string;
  type: 'count' | 'avg' | 'sum' | 'mixed';
  chartType: 'bar' | 'pie' | 'line';
  expectedColumns: string[];
}

const aggregateQueries: AggregateQuery[] = [
  {
    id: 'customer_rental_count',
    name: 'Customer Rental Count',
    description: 'Count of rentals per customer',
    sql: `SELECT 
  c.first_name + ' ' + c.last_name AS customer_name,
  COUNT(r.rental_id) AS rental_count
FROM customers c
LEFT JOIN rentals r ON c.customer_id = r.customer_id
GROUP BY c.customer_id, c.first_name, c.last_name
ORDER BY rental_count DESC`,
    type: 'count',
    chartType: 'bar',
    expectedColumns: ['customer_name', 'rental_count']
  },
  {
    id: 'genre_popularity',
    name: 'Genre Popularity',
    description: 'Count of movies by genre',
    sql: `SELECT 
  m.genre,
  COUNT(*) AS movie_count
FROM movies m
GROUP BY m.genre
ORDER BY movie_count DESC`,
    type: 'count',
    chartType: 'pie',
    expectedColumns: ['genre', 'movie_count']
  },
  {
    id: 'average_rental_price',
    name: 'Average Rental Price by Genre',
    description: 'Average rental price for each movie genre',
    sql: `SELECT 
  m.genre,
  AVG(CAST(p.amount AS FLOAT)) AS avg_price,
  COUNT(r.rental_id) AS rental_count
FROM movies m
JOIN rentals r ON m.movie_id = r.movie_id
JOIN payments p ON r.rental_id = p.rental_id
GROUP BY m.genre
ORDER BY avg_price DESC`,
    type: 'avg',
    chartType: 'bar',
    expectedColumns: ['genre', 'avg_price', 'rental_count']
  },
  {
    id: 'total_revenue',
    name: 'Total Revenue by Month',
    description: 'Sum of payments grouped by month',
    sql: `SELECT 
  SUBSTRING(p.payment_date, 1, 7) AS month,
  SUM(CAST(p.amount AS FLOAT)) AS total_revenue,
  COUNT(p.payment_id) AS payment_count
FROM payments p
GROUP BY SUBSTRING(p.payment_date, 1, 7)
ORDER BY month`,
    type: 'sum',
    chartType: 'line',
    expectedColumns: ['month', 'total_revenue', 'payment_count']
  },
  {
    id: 'customer_stats',
    name: 'Customer Statistics',
    description: 'Mixed aggregates: count, sum, and average per customer',
    sql: `SELECT 
  c.first_name + ' ' + c.last_name AS customer_name,
  COUNT(r.rental_id) AS total_rentals,
  COALESCE(SUM(CAST(p.amount AS FLOAT)), 0) AS total_spent,
  COALESCE(AVG(CAST(p.amount AS FLOAT)), 0) AS avg_per_rental
FROM customers c
LEFT JOIN rentals r ON c.customer_id = r.customer_id
LEFT JOIN payments p ON r.rental_id = p.rental_id
GROUP BY c.customer_id, c.first_name, c.last_name
HAVING COUNT(r.rental_id) > 0
ORDER BY total_spent DESC`,
    type: 'mixed',
    chartType: 'bar',
    expectedColumns: ['customer_name', 'total_rentals', 'total_spent', 'avg_per_rental']
  }
];

const aggregateIcons = {
  count: <Hash className="w-5 h-5 text-blue-500" />,
  avg: <Target className="w-5 h-5 text-green-500" />,
  sum: <Calculator className="w-5 h-5 text-purple-500" />,
  mixed: <Activity className="w-5 h-5 text-orange-500" />
};

const aggregateColors = {
  count: 'bg-blue-500/10 border-blue-500/20 hover:bg-blue-500/20',
  avg: 'bg-green-500/10 border-green-500/20 hover:bg-green-500/20',
  sum: 'bg-purple-500/10 border-purple-500/20 hover:bg-purple-500/20',
  mixed: 'bg-orange-500/10 border-orange-500/20 hover:bg-orange-500/20'
};

export default function AnalyticsPage() {
  const { executeQuery } = useContext(DatabaseContext);
  const [selectedQuery, setSelectedQuery] = useState<AggregateQuery | null>(null);
  const [queryResults, setQueryResults] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedChartType, setSelectedChartType] = useState<'bar' | 'pie' | 'line'>('bar');

  const executeAggregateQuery = async (query: AggregateQuery) => {
    setIsLoading(true);
    try {
      const result = await executeQuery(query.sql);
      setQueryResults(result);
      setSelectedQuery(query);
      setSelectedChartType(query.chartType);
    } catch (error) {
      console.error('Error executing query:', error);
      setQueryResults({ error: 'Failed to execute query' });
    } finally {
      setIsLoading(false);
    }
  };

  const getQueriesByType = (type: string) => {
    return aggregateQueries.filter(query => query.type === type);
  };

  const renderChart = () => {
    if (!queryResults?.data || queryResults.error) return null;

    const data = queryResults.data;
    const maxValue = Math.max(...data.map((row: any) => {
      const numericColumns = queryResults.columns.filter((col: string) => 
        typeof row[col] === 'number' || !isNaN(parseFloat(row[col]))
      );
      return Math.max(...numericColumns.map((col: string) => parseFloat(row[col]) || 0));
    }));

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="font-semibold">Data Visualization</h4>
          <Select value={selectedChartType} onValueChange={(value: 'bar' | 'pie' | 'line') => setSelectedChartType(value)}>
            <SelectTrigger className="w-32 bg-gray-800 border-gray-600">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="bar">Bar Chart</SelectItem>
              <SelectItem value="pie">Pie Chart</SelectItem>
              <SelectItem value="line">Line Chart</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        {selectedChartType === 'bar' && (
          <div className="space-y-2">
            {data.slice(0, 10).map((row: any, index: number) => {
              const label = row[queryResults.columns[0]];
              const value = parseFloat(row[queryResults.columns[1]]) || 0;
              const percentage = (value / maxValue) * 100;
              
              return (
                <div key={index} className="flex items-center gap-3">
                  <div className="w-24 text-sm text-gray-300 truncate">{label}</div>
                  <div className="flex-1 bg-gray-800 rounded-full h-6 relative overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-1000 ease-out"
                      style={{ width: `${percentage}%` }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center text-xs font-medium text-white">
                      {value.toFixed(2)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        
        {selectedChartType === 'pie' && (
          <div className="grid grid-cols-2 gap-4">
            <div className="relative w-48 h-48 mx-auto">
              {/* Simplified pie chart representation */}
              <div className="w-full h-full rounded-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 opacity-80" />
              <div className="absolute inset-4 rounded-full bg-gray-900" />
              <div className="absolute inset-0 flex items-center justify-center text-white font-semibold">
                Pie Chart
              </div>
            </div>
            <div className="space-y-2">
              {data.slice(0, 6).map((row: any, index: number) => {
                const label = row[queryResults.columns[0]];
                const value = parseFloat(row[queryResults.columns[1]]) || 0;
                const colors = ['bg-blue-500', 'bg-purple-500', 'bg-pink-500', 'bg-green-500', 'bg-yellow-500', 'bg-red-500'];
                
                return (
                  <div key={index} className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${colors[index % colors.length]}`} />
                    <span className="text-sm text-gray-300">{label}: {value.toFixed(2)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        
        {selectedChartType === 'line' && (
          <div className="h-48 bg-gray-800/50 rounded-lg p-4 relative overflow-hidden">
            <svg className="w-full h-full" viewBox="0 0 400 150">
              <defs>
                <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </stop>
                </linearGradient>
              </defs>
              {data.slice(0, 8).map((row: any, index: number) => {
                const value = parseFloat(row[queryResults.columns[1]]) || 0;
                const x = (index / (data.length - 1)) * 350 + 25;
                const y = 130 - ((value / maxValue) * 100);
                
                return (
                  <g key={index}>
                    <circle cx={x} cy={y} r="4" fill="url(#lineGradient)" />
                    {index > 0 && (
                      <line 
                        x1={(index - 1) / (data.length - 1) * 350 + 25} 
                        y1={130 - ((parseFloat(data[index - 1][queryResults.columns[1]]) || 0) / maxValue) * 100}
                        x2={x} 
                        y2={y} 
                        stroke="url(#lineGradient)" 
                        strokeWidth="2"
                      />
                    )}
                  </g>
                );
              })}
            </svg>
            <div className="absolute bottom-2 left-2 text-xs text-gray-400">
              Line Chart Visualization
            </div>
          </div>
        )}
      </div>
    );
  };

  const AggregateCard = ({ query }: { query: AggregateQuery }) => (
    <Card 
      className={`cursor-pointer transition-all duration-300 border-2 ${
        aggregateColors[query.type]
      } hover:scale-105 hover:shadow-lg`}
      onClick={() => executeAggregateQuery(query)}
    >
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {aggregateIcons[query.type]}
            <CardTitle className="text-lg">{query.name}</CardTitle>
          </div>
          <Badge variant="outline" className="capitalize">
            {query.type}
          </Badge>
        </div>
        <CardDescription className="text-sm">
          {query.description}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="bg-gray-900/50 p-3 rounded text-sm font-mono text-gray-300 max-h-20 overflow-hidden">
            {query.sql.split('\n')[0]}...
          </div>
          <div className="flex items-center justify-between">
            <Badge variant="secondary" className="text-xs">
              {query.chartType} chart
            </Badge>
            <Button
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                executeAggregateQuery(query);
              }}
              disabled={isLoading}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
            >
              {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 mr-1" />}
              Execute
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white">
      {/* Header */}
      <div className="border-b border-gray-800 bg-black/50 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-red-400 to-red-600 bg-clip-text text-transparent">
                📊 Analytics Room
              </h1>
              <p className="text-gray-400 mt-1">
                Visualize aggregate functions with beautiful charts and graphs
              </p>
            </div>
            <Badge variant="outline" className="text-green-400 border-green-400">
              {aggregateQueries.length} Queries
            </Badge>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 bg-gray-800/50">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="count">COUNT</TabsTrigger>
            <TabsTrigger value="avg">AVG</TabsTrigger>
            <TabsTrigger value="sum">SUM</TabsTrigger>
            <TabsTrigger value="results">Results</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="bg-blue-500/10 border-blue-500/20">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Hash className="w-5 h-5 text-blue-500" />
                    <CardTitle className="text-lg">COUNT</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-400">
                    {getQueriesByType('count').length}
                  </div>
                  <p className="text-sm text-gray-400">Counting queries</p>
                </CardContent>
              </Card>

              <Card className="bg-green-500/10 border-green-500/20">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Target className="w-5 h-5 text-green-500" />
                    <CardTitle className="text-lg">AVG</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-400">
                    {getQueriesByType('avg').length}
                  </div>
                  <p className="text-sm text-gray-400">Average calculations</p>
                </CardContent>
              </Card>

              <Card className="bg-purple-500/10 border-purple-500/20">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Calculator className="w-5 h-5 text-purple-500" />
                    <CardTitle className="text-lg">SUM</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-purple-400">
                    {getQueriesByType('sum').length}
                  </div>
                  <p className="text-sm text-gray-400">Sum operations</p>
                </CardContent>
              </Card>

              <Card className="bg-orange-500/10 border-orange-500/20">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Activity className="w-5 h-5 text-orange-500" />
                    <CardTitle className="text-lg">Mixed</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-orange-400">
                    {getQueriesByType('mixed').length}
                  </div>
                  <p className="text-sm text-gray-400">Combined functions</p>
                </CardContent>
              </Card>
            </div>

            <Card className="bg-gray-800/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  All Aggregate Queries
                </CardTitle>
                <CardDescription>
                  Click on any query to execute and visualize the results
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {aggregateQueries.map((query) => (
                    <AggregateCard key={query.id} query={query} />
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="count" className="space-y-6">
            <Card className="bg-gray-800/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Hash className="w-5 h-5 text-blue-500" />
                  COUNT Functions
                </CardTitle>
                <CardDescription>
                  Count the number of rows or non-null values in a dataset
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {getQueriesByType('count').map((query) => (
                    <AggregateCard key={query.id} query={query} />
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="avg" className="space-y-6">
            <Card className="bg-gray-800/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-green-500" />
                  AVG Functions
                </CardTitle>
                <CardDescription>
                  Calculate the average value of numeric columns
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {getQueriesByType('avg').map((query) => (
                    <AggregateCard key={query.id} query={query} />
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sum" className="space-y-6">
            <Card className="bg-gray-800/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="w-5 h-5 text-purple-500" />
                  SUM Functions
                </CardTitle>
                <CardDescription>
                  Calculate the total sum of numeric values
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {getQueriesByType('sum').map((query) => (
                    <AggregateCard key={query.id} query={query} />
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="results" className="space-y-6">
            {selectedQuery && queryResults ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="bg-gray-800/50 border-gray-700">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      {aggregateIcons[selectedQuery.type]}
                      {selectedQuery.name}
                    </CardTitle>
                    <CardDescription>{selectedQuery.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {queryResults.error ? (
                      <div className="text-red-400 bg-red-500/10 p-4 rounded">
                        {queryResults.error}
                      </div>
                    ) : (
                      <ScrollArea className="h-64">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              {queryResults.columns?.map((column: string, index: number) => (
                                <TableHead key={index} className="text-gray-300">
                                  {column}
                                </TableHead>
                              ))}
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {queryResults.data?.map((row: any, index: number) => (
                              <TableRow key={index}>
                                {queryResults.columns?.map((column: string, colIndex: number) => (
                                  <TableCell key={colIndex} className="text-gray-300">
                                    {typeof row[column] === 'number' ? 
                                      row[column].toFixed(2) : 
                                      row[column]?.toString() || 'NULL'
                                    }
                                  </TableCell>
                                ))}
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </ScrollArea>
                    )}
                  </CardContent>
                </Card>

                <Card className="bg-gray-800/50 border-gray-700">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="w-5 h-5" />
                      Data Visualization
                    </CardTitle>
                    <CardDescription>
                      Interactive chart based on query results
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {renderChart()}
                  </CardContent>
                </Card>
              </div>
            ) : (
              <Card className="bg-gray-800/50 border-gray-700">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <BarChart3 className="w-12 h-12 text-gray-500 mb-4" />
                  <h3 className="text-lg font-semibold text-gray-400 mb-2">No Query Executed</h3>
                  <p className="text-gray-500 text-center">
                    Execute an aggregate query to see results and visualizations here
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}