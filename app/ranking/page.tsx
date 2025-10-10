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
  TrendingUp, 
  Trophy, 
  Medal,
  Award,
  Target,
  BarChart3,
  Play,
  RefreshCw,
  Layers,
  Hash,
  ArrowUp,
  ArrowDown
} from 'lucide-react';

interface WindowQuery {
  id: string;
  name: string;
  description: string;
  sql: string;
  type: 'rank' | 'dense_rank' | 'row_number' | 'ntile' | 'lag_lead' | 'aggregate';
  partitionBy?: string;
  orderBy?: string;
  expectedColumns: string[];
}

const windowQueries: WindowQuery[] = [
  {
    id: 'customer_rental_rank',
    name: 'Customer Rental Ranking',
    description: 'Rank customers by total rentals using DENSE_RANK',
    sql: `SELECT 
  c.first_name + ' ' + c.last_name AS customer_name,
  COUNT(r.rental_id) AS total_rentals,
  DENSE_RANK() OVER (ORDER BY COUNT(r.rental_id) DESC) AS rental_rank
FROM customers c
LEFT JOIN rentals r ON c.customer_id = r.customer_id
GROUP BY c.customer_id, c.first_name, c.last_name
ORDER BY rental_rank, customer_name`,
    type: 'dense_rank',
    orderBy: 'total_rentals DESC',
    expectedColumns: ['customer_name', 'total_rentals', 'rental_rank']
  },
  {
    id: 'movie_genre_rank',
    name: 'Movie Ranking by Genre',
    description: 'Rank movies within each genre by rental count',
    sql: `SELECT 
  m.title,
  m.genre,
  COUNT(r.rental_id) AS rental_count,
  RANK() OVER (PARTITION BY m.genre ORDER BY COUNT(r.rental_id) DESC) AS genre_rank,
  DENSE_RANK() OVER (ORDER BY COUNT(r.rental_id) DESC) AS overall_rank
FROM movies m
LEFT JOIN rentals r ON m.movie_id = r.movie_id
GROUP BY m.movie_id, m.title, m.genre
ORDER BY m.genre, genre_rank`,
    type: 'rank',
    partitionBy: 'genre',
    orderBy: 'rental_count DESC',
    expectedColumns: ['title', 'genre', 'rental_count', 'genre_rank', 'overall_rank']
  },
  {
    id: 'payment_row_number',
    name: 'Payment Sequence Numbers',
    description: 'Assign row numbers to payments by customer',
    sql: `SELECT 
  p.payment_id,
  c.first_name + ' ' + c.last_name AS customer_name,
  p.amount,
  p.payment_date,
  ROW_NUMBER() OVER (PARTITION BY c.customer_id ORDER BY p.payment_date) AS payment_sequence
FROM payments p
JOIN customers c ON p.customer_id = c.customer_id
ORDER BY c.customer_id, payment_sequence`,
    type: 'row_number',
    partitionBy: 'customer_id',
    orderBy: 'payment_date',
    expectedColumns: ['payment_id', 'customer_name', 'amount', 'payment_date', 'payment_sequence']
  },
  {
    id: 'revenue_quartiles',
    name: 'Revenue Quartiles',
    description: 'Divide customers into quartiles based on total spending',
    sql: `SELECT 
  c.first_name + ' ' + c.last_name AS customer_name,
  COALESCE(SUM(CAST(p.amount AS FLOAT)), 0) AS total_spent,
  NTILE(4) OVER (ORDER BY COALESCE(SUM(CAST(p.amount AS FLOAT)), 0) DESC) AS spending_quartile
FROM customers c
LEFT JOIN payments p ON c.customer_id = p.customer_id
GROUP BY c.customer_id, c.first_name, c.last_name
ORDER BY total_spent DESC`,
    type: 'ntile',
    orderBy: 'total_spent DESC',
    expectedColumns: ['customer_name', 'total_spent', 'spending_quartile']
  },
  {
    id: 'payment_lag_lead',
    name: 'Payment Trends',
    description: 'Compare current payment with previous and next payments',
    sql: `SELECT 
  p.payment_id,
  c.first_name + ' ' + c.last_name AS customer_name,
  CAST(p.amount AS FLOAT) AS current_amount,
  LAG(CAST(p.amount AS FLOAT), 1) OVER (PARTITION BY c.customer_id ORDER BY p.payment_date) AS previous_amount,
  LEAD(CAST(p.amount AS FLOAT), 1) OVER (PARTITION BY c.customer_id ORDER BY p.payment_date) AS next_amount,
  p.payment_date
FROM payments p
JOIN customers c ON p.customer_id = c.customer_id
ORDER BY c.customer_id, p.payment_date`,
    type: 'lag_lead',
    partitionBy: 'customer_id',
    orderBy: 'payment_date',
    expectedColumns: ['payment_id', 'customer_name', 'current_amount', 'previous_amount', 'next_amount', 'payment_date']
  },
  {
    id: 'running_totals',
    name: 'Running Revenue Totals',
    description: 'Calculate running totals and moving averages',
    sql: `SELECT 
  p.payment_date,
  CAST(p.amount AS FLOAT) AS amount,
  SUM(CAST(p.amount AS FLOAT)) OVER (ORDER BY p.payment_date ROWS UNBOUNDED PRECEDING) AS running_total,
  AVG(CAST(p.amount AS FLOAT)) OVER (ORDER BY p.payment_date ROWS 2 PRECEDING) AS moving_avg_3
FROM payments p
ORDER BY p.payment_date`,
    type: 'aggregate',
    orderBy: 'payment_date',
    expectedColumns: ['payment_date', 'amount', 'running_total', 'moving_avg_3']
  }
];

