'use client';

import { useState, useContext } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { DatabaseContext } from '@/contexts/DatabaseContext';
import { 
  Eye, 
  Plus, 
  Play, 
  Trash2, 
  Edit3,
  Database,
  Code,
  Save,
  X,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

interface ViewDefinition {
  id: string;
  name: string;
  description: string;
  sql: string;
  createdAt: string;
  isActive: boolean;
}

const sampleViews: ViewDefinition[] = [
  {
    id: 'active_rentals',
    name: 'Active Rentals',
    description: 'Shows all currently active movie rentals with customer and movie details',
    sql: `SELECT 
  r.rental_id,
  c.first_name + ' ' + c.last_name AS customer_name,
  m.title AS movie_title,
  r.rental_date,
  r.return_date
FROM rentals r
JOIN customers c ON r.customer_id = c.customer_id
JOIN movies m ON r.movie_id = m.movie_id
WHERE r.return_date IS NULL`,
    createdAt: '2024-01-15',
    isActive: true
  },
  {
    id: 'customer_stats',
    name: 'Customer Statistics',
    description: 'Aggregated statistics for each customer including total rentals and payments',
    sql: `SELECT 
  c.customer_id,
  c.first_name + ' ' + c.last_name AS customer_name,
  COUNT(r.rental_id) AS total_rentals,
  COALESCE(SUM(p.amount), 0) AS total_paid
FROM customers c
LEFT JOIN rentals r ON c.customer_id = r.customer_id
LEFT JOIN payments p ON r.rental_id = p.rental_id
GROUP BY c.customer_id, c.first_name, c.last_name`,
    createdAt: '2024-01-14',
    isActive: true
  },
  {
    id: 'popular_movies',
    name: 'Popular Movies',
    description: 'Movies ranked by rental frequency',
    sql: `SELECT 
  m.movie_id,
  m.title,
  m.genre,
  COUNT(r.rental_id) AS rental_count,
  AVG(CAST(p.amount AS FLOAT)) AS avg_rental_price
FROM movies m
LEFT JOIN rentals r ON m.movie_id = r.movie_id
LEFT JOIN payments p ON r.rental_id = p.rental_id
GROUP BY m.movie_id, m.title, m.genre
ORDER BY rental_count DESC`,
    createdAt: '2024-01-13',
    isActive: true
  }
];

export default function ViewsPage() {
  const { executeQuery } = useContext(DatabaseContext);
  const [views, setViews] = useState<ViewDefinition[]>(sampleViews);
  const [selectedView, setSelectedView] = useState<ViewDefinition | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [viewResults, setViewResults] = useState<any>(null);
  const [newView, setNewView] = useState({
    name: '',
    description: '',
    sql: ''
  });

  const executeView = async (view: ViewDefinition) => {
    try {
      const result = await executeQuery(view.sql);
      setViewResults(result);
      setSelectedView(view);
    } catch (error) {
      console.error('Error executing view:', error);
      setViewResults({ error: 'Failed to execute view' });
    }
  };

  const createView = () => {
    if (!newView.name || !newView.sql) return;
    
    const view: ViewDefinition = {
      id: newView.name.toLowerCase().replace(/\s+/g, '_'),
      name: newView.name,
      description: newView.description,
      sql: newView.sql,
      createdAt: new Date().toISOString().split('T')[0],
      isActive: true
    };
    
    setViews([...views, view]);
    setNewView({ name: '', description: '', sql: '' });
    setIsCreating(false);
  };

  const deleteView = (viewId: string) => {
    setViews(views.filter(v => v.id !== viewId));
    if (selectedView?.id === viewId) {
      setSelectedView(null);
      setViewResults(null);
    }
  };

  const ViewCard = ({ view }: { view: ViewDefinition }) => (
    <Card className="cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-lg bg-gray-800/50 border-gray-700 hover:border-teal-500/50">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Eye className="w-5 h-5 text-teal-500" />
            <CardTitle className="text-lg">{view.name}</CardTitle>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={view.isActive ? "default" : "secondary"} className="text-xs">
              {view.isActive ? 'Active' : 'Inactive'}
            </Badge>
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                deleteView(view.id);
              }}
              className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
        <CardDescription className="text-sm text-gray-400">
          {view.description}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="bg-gray-900/50 p-3 rounded text-sm font-mono text-gray-300 max-h-20 overflow-hidden">
            {view.sql}
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">Created: {view.createdAt}</span>
            <Button
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                executeView(view);
              }}
              className="bg-teal-600 hover:bg-teal-700"
            >
              <Play className="w-4 h-4 mr-1" />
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
                👁️ Views Gallery
              </h1>
              <p className="text-gray-400 mt-1">
                Create and manage SQL views like movie collections
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="text-teal-400 border-teal-400">
                {views.length} Views
              </Badge>
              <Button
                onClick={() => setIsCreating(true)}
                className="bg-teal-600 hover:bg-teal-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create View
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <Tabs defaultValue="gallery" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-gray-800/50">
            <TabsTrigger value="gallery">Views Gallery</TabsTrigger>
            <TabsTrigger value="results">Query Results</TabsTrigger>
            <TabsTrigger value="sql">SQL Editor</TabsTrigger>
          </TabsList>

          <TabsContent value="gallery" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {views.map((view) => (
                <ViewCard key={view.id} view={view} />
              ))}
            </div>

            {views.length === 0 && (
              <Card className="bg-gray-800/50 border-gray-700">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Eye className="w-12 h-12 text-gray-500 mb-4" />
                  <h3 className="text-lg font-semibold text-gray-400 mb-2">No Views Created</h3>
                  <p className="text-gray-500 text-center mb-4">
                    Create your first view to start organizing your data queries
                  </p>
                  <Button
                    onClick={() => setIsCreating(true)}
                    className="bg-teal-600 hover:bg-teal-700"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Create First View
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="results" className="space-y-6">
            {selectedView && viewResults ? (
              <Card className="bg-gray-800/50 border-gray-700">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Eye className="w-5 h-5 text-teal-500" />
                        {selectedView.name} Results
                      </CardTitle>
                      <CardDescription>{selectedView.description}</CardDescription>
                    </div>
                    <Badge variant="outline" className="text-green-400 border-green-400">
                      {viewResults.data?.length || 0} rows
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {viewResults.error ? (
                    <div className="flex items-center gap-2 text-red-400 bg-red-500/10 p-4 rounded">
                      <AlertCircle className="w-5 h-5" />
                      <span>{viewResults.error}</span>
                    </div>
                  ) : (
                    <ScrollArea className="h-96">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            {viewResults.columns?.map((column: string, index: number) => (
                              <TableHead key={index} className="text-gray-300">
                                {column}
                              </TableHead>
                            ))}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {viewResults.data?.map((row: any, index: number) => (
                            <TableRow key={index}>
                              {viewResults.columns?.map((column: string, colIndex: number) => (
                                <TableCell key={colIndex} className="text-gray-300">
                                  {row[column]?.toString() || 'NULL'}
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
            ) : (
              <Card className="bg-gray-800/50 border-gray-700">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Database className="w-12 h-12 text-gray-500 mb-4" />
                  <h3 className="text-lg font-semibold text-gray-400 mb-2">No View Selected</h3>
                  <p className="text-gray-500 text-center">
                    Execute a view from the gallery to see its results here
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="sql" className="space-y-6">
            <Card className="bg-gray-800/50 border-gray-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Code className="w-5 h-5 text-teal-500" />
                  SQL View Editor
                </CardTitle>
                <CardDescription>
                  Write custom SQL queries to create new views
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="view-name">View Name</Label>
                    <Input
                      id="view-name"
                      placeholder="Enter view name"
                      value={newView.name}
                      onChange={(e) => setNewView({ ...newView, name: e.target.value })}
                      className="bg-gray-900/50 border-gray-600"
                    />
                  </div>
                  <div>
                    <Label htmlFor="view-description">Description</Label>
                    <Input
                      id="view-description"
                      placeholder="Enter view description"
                      value={newView.description}
                      onChange={(e) => setNewView({ ...newView, description: e.target.value })}
                      className="bg-gray-900/50 border-gray-600"
                    />
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="view-sql">SQL Query</Label>
                  <Textarea
                    id="view-sql"
                    placeholder="SELECT * FROM..."
                    value={newView.sql}
                    onChange={(e) => setNewView({ ...newView, sql: e.target.value })}
                    className="bg-gray-900/50 border-gray-600 font-mono h-48"
                  />
                </div>
                
                <div className="flex items-center gap-3">
                  <Button
                    onClick={createView}
                    disabled={!newView.name || !newView.sql}
                    className="bg-teal-600 hover:bg-teal-700"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    Create View
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setNewView({ name: '', description: '', sql: '' })}
                  >
                    Clear
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Create View Modal */}
        {isCreating && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-2xl bg-gray-900 border-gray-700">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Plus className="w-5 h-5 text-teal-500" />
                    Create New View
                  </CardTitle>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => setIsCreating(false)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="modal-view-name">View Name</Label>
                    <Input
                      id="modal-view-name"
                      placeholder="Enter view name"
                      value={newView.name}
                      onChange={(e) => setNewView({ ...newView, name: e.target.value })}
                      className="bg-gray-800 border-gray-600"
                    />
                  </div>
                  <div>
                    <Label htmlFor="modal-view-description">Description</Label>
                    <Input
                      id="modal-view-description"
                      placeholder="Enter view description"
                      value={newView.description}
                      onChange={(e) => setNewView({ ...newView, description: e.target.value })}
                      className="bg-gray-800 border-gray-600"
                    />
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="modal-view-sql">SQL Query</Label>
                  <Textarea
                    id="modal-view-sql"
                    placeholder="SELECT * FROM..."
                    value={newView.sql}
                    onChange={(e) => setNewView({ ...newView, sql: e.target.value })}
                    className="bg-gray-800 border-gray-600 font-mono h-48"
                  />
                </div>
                
                <div className="flex items-center gap-3 pt-4">
                  <Button
                    onClick={createView}
                    disabled={!newView.name || !newView.sql}
                    className="bg-teal-600 hover:bg-teal-700"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    Create View
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setNewView({ name: '', description: '', sql: '' });
                      setIsCreating(false);
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}