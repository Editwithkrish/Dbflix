'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  Key, 
  Link, 
  Shield, 
  CheckCircle, 
  AlertTriangle,
  Database,
  ArrowRight,
  Info
} from 'lucide-react';

interface Constraint {
  id: string;
  name: string;
  type: 'primary' | 'foreign' | 'unique' | 'check';
  table: string;
  columns: string[];
  description: string;
  referencedTable?: string;
  referencedColumns?: string[];
  checkCondition?: string;
  isViolated?: boolean;
}

const sampleConstraints: Constraint[] = [
  {
    id: 'pk_customers',
    name: 'PK_Customers',
    type: 'primary',
    table: 'customers',
    columns: ['customer_id'],
    description: 'Primary key ensuring each customer has a unique identifier'
  },
  {
    id: 'pk_movies',
    name: 'PK_Movies',
    type: 'primary',
    table: 'movies',
    columns: ['movie_id'],
    description: 'Primary key ensuring each movie has a unique identifier'
  },
  {
    id: 'fk_rentals_customer',
    name: 'FK_Rentals_Customer',
    type: 'foreign',
    table: 'rentals',
    columns: ['customer_id'],
    referencedTable: 'customers',
    referencedColumns: ['customer_id'],
    description: 'Foreign key linking rentals to customers'
  },
  {
    id: 'fk_rentals_movie',
    name: 'FK_Rentals_Movie',
    type: 'foreign',
    table: 'rentals',
    columns: ['movie_id'],
    referencedTable: 'movies',
    referencedColumns: ['movie_id'],
    description: 'Foreign key linking rentals to movies'
  },
  {
    id: 'uk_customer_email',
    name: 'UK_Customer_Email',
    type: 'unique',
    table: 'customers',
    columns: ['email'],
    description: 'Unique constraint ensuring no duplicate email addresses'
  },
  {
    id: 'chk_rental_dates',
    name: 'CHK_Rental_Dates',
    type: 'check',
    table: 'rentals',
    columns: ['rental_date', 'return_date'],
    checkCondition: 'return_date >= rental_date',
    description: 'Check constraint ensuring return date is not before rental date'
  },
  {
    id: 'chk_movie_rating',
    name: 'CHK_Movie_Rating',
    type: 'check',
    table: 'movies',
    columns: ['rating'],
    checkCondition: "rating IN ('G', 'PG', 'PG-13', 'R', 'NC-17')",
    description: 'Check constraint ensuring valid movie ratings'
  }
];

const constraintIcons = {
  primary: <Key className="w-5 h-5 text-yellow-500" />,
  foreign: <Link className="w-5 h-5 text-blue-500" />,
  unique: <Shield className="w-5 h-5 text-green-500" />,
  check: <CheckCircle className="w-5 h-5 text-purple-500" />
};

const constraintColors = {
  primary: 'bg-yellow-500/10 border-yellow-500/20 hover:bg-yellow-500/20',
  foreign: 'bg-blue-500/10 border-blue-500/20 hover:bg-blue-500/20',
  unique: 'bg-green-500/10 border-green-500/20 hover:bg-green-500/20',
  check: 'bg-purple-500/10 border-purple-500/20 hover:bg-purple-500/20'
};