const windowIcons = {
  rank: <Trophy className="w-5 h-5 text-yellow-500" />,
  dense_rank: <Medal className="w-5 h-5 text-orange-500" />,
  row_number: <Hash className="w-5 h-5 text-blue-500" />,
  ntile: <Layers className="w-5 h-5 text-purple-500" />,
  lag_lead: <ArrowUp className="w-5 h-5 text-green-500" />,
  aggregate: <BarChart3 className="w-5 h-5 text-red-500" />
};

const windowColors = {
  rank: 'bg-yellow-500/10 border-yellow-500/20 hover:bg-yellow-500/20',
  dense_rank: 'bg-orange-500/10 border-orange-500/20 hover:bg-orange-500/20',
  row_number: 'bg-blue-500/10 border-blue-500/20 hover:bg-blue-500/20',
  ntile: 'bg-purple-500/10 border-purple-500/20 hover:bg-purple-500/20',
  lag_lead: 'bg-green-500/10 border-green-500/20 hover:bg-green-500/20',
  aggregate: 'bg-red-500/10 border-red-500/20 hover:bg-red-500/20'
};

const getRankColor = (rank: number, maxRank: number) => {
  const percentage = (maxRank - rank + 1) / maxRank;
  if (percentage >= 0.8) return 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-black';
  if (percentage >= 0.6) return 'bg-gradient-to-r from-orange-400 to-orange-600 text-white';
  if (percentage >= 0.4) return 'bg-gradient-to-r from-blue-400 to-blue-600 text-white';
  if (percentage >= 0.2) return 'bg-gradient-to-r from-green-400 to-green-600 text-white';
  return 'bg-gradient-to-r from-gray-400 to-gray-600 text-white';
};

