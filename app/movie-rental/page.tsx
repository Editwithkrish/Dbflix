'use client';

import { useState, useEffect } from 'react';
import { useDatabase } from '@/contexts/DatabaseContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Database, 
  Table as TableIcon, 
  Users, 
  Film, 
  CreditCard, 
  Calendar,
  Key,
  Link as LinkIcon,
  Eye,
  ArrowLeft,
  Zap,
  BarChart3
} from 'lucide-react';
import Link from 'next/link';

interface TableInfo {
  name: string;
  icon: React.ReactNode;
  color: string;
  description: string;
}

const tables: TableInfo[] = [
  {
    name: 'customers',
    icon: <Users className="w-5 h-5" />,
    color: 'bg-blue-500',
    description: 'Customer information and registration details'
  },
  {
    name: 'movies',
    icon: <Film className="w-5 h-5" />,
    color: 'bg-red-500',
    description: 'Movie catalog with titles, genres, and pricing'
  },
  {
    name: 'rentals',
    icon: <Calendar className="w-5 h-5" />,
    color: 'bg-green-500',
    description: 'Rental transactions and return status'
  },
  {
    name: 'payments',
    icon: <CreditCard className="w-5 h-5" />,
    color: 'bg-purple-500',
    description: 'Payment records and transaction history'
  }
];