export default function ConstraintsPage() {
  const [selectedConstraint, setSelectedConstraint] = useState<Constraint | null>(null);
  const [hoveredConstraint, setHoveredConstraint] = useState<string | null>(null);

  const getConstraintsByType = (type: string) => {
    return sampleConstraints.filter(constraint => constraint.type === type);
  };

  const ConstraintCard = ({ constraint }: { constraint: Constraint }) => (
    <Card 
      className={`cursor-pointer transition-all duration-300 border-2 ${
        constraintColors[constraint.type]
      } ${
        hoveredConstraint === constraint.id ? 'scale-105 shadow-lg' : ''
      }`}
      onMouseEnter={() => setHoveredConstraint(constraint.id)}
      onMouseLeave={() => setHoveredConstraint(null)}
      onClick={() => setSelectedConstraint(constraint)}
    >
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {constraintIcons[constraint.type]}
            <CardTitle className="text-lg">{constraint.name}</CardTitle>
          </div>
          <Badge variant="outline" className="capitalize">
            {constraint.type}
          </Badge>
        </div>
        <CardDescription className="text-sm">
          {constraint.description}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <Database className="w-4 h-4 text-gray-500" />
            <span className="font-medium">{constraint.table}</span>
            <span className="text-gray-500">({constraint.columns.join(', ')})</span>
          </div>
          {constraint.type === 'foreign' && constraint.referencedTable && (
            <div className="flex items-center gap-2 text-sm text-blue-600">
              <ArrowRight className="w-4 h-4" />
              <span>{constraint.referencedTable} ({constraint.referencedColumns?.join(', ')})</span>
            </div>
          )}
          {constraint.type === 'check' && constraint.checkCondition && (
            <div className="text-sm text-purple-600 font-mono bg-purple-50 p-2 rounded">
              {constraint.checkCondition}
            </div>
          )}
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
                🔐 Constraints Theater
              </h1>
              <p className="text-gray-400 mt-1">
                Explore database constraints with interactive hover effects
              </p>
            </div>
            <Badge variant="outline" className="text-green-400 border-green-400">
              Interactive Mode
            </Badge>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 bg-gray-800/50">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="primary">Primary Keys</TabsTrigger>
            <TabsTrigger value="foreign">Foreign Keys</TabsTrigger>
            <TabsTrigger value="unique">Unique</TabsTrigger>
            <TabsTrigger value="check">Check</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="bg-yellow-500/10 border-yellow-500/20">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Key className="w-5 h-5 text-yellow-500" />
                    <CardTitle className="text-lg">Primary Keys</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-yellow-400">
                    {getConstraintsByType('primary').length}
                  </div>
                  <p className="text-sm text-gray-400">Unique identifiers</p>
                </CardContent>
              </Card>

              <Card className="bg-blue-500/10 border-blue-500/20">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Link className="w-5 h-5 text-blue-500" />
                    <CardTitle className="text-lg">Foreign Keys</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-400">
                    {getConstraintsByType('foreign').length}
                  </div>
                  <p className="text-sm text-gray-400">Referential integrity</p>
                </CardContent>
              </Card>

              <Card className="bg-green-500/10 border-green-500/20">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Shield className="w-5 h-5 text-green-500" />
                    <CardTitle className="text-lg">Unique</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-400">
                    {getConstraintsByType('unique').length}
                  </div>
                  <p className="text-sm text-gray-400">No duplicates</p>
                </CardContent>
              </Card>

              <Card className="bg-purple-500/10 border-purple-500/20">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-purple-500" />
                    <CardTitle className="text-lg">Check</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-purple-400">
                    {getConstraintsByType('check').length}
                  </div>
                  <p className="text-sm text-gray-400">Data validation</p>
                </CardContent>
              </Card>
            </div>

            <Card className="bg-gray-800/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Info className="w-5 h-5" />
                  All Constraints
                </CardTitle>
                <CardDescription>
                  Click on any constraint to view detailed information
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {sampleConstraints.map((constraint) => (
                    <ConstraintCard key={constraint.id} constraint={constraint} />
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="primary" className="space-y-6">
            <Card className="bg-gray-800/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Key className="w-5 h-5 text-yellow-500" />
                  Primary Key Constraints
                </CardTitle>
                <CardDescription>
                  Primary keys ensure each row in a table is uniquely identifiable
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {getConstraintsByType('primary').map((constraint) => (
                    <ConstraintCard key={constraint.id} constraint={constraint} />
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="foreign" className="space-y-6">
            <Card className="bg-gray-800/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Link className="w-5 h-5 text-blue-500" />
                  Foreign Key Constraints
                </CardTitle>
                <CardDescription>
                  Foreign keys maintain referential integrity between tables
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {getConstraintsByType('foreign').map((constraint) => (
                    <ConstraintCard key={constraint.id} constraint={constraint} />
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="unique" className="space-y-6">
            <Card className="bg-gray-800/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-green-500" />
                  Unique Constraints
                </CardTitle>
                <CardDescription>
                  Unique constraints prevent duplicate values in specified columns
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {getConstraintsByType('unique').map((constraint) => (
                    <ConstraintCard key={constraint.id} constraint={constraint} />
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="check" className="space-y-6">
            <Card className="bg-gray-800/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-purple-500" />
                  Check Constraints
                </CardTitle>
                <CardDescription>
                  Check constraints validate data based on specified conditions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {getConstraintsByType('check').map((constraint) => (
                    <ConstraintCard key={constraint.id} constraint={constraint} />
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Constraint Detail Modal */}
        {selectedConstraint && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-2xl bg-gray-900 border-gray-700">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {constraintIcons[selectedConstraint.type]}
                    <CardTitle className="text-xl">{selectedConstraint.name}</CardTitle>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => setSelectedConstraint(null)}
                  >
                    ✕
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">Description</h4>
                  <p className="text-gray-300">{selectedConstraint.description}</p>
                </div>
                
                <Separator className="bg-gray-700" />
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold mb-2">Table</h4>
                    <p className="text-gray-300">{selectedConstraint.table}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Columns</h4>
                    <p className="text-gray-300">{selectedConstraint.columns.join(', ')}</p>
                  </div>
                </div>
                
                {selectedConstraint.type === 'foreign' && (
                  <div>
                    <h4 className="font-semibold mb-2">References</h4>
                    <p className="text-blue-400">
                      {selectedConstraint.referencedTable} ({selectedConstraint.referencedColumns?.join(', ')})
                    </p>
                  </div>
                )}
                
                {selectedConstraint.type === 'check' && selectedConstraint.checkCondition && (
                  <div>
                    <h4 className="font-semibold mb-2">Condition</h4>
                    <div className="bg-gray-800 p-3 rounded font-mono text-sm">
                      {selectedConstraint.checkCondition}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}