export default function RankingPage() {
  const { executeQuery } = useContext(DatabaseContext);
  const [selectedQuery, setSelectedQuery] = useState<WindowQuery | null>(null);
  const [queryResults, setQueryResults] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [highlightedRow, setHighlightedRow] = useState<number | null>(null);
  const [animationStep, setAnimationStep] = useState(0);

  const executeWindowQuery = async (query: WindowQuery) => {
    setIsLoading(true);
    setAnimationStep(0);
    try {
      const result = await executeQuery(query.sql);
      setQueryResults(result);
      setSelectedQuery(query);
      
      // Start animation sequence
      if (result.data && result.data.length > 0) {
        animateRows(result.data.length);
      }
    } catch (error) {
      console.error('Error executing query:', error);
      setQueryResults({ error: 'Failed to execute query' });
    } finally {
      setIsLoading(false);
    }
  };

  const animateRows = (totalRows: number) => {
    let step = 0;
    const interval = setInterval(() => {
      setHighlightedRow(step);
      setAnimationStep(step + 1);
      step++;
      
      if (step >= totalRows) {
        clearInterval(interval);
        setTimeout(() => {
          setHighlightedRow(null);
          setAnimationStep(0);
        }, 1000);
      }
    }, 300);
  };

  const getQueriesByType = (type: string) => {
    return windowQueries.filter(query => query.type === type);
  };

  const WindowQueryCard = ({ query }: { query: WindowQuery }) => (
    <Card 
      className={`cursor-pointer transition-all duration-300 border-2 ${
        windowColors[query.type]
      } hover:scale-105 hover:shadow-lg`}
      onClick={() => executeWindowQuery(query)}
    >
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {windowIcons[query.type]}
            <CardTitle className="text-lg">{query.name}</CardTitle>
          </div>
          <Badge variant="outline" className="capitalize">
            {query.type.replace('_', ' ')}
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
            <div className="flex gap-2">
              {query.partitionBy && (
                <Badge variant="secondary" className="text-xs">
                  PARTITION BY {query.partitionBy}
                </Badge>
              )}
              {query.orderBy && (
                <Badge variant="secondary" className="text-xs">
                  ORDER BY {query.orderBy}
                </Badge>
              )}
            </div>
            <Button
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                executeWindowQuery(query);
              }}
              disabled={isLoading}
              className="bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700"
            >
              {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 mr-1" />}
              Execute
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const renderAnimatedTable = () => {
    if (!queryResults?.data || queryResults.error) return null;

    const data = queryResults.data;
    const columns = queryResults.columns;
    
    // Find ranking columns
    const rankColumns = columns.filter((col: string) => 
      col.toLowerCase().includes('rank') || 
      col.toLowerCase().includes('sequence') || 
      col.toLowerCase().includes('quartile')
    );

    return (
      <ScrollArea className="h-96">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((column: string, index: number) => (
                <TableHead key={index} className="text-gray-300 font-semibold">
                  {column}
                  {rankColumns.includes(column) && (
                    <TrendingUp className="w-4 h-4 inline ml-1 text-yellow-500" />
                  )}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row: any, index: number) => {
              const isHighlighted = highlightedRow === index;
              const isAnimated = animationStep > index;
              
              return (
                <TableRow 
                  key={index}
                  className={`transition-all duration-500 ${
                    isHighlighted 
                      ? 'bg-gradient-to-r from-yellow-500/20 to-orange-500/20 scale-105 shadow-lg' 
                      : isAnimated 
                      ? 'bg-gray-800/50' 
                      : 'hover:bg-gray-800/30'
                  }`}
                  style={{
                    transform: isHighlighted ? 'translateX(8px)' : 'translateX(0px)',
                    borderLeft: isHighlighted ? '4px solid #f59e0b' : '4px solid transparent'
                  }}
                >
                  {columns.map((column: string, colIndex: number) => {
                    const value = row[column];
                    const isRankColumn = rankColumns.includes(column);
                    const isNumeric = typeof value === 'number' || !isNaN(parseFloat(value));
                    
                    let cellContent = value?.toString() || 'NULL';
                    if (isNumeric && !isRankColumn) {
                      cellContent = parseFloat(value).toFixed(2);
                    }
                    
                    return (
                      <TableCell 
                        key={colIndex} 
                        className={`text-gray-300 transition-all duration-300 ${
                          isRankColumn && isAnimated
                            ? getRankColor(parseInt(value) || 0, data.length)
                            : ''
                        }`}
                      >
                        {isRankColumn && isAnimated ? (
                          <div className="flex items-center gap-2">
                            <Award className="w-4 h-4" />
                            <span className="font-bold">{cellContent}</span>
                          </div>
                        ) : (
                          cellContent
                        )}
                      </TableCell>
                    );
                  })}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </ScrollArea>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white">
      {/* Header */}
      <div className="border-b border-gray-800 bg-black/50 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-yellow-400 to-orange-600 bg-clip-text text-transparent">
                🏆 Ranking Studio
              </h1>
              <p className="text-gray-400 mt-1">
                Master window functions with animated rankings and row highlighting
              </p>
            </div>
            <Badge variant="outline" className="text-yellow-400 border-yellow-400">
              {windowQueries.length} Functions
            </Badge>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-7 bg-gray-800/50">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="rank">RANK</TabsTrigger>
            <TabsTrigger value="dense_rank">DENSE_RANK</TabsTrigger>
            <TabsTrigger value="row_number">ROW_NUMBER</TabsTrigger>
            <TabsTrigger value="ntile">NTILE</TabsTrigger>
            <TabsTrigger value="lag_lead">LAG/LEAD</TabsTrigger>
            <TabsTrigger value="results">Results</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <Card className="bg-yellow-500/10 border-yellow-500/20">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-yellow-500" />
                    <CardTitle className="text-lg">RANK</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-yellow-400">
                    {getQueriesByType('rank').length}
                  </div>
                  <p className="text-sm text-gray-400">Ranking functions</p>
                </CardContent>
              </Card>

              <Card className="bg-orange-500/10 border-orange-500/20">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Medal className="w-5 h-5 text-orange-500" />
                    <CardTitle className="text-lg">DENSE_RANK</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-orange-400">
                    {getQueriesByType('dense_rank').length}
                  </div>
                  <p className="text-sm text-gray-400">Dense ranking</p>
                </CardContent>
              </Card>

              <Card className="bg-blue-500/10 border-blue-500/20">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Hash className="w-5 h-5 text-blue-500" />
                    <CardTitle className="text-lg">ROW_NUMBER</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-400">
                    {getQueriesByType('row_number').length}
                  </div>
                  <p className="text-sm text-gray-400">Row numbering</p>
                </CardContent>
              </Card>
            </div>

            <Card className="bg-gray-800/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  All Window Functions
                </CardTitle>
                <CardDescription>
                  Click on any function to execute and see animated rankings
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {windowQueries.map((query) => (
                    <WindowQueryCard key={query.id} query={query} />
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="rank" className="space-y-6">
            <Card className="bg-gray-800/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-yellow-500" />
                  RANK Functions
                </CardTitle>
                <CardDescription>
                  Assign ranks with gaps for tied values
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {getQueriesByType('rank').map((query) => (
                    <WindowQueryCard key={query.id} query={query} />
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="dense_rank" className="space-y-6">
            <Card className="bg-gray-800/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Medal className="w-5 h-5 text-orange-500" />
                  DENSE_RANK Functions
                </CardTitle>
                <CardDescription>
                  Assign ranks without gaps for tied values
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {getQueriesByType('dense_rank').map((query) => (
                    <WindowQueryCard key={query.id} query={query} />
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="row_number" className="space-y-6">
            <Card className="bg-gray-800/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Hash className="w-5 h-5 text-blue-500" />
                  ROW_NUMBER Functions
                </CardTitle>
                <CardDescription>
                  Assign unique sequential numbers to rows
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {getQueriesByType('row_number').map((query) => (
                    <WindowQueryCard key={query.id} query={query} />
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="ntile" className="space-y-6">
            <Card className="bg-gray-800/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Layers className="w-5 h-5 text-purple-500" />
                  NTILE Functions
                </CardTitle>
                <CardDescription>
                  Divide rows into specified number of groups
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {getQueriesByType('ntile').map((query) => (
                    <WindowQueryCard key={query.id} query={query} />
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="lag_lead" className="space-y-6">
            <Card className="bg-gray-800/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ArrowUp className="w-5 h-5 text-green-500" />
                  LAG/LEAD Functions
                </CardTitle>
                <CardDescription>
                  Access previous and next row values
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {getQueriesByType('lag_lead').map((query) => (
                    <WindowQueryCard key={query.id} query={query} />
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="results" className="space-y-6">
            {selectedQuery && queryResults ? (
              <div className="space-y-6">
                <Card className="bg-gray-800/50 border-gray-700">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      {windowIcons[selectedQuery.type]}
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
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <h4 className="font-semibold">Animated Results</h4>
                          <div className="flex items-center gap-2">
                            {animationStep > 0 && (
                              <Badge variant="outline" className="text-yellow-400 border-yellow-400">
                                Step {animationStep} / {queryResults.data?.length || 0}
                              </Badge>
                            )}
                            <Button
                              size="sm"
                              onClick={() => executeWindowQuery(selectedQuery)}
                              className="bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700"
                            >
                              <RefreshCw className="w-4 h-4 mr-1" />
                              Replay Animation
                            </Button>
                          </div>
                        </div>
                        {renderAnimatedTable()}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            ) : (
              <Card className="bg-gray-800/50 border-gray-700">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <TrendingUp className="w-12 h-12 text-gray-500 mb-4" />
                  <h3 className="text-lg font-semibold text-gray-400 mb-2">No Query Executed</h3>
                  <p className="text-gray-500 text-center">
                    Execute a window function to see animated rankings and results here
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