export default function MovieRentalPage() {
  const { getAllSchemas, getTableData, isLoading } = useDatabase();
  const [selectedTable, setSelectedTable] = useState<string>('customers');
  const [schemas, setSchemas] = useState<Record<string, any>>({});
  const [tableData, setTableData] = useState<Record<string, any[]>>({});

  useEffect(() => {
    if (!isLoading) {
      const allSchemas = getAllSchemas();
      setSchemas(allSchemas);
      
      // Load data for all tables
      const data: Record<string, any[]> = {};
      tables.forEach(table => {
        data[table.name] = getTableData(table.name);
      });
      setTableData(data);
    }
  }, [isLoading, getAllSchemas, getTableData]);

  const getConstraintBadge = (constraint: any) => {
    const colors = {
      'CHECK': 'bg-orange-100 text-orange-800',
      'UNIQUE': 'bg-blue-100 text-blue-800',
      'NOT_NULL': 'bg-gray-100 text-gray-800'
    };
    return colors[constraint.type as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const renderERDiagram = () => {
    return (
      <div className="p-8 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg">
        <h3 className="text-2xl font-bold mb-6 text-center text-gray-800">
          Movie Rental System - Entity Relationship Diagram
        </h3>
        
        <div className="grid grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Customers Entity */}
          <div className="relative">
            <Card className="border-2 border-blue-500 shadow-lg">
              <CardHeader className="bg-blue-500 text-white">
                <div className="flex items-center space-x-2">
                  <Users className="w-6 h-6" />
                  <CardTitle>CUSTOMERS</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-4">
                <div className="space-y-2 text-sm">
                  <div className="flex items-center space-x-2">
                    <Key className="w-4 h-4 text-yellow-500" />
                    <span className="font-semibold">customer_id</span>
                  </div>
                  <div>first_name</div>
                  <div>last_name</div>
                  <div>email</div>
                  <div>phone</div>
                  <div>address</div>
                  <div>registration_date</div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Movies Entity */}
          <div className="relative">
            <Card className="border-2 border-red-500 shadow-lg">
              <CardHeader className="bg-red-500 text-white">
                <div className="flex items-center space-x-2">
                  <Film className="w-6 h-6" />
                  <CardTitle>MOVIES</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-4">
                <div className="space-y-2 text-sm">
                  <div className="flex items-center space-x-2">
                    <Key className="w-4 h-4 text-yellow-500" />
                    <span className="font-semibold">movie_id</span>
                  </div>
                  <div>title</div>
                  <div>genre</div>
                  <div>release_year</div>
                  <div>director</div>
                  <div>rating</div>
                  <div>duration_minutes</div>
                  <div>rental_price</div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Rentals Entity */}
          <div className="relative">
            <Card className="border-2 border-green-500 shadow-lg">
              <CardHeader className="bg-green-500 text-white">
                <div className="flex items-center space-x-2">
                  <Calendar className="w-6 h-6" />
                  <CardTitle>RENTALS</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-4">
                <div className="space-y-2 text-sm">
                  <div className="flex items-center space-x-2">
                    <Key className="w-4 h-4 text-yellow-500" />
                    <span className="font-semibold">rental_id</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <LinkIcon className="w-4 h-4 text-blue-500" />
                    <span>customer_id</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <LinkIcon className="w-4 h-4 text-red-500" />
                    <span>movie_id</span>
                  </div>
                  <div>rental_date</div>
                  <div>return_date</div>
                  <div>due_date</div>
                  <div>status</div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Payments Entity */}
          <div className="relative">
            <Card className="border-2 border-purple-500 shadow-lg">
              <CardHeader className="bg-purple-500 text-white">
                <div className="flex items-center space-x-2">
                  <CreditCard className="w-6 h-6" />
                  <CardTitle>PAYMENTS</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-4">
                <div className="space-y-2 text-sm">
                  <div className="flex items-center space-x-2">
                    <Key className="w-4 h-4 text-yellow-500" />
                    <span className="font-semibold">payment_id</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <LinkIcon className="w-4 h-4 text-green-500" />
                    <span>rental_id</span>
                  </div>
                  <div>amount</div>
                  <div>payment_date</div>
                  <div>payment_method</div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Relationship Lines */}
        <div className="mt-8 text-center">
          <div className="inline-flex items-center space-x-4 bg-white p-4 rounded-lg shadow">
            <div className="flex items-center space-x-2">
              <Key className="w-4 h-4 text-yellow-500" />
              <span className="text-sm">Primary Key</span>
            </div>
            <div className="flex items-center space-x-2">
              <LinkIcon className="w-4 h-4 text-gray-500" />
              <span className="text-sm">Foreign Key</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderTableSchema = (tableName: string) => {
    const schema = schemas[tableName];
    if (!schema) return null;

    return (
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            {tables.find(t => t.name === tableName)?.icon}
            <CardTitle className="capitalize">{tableName} Schema</CardTitle>
          </div>
          <CardDescription>
            {tables.find(t => t.name === tableName)?.description}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Columns */}
            <div>
              <h4 className="font-semibold mb-3 flex items-center space-x-2">
                <Database className="w-4 h-4" />
                <span>Columns</span>
              </h4>
              <div className="space-y-2">
                {schema.columns.map((column: any, index: number) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center space-x-2">
                        {schema.primaryKey.includes(column.name) && (
                          <Key className="w-4 h-4 text-yellow-500" title="Primary Key" />
                        )}
                        {schema.foreignKeys.some((fk: any) => fk.column === column.name) && (
                          <LinkIcon className="w-4 h-4 text-blue-500" title="Foreign Key" />
                        )}
                        <span className="font-medium">{column.name}</span>
                      </div>
                      <Badge variant="outline">{column.type}</Badge>
                      {column.autoIncrement && (
                        <Badge className="bg-green-100 text-green-800">AUTO_INCREMENT</Badge>
                      )}
                      {column.unique && (
                        <Badge className="bg-blue-100 text-blue-800">UNIQUE</Badge>
                      )}
                      {!column.nullable && (
                        <Badge className="bg-red-100 text-red-800">NOT NULL</Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Constraints */}
            {schema.constraints && schema.constraints.length > 0 && (
              <div>
                <h4 className="font-semibold mb-3">Constraints</h4>
                <div className="space-y-2">
                  {schema.constraints.map((constraint: any, index: number) => (
                    <div key={index} className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-2 mb-1">
                        <Badge className={getConstraintBadge(constraint)}>
                          {constraint.type}
                        </Badge>
                        <span className="font-medium">{constraint.name}</span>
                      </div>
                      <div className="text-sm text-gray-600">
                        Columns: {constraint.columns.join(', ')}
                        {constraint.condition && (
                          <div className="mt-1 font-mono text-xs bg-white p-2 rounded">
                            {constraint.condition}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Foreign Keys */}
            {schema.foreignKeys && schema.foreignKeys.length > 0 && (
              <div>
                <h4 className="font-semibold mb-3">Foreign Key Relationships</h4>
                <div className="space-y-2">
                  {schema.foreignKeys.map((fk: any, index: number) => (
                    <div key={index} className="p-3 bg-blue-50 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <LinkIcon className="w-4 h-4 text-blue-500" />
                        <span className="font-medium">{fk.column}</span>
                        <span className="text-gray-500">→</span>
                        <span className="font-medium">{fk.referencedTable}.{fk.referencedColumn}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  const renderTableData = (tableName: string) => {
    const data = tableData[tableName] || [];
    const schema = schemas[tableName];
    
    if (!data.length || !schema) {
      return (
        <Card>
          <CardContent className="p-8 text-center">
            <Database className="w-12 h-12 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-500">No data available for {tableName}</p>
          </CardContent>
        </Card>
      );
    }

    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {tables.find(t => t.name === tableName)?.icon}
              <CardTitle className="capitalize">{tableName} Data</CardTitle>
              <Badge variant="secondary">{data.length} rows</Badge>
            </div>
            <Button variant="outline" size="sm">
              <Eye className="w-4 h-4 mr-2" />
              View All
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-96">
            <Table>
              <TableHeader>
                <TableRow>
                  {schema.columns.map((column: any) => (
                    <TableHead key={column.name} className="font-semibold">
                      <div className="flex items-center space-x-1">
                        {schema.primaryKey.includes(column.name) && (
                          <Key className="w-3 h-3 text-yellow-500" />
                        )}
                        {schema.foreignKeys.some((fk: any) => fk.column === column.name) && (
                          <LinkIcon className="w-3 h-3 text-blue-500" />
                        )}
                        <span>{column.name}</span>
                      </div>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.slice(0, 10).map((row, index) => (
                  <TableRow key={index}>
                    {schema.columns.map((column: any) => (
                      <TableCell key={column.name}>
                        {row[column.name] || '-'}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
          {data.length > 10 && (
            <div className="mt-4 text-center text-sm text-gray-500">
              Showing 10 of {data.length} rows
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading database...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      {/* Header */}
      <header className="px-8 py-6 border-b border-gray-800">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center space-x-4">
            <Link href="/">
              <Button variant="ghost" size="sm" className="text-white hover:text-red-400">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
            <div className="flex items-center space-x-2">
              <Film className="w-8 h-8 text-red-500" />
              <h1 className="text-2xl font-bold text-white">Movie Rental Database</h1>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" className="text-white border-gray-600">
              <Zap className="w-4 h-4 mr-2" />
              Quick Query
            </Button>
            <Button variant="outline" size="sm" className="text-white border-gray-600">
              <BarChart3 className="w-4 h-4 mr-2" />
              Analytics
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-8 py-8">
        <div className="max-w-7xl mx-auto">
          <Tabs defaultValue="er-diagram" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4 bg-gray-800 border-gray-700">
              <TabsTrigger value="er-diagram" className="text-white data-[state=active]:bg-red-600">
                ER Diagram
              </TabsTrigger>
              <TabsTrigger value="schema" className="text-white data-[state=active]:bg-red-600">
                Schema Explorer
              </TabsTrigger>
              <TabsTrigger value="data" className="text-white data-[state=active]:bg-red-600">
                Data Viewer
              </TabsTrigger>
              <TabsTrigger value="relationships" className="text-white data-[state=active]:bg-red-600">
                Relationships
              </TabsTrigger>
            </TabsList>

            <TabsContent value="er-diagram">
              {renderERDiagram()}
            </TabsContent>

            <TabsContent value="schema">
              <div className="space-y-6">
                <div className="grid grid-cols-4 gap-4">
                  {tables.map((table) => (
                    <Button
                      key={table.name}
                      variant={selectedTable === table.name ? "default" : "outline"}
                      className={`h-auto p-4 flex-col space-y-2 ${
                        selectedTable === table.name 
                          ? 'bg-red-600 hover:bg-red-700 text-white' 
                          : 'text-white border-gray-600 hover:bg-gray-800'
                      }`}
                      onClick={() => setSelectedTable(table.name)}
                    >
                      <div className={`p-2 rounded-full ${table.color} text-white`}>
                        {table.icon}
                      </div>
                      <span className="capitalize font-medium">{table.name}</span>
                    </Button>
                  ))}
                </div>
                {renderTableSchema(selectedTable)}
              </div>
            </TabsContent>

            <TabsContent value="data">
              <div className="space-y-6">
                <div className="grid grid-cols-4 gap-4">
                  {tables.map((table) => (
                    <Button
                      key={table.name}
                      variant={selectedTable === table.name ? "default" : "outline"}
                      className={`h-auto p-4 flex-col space-y-2 ${
                        selectedTable === table.name 
                          ? 'bg-red-600 hover:bg-red-700 text-white' 
                          : 'text-white border-gray-600 hover:bg-gray-800'
                      }`}
                      onClick={() => setSelectedTable(table.name)}
                    >
                      <div className={`p-2 rounded-full ${table.color} text-white`}>
                        {table.icon}
                      </div>
                      <span className="capitalize font-medium">{table.name}</span>
                      <Badge variant="secondary" className="text-xs">
                        {tableData[table.name]?.length || 0} rows
                      </Badge>
                    </Button>
                  ))}
                </div>
                {renderTableData(selectedTable)}
              </div>
            </TabsContent>

            <TabsContent value="relationships">
              <Card>
                <CardHeader>
                  <CardTitle>Database Relationships</CardTitle>
                  <CardDescription>
                    Foreign key relationships between tables in the movie rental system
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <div className="flex items-center space-x-2 mb-2">
                        <Users className="w-5 h-5 text-blue-600" />
                        <span className="font-semibold">Customers</span>
                        <span className="text-gray-500">→</span>
                        <Calendar className="w-5 h-5 text-green-600" />
                        <span className="font-semibold">Rentals</span>
                      </div>
                      <p className="text-sm text-gray-600">
                        One customer can have many rentals (1:N relationship)
                      </p>
                    </div>
                    
                    <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                      <div className="flex items-center space-x-2 mb-2">
                        <Film className="w-5 h-5 text-red-600" />
                        <span className="font-semibold">Movies</span>
                        <span className="text-gray-500">→</span>
                        <Calendar className="w-5 h-5 text-green-600" />
                        <span className="font-semibold">Rentals</span>
                      </div>
                      <p className="text-sm text-gray-600">
                        One movie can be rented many times (1:N relationship)
                      </p>
                    </div>
                    
                    <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                      <div className="flex items-center space-x-2 mb-2">
                        <Calendar className="w-5 h-5 text-green-600" />
                        <span className="font-semibold">Rentals</span>
                        <span className="text-gray-500">→</span>
                        <CreditCard className="w-5 h-5 text-purple-600" />
                        <span className="font-semibold">Payments</span>
                      </div>
                      <p className="text-sm text-gray-600">
                        One rental can have one payment (1:1 relationship)
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}