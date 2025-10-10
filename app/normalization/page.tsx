'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  ArrowRight, 
  Plus, 
  Trash2, 
  Play, 
  RotateCcw,
  ArrowLeft,
  Zap,
  Layers,
  CheckCircle,
  AlertTriangle,
  Split,
  Target,
  BookOpen
} from 'lucide-react';
import Link from 'next/link';

interface Attribute {
  name: string;
  isPrimaryKey?: boolean;
  isForeignKey?: boolean;
}

interface FunctionalDependency {
  id: string;
  left: string[];
  right: string[];
  violatesNF?: string;
}

interface TableSchema {
  id: string;
  name: string;
  attributes: Attribute[];
  primaryKey: string[];
  sampleData: Record<string, any>[];
}

interface NormalizationStep {
  step: string;
  description: string;
  tables: TableSchema[];
  violatingFDs: FunctionalDependency[];
  explanation: string;
  isCompleted: boolean;
}

const SAMPLE_DATA = [
  { StudentID: 'S001', StudentName: 'Alice Johnson', CourseID: 'CS101', CourseName: 'Intro to CS', InstructorID: 'I001', InstructorName: 'Dr. Smith', InstructorOffice: 'Room 201', Grade: 'A' },
  { StudentID: 'S001', StudentName: 'Alice Johnson', CourseID: 'CS102', CourseName: 'Data Structures', InstructorID: 'I002', InstructorName: 'Dr. Brown', InstructorOffice: 'Room 202', Grade: 'B+' },
  { StudentID: 'S002', StudentName: 'Bob Wilson', CourseID: 'CS101', CourseName: 'Intro to CS', InstructorID: 'I001', InstructorName: 'Dr. Smith', InstructorOffice: 'Room 201', Grade: 'B' },
  { StudentID: 'S002', StudentName: 'Bob Wilson', CourseID: 'CS103', CourseName: 'Algorithms', InstructorID: 'I003', InstructorName: 'Dr. Davis', InstructorOffice: 'Room 203', Grade: 'A-' },
  { StudentID: 'S003', StudentName: 'Carol Lee', CourseID: 'CS102', CourseName: 'Data Structures', InstructorID: 'I002', InstructorName: 'Dr. Brown', InstructorOffice: 'Room 202', Grade: 'A' }
];

const INITIAL_SCHEMA: TableSchema = {
  id: 'enrollment',
  name: 'Student_Enrollment',
  attributes: [
    { name: 'StudentID', isPrimaryKey: true },
    { name: 'StudentName' },
    { name: 'CourseID', isPrimaryKey: true },
    { name: 'CourseName' },
    { name: 'InstructorID' },
    { name: 'InstructorName' },
    { name: 'InstructorOffice' },
    { name: 'Grade' }
  ],
  primaryKey: ['StudentID', 'CourseID'],
  sampleData: SAMPLE_DATA
};

const FUNCTIONAL_DEPENDENCIES: FunctionalDependency[] = [
  { id: '1', left: ['StudentID'], right: ['StudentName'], violatesNF: '2NF' },
  { id: '2', left: ['CourseID'], right: ['CourseName'], violatesNF: '2NF' },
  { id: '3', left: ['CourseID'], right: ['InstructorID'], violatesNF: '2NF' },
  { id: '4', left: ['InstructorID'], right: ['InstructorName'], violatesNF: '3NF' },
  { id: '5', left: ['InstructorID'], right: ['InstructorOffice'], violatesNF: '3NF' }
];

export default function NormalizationPage() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [customTable, setCustomTable] = useState<TableSchema>(INITIAL_SCHEMA);
  const [customFDs, setCustomFDs] = useState<FunctionalDependency[]>(FUNCTIONAL_DEPENDENCIES);
  const [activeTab, setActiveTab] = useState('demo');

  const generateNormalizationSteps = (table: TableSchema, fds: FunctionalDependency[]): NormalizationStep[] => {
    const steps: NormalizationStep[] = [];

    // 1NF Step
    steps.push({
      step: '1NF',
      description: 'First Normal Form - Eliminate repeating groups and ensure atomic values',
      tables: [table],
      violatingFDs: [],
      explanation: 'The table is already in 1NF as all attributes contain atomic values and there are no repeating groups.',
      isCompleted: true
    });

    // 2NF Step
    const partialDeps = fds.filter(fd => fd.violatesNF === '2NF');
    if (partialDeps.length > 0) {
      const studentTable: TableSchema = {
        id: 'students',
        name: 'Students',
        attributes: [
          { name: 'StudentID', isPrimaryKey: true },
          { name: 'StudentName' }
        ],
        primaryKey: ['StudentID'],
        sampleData: [
          { StudentID: 'S001', StudentName: 'Alice Johnson' },
          { StudentID: 'S002', StudentName: 'Bob Wilson' },
          { StudentID: 'S003', StudentName: 'Carol Lee' }
        ]
      };

      const courseTable: TableSchema = {
        id: 'courses',
        name: 'Courses',
        attributes: [
          { name: 'CourseID', isPrimaryKey: true },
          { name: 'CourseName' },
          { name: 'InstructorID', isForeignKey: true }
        ],
        primaryKey: ['CourseID'],
        sampleData: [
          { CourseID: 'CS101', CourseName: 'Intro to CS', InstructorID: 'I001' },
          { CourseID: 'CS102', CourseName: 'Data Structures', InstructorID: 'I002' },
          { CourseID: 'CS103', CourseName: 'Algorithms', InstructorID: 'I003' }
        ]
      };

      const enrollmentTable: TableSchema = {
        id: 'enrollment_2nf',
        name: 'Enrollment',
        attributes: [
          { name: 'StudentID', isPrimaryKey: true, isForeignKey: true },
          { name: 'CourseID', isPrimaryKey: true, isForeignKey: true },
          { name: 'Grade' }
        ],
        primaryKey: ['StudentID', 'CourseID'],
        sampleData: [
          { StudentID: 'S001', CourseID: 'CS101', Grade: 'A' },
          { StudentID: 'S001', CourseID: 'CS102', Grade: 'B+' },
          { StudentID: 'S002', CourseID: 'CS101', Grade: 'B' },
          { StudentID: 'S002', CourseID: 'CS103', Grade: 'A-' },
          { StudentID: 'S003', CourseID: 'CS102', Grade: 'A' }
        ]
      };

      steps.push({
        step: '2NF',
        description: 'Second Normal Form - Remove partial dependencies',
        tables: [studentTable, courseTable, enrollmentTable],
        violatingFDs: partialDeps,
        explanation: 'Split the table to eliminate partial dependencies. StudentName depends only on StudentID, and CourseName depends only on CourseID.',
        isCompleted: false
      });
    }

    // 3NF Step
    const transitiveDeps = fds.filter(fd => fd.violatesNF === '3NF');
    if (transitiveDeps.length > 0) {
      const instructorTable: TableSchema = {
        id: 'instructors',
        name: 'Instructors',
        attributes: [
          { name: 'InstructorID', isPrimaryKey: true },
          { name: 'InstructorName' },
          { name: 'InstructorOffice' }
        ],
        primaryKey: ['InstructorID'],
        sampleData: [
          { InstructorID: 'I001', InstructorName: 'Dr. Smith', InstructorOffice: 'Room 201' },
          { InstructorID: 'I002', InstructorName: 'Dr. Brown', InstructorOffice: 'Room 202' },
          { InstructorID: 'I003', InstructorName: 'Dr. Davis', InstructorOffice: 'Room 203' }
        ]
      };

      const updatedCourseTable: TableSchema = {
        id: 'courses_3nf',
        name: 'Courses',
        attributes: [
          { name: 'CourseID', isPrimaryKey: true },
          { name: 'CourseName' },
          { name: 'InstructorID', isForeignKey: true }
        ],
        primaryKey: ['CourseID'],
        sampleData: [
          { CourseID: 'CS101', CourseName: 'Intro to CS', InstructorID: 'I001' },
          { CourseID: 'CS102', CourseName: 'Data Structures', InstructorID: 'I002' },
          { CourseID: 'CS103', CourseName: 'Algorithms', InstructorID: 'I003' }
        ]
      };

      steps.push({
        step: '3NF',
        description: 'Third Normal Form - Remove transitive dependencies',
        tables: [
          steps[1]?.tables[0] || steps[0].tables[0], // Students table
          updatedCourseTable,
          instructorTable,
          steps[1]?.tables[2] || steps[0].tables[0] // Enrollment table
        ],
        violatingFDs: transitiveDeps,
        explanation: 'Extract instructor information to eliminate transitive dependency: CourseID → InstructorID → InstructorName, InstructorOffice.',
        isCompleted: false
      });
    }

    // BCNF Step
    steps.push({
      step: 'BCNF',
      description: 'Boyce-Codd Normal Form - Every determinant is a candidate key',
      tables: steps[steps.length - 1]?.tables || [table],
      violatingFDs: [],
      explanation: 'The schema is now in BCNF as every functional dependency has a candidate key as its determinant.',
      isCompleted: false
    });

    return steps;
  };

  const [normalizationSteps, setNormalizationSteps] = useState<NormalizationStep[]>(
    generateNormalizationSteps(customTable, customFDs)
  );

  const nextStep = async () => {
    if (currentStep < normalizationSteps.length - 1) {
      setIsAnimating(true);
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const updatedSteps = [...normalizationSteps];
      updatedSteps[currentStep + 1].isCompleted = true;
      setNormalizationSteps(updatedSteps);
      
      setCurrentStep(currentStep + 1);
      setIsAnimating(false);
    }
  };

  const resetNormalization = () => {
    setCurrentStep(0);
    const resetSteps = normalizationSteps.map((step, index) => ({
      ...step,
      isCompleted: index === 0
    }));
    setNormalizationSteps(resetSteps);
  };

  const renderTable = (table: TableSchema, highlight: string[] = []) => {
    return (
      <Card key={table.id} className="bg-slate-900/30 border-white/10">
        <CardHeader className="pb-3">
          <CardTitle className="text-white text-lg flex items-center gap-2">
            <Split className="w-5 h-5" />
            {table.name}
          </CardTitle>
          <div className="flex flex-wrap gap-1">
            <Badge variant="outline" className="border-blue-500/30 text-blue-400">
              PK: {table.primaryKey.join(', ')}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-white/10">
                  {table.attributes.map((attr) => (
                    <TableHead 
                      key={attr.name} 
                      className={`text-gray-300 ${
                        highlight.includes(attr.name) ? 'bg-yellow-500/20' : ''
                      } ${
                        attr.isPrimaryKey ? 'font-bold text-blue-400' : ''
                      } ${
                        attr.isForeignKey ? 'text-green-400' : ''
                      }`}
                    >
                      {attr.name}
                      {attr.isPrimaryKey && <span className="ml-1 text-xs">🔑</span>}
                      {attr.isForeignKey && <span className="ml-1 text-xs">🔗</span>}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {table.sampleData.slice(0, 3).map((row, index) => (
                  <TableRow key={index} className="border-white/10">
                    {table.attributes.map((attr) => (
                      <TableCell 
                        key={attr.name} 
                        className={`text-white ${
                          highlight.includes(attr.name) ? 'bg-yellow-500/10' : ''
                        }`}
                      >
                        {row[attr.name]}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    );
  };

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
                <div className="p-2 rounded-lg bg-gradient-to-r from-purple-500 to-blue-600">
                  <Layers className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-white">Normalization Studio</h1>
                  <p className="text-gray-300 text-sm">Step through 1NF → 2NF → 3NF → BCNF</p>
                </div>
              </div>
            </div>
            <Badge variant="secondary" className="bg-purple-500/20 text-purple-400 border-purple-500/30">
              <Zap className="w-3 h-3 mr-1" />
              Step-by-Step
            </Badge>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 bg-black/20 border border-white/10">
            <TabsTrigger value="demo" className="data-[state=active]:bg-white/10 text-white">
              <Play className="w-4 h-4 mr-2" />
              Interactive Demo
            </TabsTrigger>
            <TabsTrigger value="theory" className="data-[state=active]:bg-white/10 text-white">
              <BookOpen className="w-4 h-4 mr-2" />
              Theory Guide
            </TabsTrigger>
          </TabsList>

          <TabsContent value="demo" className="space-y-6">
            {/* Progress Bar */}
            <Card className="bg-black/20 border-white/10 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-white">Normalization Progress</CardTitle>
                <CardDescription className="text-gray-300">
                  Current Step: {normalizationSteps[currentStep]?.step} - {normalizationSteps[currentStep]?.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 mb-4">
                  {normalizationSteps.map((step, index) => (
                    <div key={step.step} className="flex items-center gap-2">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${
                        index <= currentStep 
                          ? 'bg-gradient-to-r from-purple-500 to-blue-600 text-white' 
                          : 'bg-gray-600 text-gray-300'
                      }`}>
                        {step.isCompleted ? <CheckCircle className="w-5 h-5" /> : step.step}
                      </div>
                      {index < normalizationSteps.length - 1 && (
                        <ArrowRight className={`w-5 h-5 ${
                          index < currentStep ? 'text-purple-400' : 'text-gray-500'
                        }`} />
                      )}
                    </div>
                  ))}
                </div>
                
                <div className="flex gap-2">
                  <Button 
                    onClick={nextStep}
                    disabled={currentStep >= normalizationSteps.length - 1 || isAnimating}
                    className="bg-gradient-to-r from-purple-500 to-blue-600 hover:from-purple-600 hover:to-blue-700"
                  >
                    {isAnimating ? (
                      <>
                        <Target className="w-4 h-4 mr-2 animate-spin" />
                        Normalizing...
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 mr-2" />
                        Next Step
                      </>
                    )}
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={resetNormalization}
                    className="border-white/20 text-white hover:bg-white/10"
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Reset
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Current Step Details */}
            <Card className="bg-black/20 border-white/10 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Layers className="w-5 h-5" />
                  {normalizationSteps[currentStep]?.step} - {normalizationSteps[currentStep]?.description}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Alert className="border-blue-500/50 bg-blue-500/10 mb-6">
                  <AlertTriangle className="h-4 w-4 text-blue-400" />
                  <AlertDescription className="text-blue-300">
                    {normalizationSteps[currentStep]?.explanation}
                  </AlertDescription>
                </Alert>

                {/* Violating FDs */}
                {normalizationSteps[currentStep]?.violatingFDs.length > 0 && (
                  <div className="mb-6">
                    <h4 className="text-white font-semibold mb-3">Violating Functional Dependencies:</h4>
                    <div className="space-y-2">
                      {normalizationSteps[currentStep].violatingFDs.map((fd) => (
                        <div key={fd.id} className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                          <AlertTriangle className="w-4 h-4 text-red-400" />
                          <span className="text-white font-mono">
                            {'{' + fd.left.join(', ') + '}'} → {'{' + fd.right.join(', ') + '}'}
                          </span>
                          <Badge variant="outline" className="border-red-500/30 text-red-400">
                            Violates {fd.violatesNF}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tables */}
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                  {normalizationSteps[currentStep]?.tables.map((table) => 
                    renderTable(table, normalizationSteps[currentStep]?.violatingFDs.flatMap(fd => [...fd.left, ...fd.right]) || [])
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="theory" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* 1NF */}
              <Card className="bg-black/20 border-white/10 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-white">1NF - First Normal Form</CardTitle>
                </CardHeader>
                <CardContent className="text-gray-300 space-y-2">
                  <p><strong>Requirements:</strong></p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>All attributes must contain atomic values</li>
                    <li>No repeating groups or arrays</li>
                    <li>Each row must be unique</li>
                  </ul>
                </CardContent>
              </Card>

              {/* 2NF */}
              <Card className="bg-black/20 border-white/10 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-white">2NF - Second Normal Form</CardTitle>
                </CardHeader>
                <CardContent className="text-gray-300 space-y-2">
                  <p><strong>Requirements:</strong></p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Must be in 1NF</li>
                    <li>No partial dependencies</li>
                    <li>Non-key attributes fully depend on the entire primary key</li>
                  </ul>
                </CardContent>
              </Card>

              {/* 3NF */}
              <Card className="bg-black/20 border-white/10 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-white">3NF - Third Normal Form</CardTitle>
                </CardHeader>
                <CardContent className="text-gray-300 space-y-2">
                  <p><strong>Requirements:</strong></p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Must be in 2NF</li>
                    <li>No transitive dependencies</li>
                    <li>Non-key attributes depend only on the primary key</li>
                  </ul>
                </CardContent>
              </Card>

              {/* BCNF */}
              <Card className="bg-black/20 border-white/10 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-white">BCNF - Boyce-Codd Normal Form</CardTitle>
                </CardHeader>
                <CardContent className="text-gray-300 space-y-2">
                  <p><strong>Requirements:</strong></p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Must be in 3NF</li>
                    <li>Every determinant must be a candidate key</li>
                    <li>Eliminates all anomalies caused by functional dependencies</li>
                  </ul>
                </CardContent>
              </Card>
            </div>

            {/* Benefits */}
            <Card className="bg-black/20 border-white/10 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-white">Benefits of Normalization</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
                    <CheckCircle className="w-8 h-8 text-green-400 mx-auto mb-2" />
                    <h4 className="text-white font-semibold mb-1">Reduces Redundancy</h4>
                    <p className="text-gray-300 text-sm">Eliminates duplicate data storage</p>
                  </div>
                  <div className="text-center p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                    <CheckCircle className="w-8 h-8 text-blue-400 mx-auto mb-2" />
                    <h4 className="text-white font-semibold mb-1">Prevents Anomalies</h4>
                    <p className="text-gray-300 text-sm">Avoids update, insert, and delete anomalies</p>
                  </div>
                  <div className="text-center p-4 bg-purple-500/10 border border-purple-500/30 rounded-lg">
                    <CheckCircle className="w-8 h-8 text-purple-400 mx-auto mb-2" />
                    <h4 className="text-white font-semibold mb-1">Improves Integrity</h4>
                    <p className="text-gray-300 text-sm">Maintains data consistency and accuracy</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}