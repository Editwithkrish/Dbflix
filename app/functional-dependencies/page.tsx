'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
  Key,
  Target,
  GitBranch,
  Lightbulb
} from 'lucide-react';
import Link from 'next/link';

interface FunctionalDependency {
  id: string;
  left: string[];
  right: string[];
  color: string;
}

interface ClosureStep {
  step: number;
  description: string;
  currentClosure: string[];
  appliedFD?: FunctionalDependency;
  newAttributes: string[];
}

const COLORS = [
  'from-blue-500 to-blue-600',
  'from-green-500 to-green-600', 
  'from-purple-500 to-purple-600',
  'from-red-500 to-red-600',
  'from-yellow-500 to-yellow-600',
  'from-pink-500 to-pink-600',
  'from-indigo-500 to-indigo-600',
  'from-orange-500 to-orange-600'
];

export default function FunctionalDependenciesPage() {
  const [attributes, setAttributes] = useState<string[]>(['A', 'B', 'C', 'D', 'E']);
  const [functionalDeps, setFunctionalDeps] = useState<FunctionalDependency[]>([
    { id: '1', left: ['A'], right: ['B'], color: COLORS[0] },
    { id: '2', left: ['B'], right: ['C'], color: COLORS[1] },
    { id: '3', left: ['C'], right: ['D'], color: COLORS[2] }
  ]);
  const [newFDLeft, setNewFDLeft] = useState('');
  const [newFDRight, setNewFDRight] = useState('');
  const [selectedAttributes, setSelectedAttributes] = useState<string[]>(['A']);
  const [closureSteps, setClosureSteps] = useState<ClosureStep[]>([]);
  const [isAnimating, setIsAnimating] = useState(false);
  const [candidateKeys, setCandidateKeys] = useState<string[][]>([]);
  const [activeTab, setActiveTab] = useState('dependencies');

  const addFunctionalDependency = () => {
    if (!newFDLeft.trim() || !newFDRight.trim()) return;
    
    const leftAttrs = newFDLeft.split(',').map(attr => attr.trim().toUpperCase()).filter(attr => attr);
    const rightAttrs = newFDRight.split(',').map(attr => attr.trim().toUpperCase()).filter(attr => attr);
    
    if (leftAttrs.length === 0 || rightAttrs.length === 0) return;
    
    const newFD: FunctionalDependency = {
      id: Date.now().toString(),
      left: leftAttrs,
      right: rightAttrs,
      color: COLORS[functionalDeps.length % COLORS.length]
    };
    
    setFunctionalDeps([...functionalDeps, newFD]);
    setNewFDLeft('');
    setNewFDRight('');
    
    // Update attributes list
    const allAttrs = new Set([...attributes, ...leftAttrs, ...rightAttrs]);
    setAttributes(Array.from(allAttrs).sort());
  };

  const removeFunctionalDependency = (id: string) => {
    setFunctionalDeps(functionalDeps.filter(fd => fd.id !== id));
  };

  const computeClosure = async (startingAttrs: string[]) => {
    setIsAnimating(true);
    const steps: ClosureStep[] = [];
    let currentClosure = [...startingAttrs];
    let changed = true;
    let stepNumber = 0;
    
    // Initial step
    steps.push({
      step: stepNumber++,
      description: `Starting with attributes: {${startingAttrs.join(', ')}}`,
      currentClosure: [...currentClosure],
      newAttributes: []
    });
    
    while (changed) {
      changed = false;
      
      for (const fd of functionalDeps) {
        // Check if left side is subset of current closure
        const leftInClosure = fd.left.every(attr => currentClosure.includes(attr));
        
        if (leftInClosure) {
          // Add right side attributes that aren't already in closure
          const newAttrs = fd.right.filter(attr => !currentClosure.includes(attr));
          
          if (newAttrs.length > 0) {
            currentClosure = [...currentClosure, ...newAttrs];
            changed = true;
            
            steps.push({
              step: stepNumber++,
              description: `Applied FD: {${fd.left.join(', ')}} → {${fd.right.join(', ')}}`,
              currentClosure: [...currentClosure],
              appliedFD: fd,
              newAttributes: newAttrs
            });
            
            // Add delay for animation
            await new Promise(resolve => setTimeout(resolve, 1000));
            setClosureSteps([...steps]);
          }
        }
      }
    }
    
    if (steps.length === 1) {
      steps.push({
        step: stepNumber,
        description: 'No more functional dependencies can be applied',
        currentClosure: [...currentClosure],
        newAttributes: []
      });
    }
    
    setClosureSteps(steps);
    setIsAnimating(false);
  };

  const findCandidateKeys = () => {
    const allSubsets = (arr: string[]): string[][] => {
      const result: string[][] = [];
      const f = (prefix: string[], arr: string[]) => {
        for (let i = 0; i < arr.length; i++) {
          const newPrefix = [...prefix, arr[i]];
          result.push(newPrefix);
          f(newPrefix, arr.slice(i + 1));
        }
      };
      f([], arr);
      return result.sort((a, b) => a.length - b.length);
    };
    
    const computeClosureSync = (attrs: string[]): string[] => {
      let closure = [...attrs];
      let changed = true;
      
      while (changed) {
        changed = false;
        for (const fd of functionalDeps) {
          if (fd.left.every(attr => closure.includes(attr))) {
            const newAttrs = fd.right.filter(attr => !closure.includes(attr));
            if (newAttrs.length > 0) {
              closure = [...closure, ...newAttrs];
              changed = true;
            }
          }
        }
      }
      
      return closure.sort();
    };
    
    const subsets = allSubsets(attributes);
    const keys: string[][] = [];
    
    for (const subset of subsets) {
      const closure = computeClosureSync(subset);
      
      // Check if closure contains all attributes (superkey)
      if (attributes.every(attr => closure.includes(attr))) {
        // Check if it's minimal (no proper subset is also a superkey)
        const isMinimal = !keys.some(key => 
          key.length < subset.length && key.every(attr => subset.includes(attr))
        );
        
        if (isMinimal) {
          keys.push(subset);
        }
      }
    }
    
    setCandidateKeys(keys);
  };

  const resetDemo = () => {
    setClosureSteps([]);
    setSelectedAttributes(['A']);
  };

  useEffect(() => {
    if (functionalDeps.length > 0) {
      findCandidateKeys();
    }
  }, [functionalDeps, attributes]);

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
                <div className="p-2 rounded-lg bg-gradient-to-r from-purple-500 to-pink-600">
                  <GitBranch className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-white">Functional Dependencies</h1>
                  <p className="text-gray-300 text-sm">Visualize closures and key determination</p>
                </div>
              </div>
            </div>
            <Badge variant="secondary" className="bg-purple-500/20 text-purple-400 border-purple-500/30">
              <Zap className="w-3 h-3 mr-1" />
              Interactive
            </Badge>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-black/20 border border-white/10">
            <TabsTrigger value="dependencies" className="data-[state=active]:bg-white/10 text-white">
              <GitBranch className="w-4 h-4 mr-2" />
              Dependencies
            </TabsTrigger>
            <TabsTrigger value="closure" className="data-[state=active]:bg-white/10 text-white">
              <Target className="w-4 h-4 mr-2" />
              Closure
            </TabsTrigger>
            <TabsTrigger value="keys" className="data-[state=active]:bg-white/10 text-white">
              <Key className="w-4 h-4 mr-2" />
              Candidate Keys
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dependencies" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Add New FD */}
              <Card className="bg-black/20 border-white/10 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Plus className="w-5 h-5" />
                    Add Functional Dependency
                  </CardTitle>
                  <CardDescription className="text-gray-300">
                    Define new functional dependencies (A → B)
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Input
                      placeholder="A, B (left side)"
                      value={newFDLeft}
                      onChange={(e) => setNewFDLeft(e.target.value)}
                      className="bg-slate-900/50 border-white/20 text-white"
                    />
                    <ArrowRight className="w-5 h-5 text-gray-400" />
                    <Input
                      placeholder="C, D (right side)"
                      value={newFDRight}
                      onChange={(e) => setNewFDRight(e.target.value)}
                      className="bg-slate-900/50 border-white/20 text-white"
                    />
                  </div>
                  <Button 
                    onClick={addFunctionalDependency}
                    className="w-full bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Dependency
                  </Button>
                </CardContent>
              </Card>

              {/* Current Attributes */}
              <Card className="bg-black/20 border-white/10 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-white">Relation Attributes</CardTitle>
                  <CardDescription className="text-gray-300">
                    All attributes in the relation
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {attributes.map((attr) => (
                      <Badge key={attr} variant="outline" className="border-white/20 text-white">
                        {attr}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Functional Dependencies List */}
            <Card className="bg-black/20 border-white/10 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-white">Current Functional Dependencies</CardTitle>
                <CardDescription className="text-gray-300">
                  Manage your functional dependencies
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {functionalDeps.length === 0 ? (
                    <div className="text-center py-8 text-gray-400">
                      <GitBranch className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No functional dependencies defined</p>
                    </div>
                  ) : (
                    functionalDeps.map((fd) => (
                      <div key={fd.id} className="flex items-center justify-between p-4 bg-slate-900/30 rounded-lg border border-white/10">
                        <div className="flex items-center gap-4">
                          <div className={`w-3 h-3 rounded-full bg-gradient-to-r ${fd.color}`}></div>
                          <div className="flex items-center gap-2 text-white font-mono">
                            <span className="bg-slate-800 px-2 py-1 rounded">
                              {'{' + fd.left.join(', ') + '}'}
                            </span>
                            <ArrowRight className="w-4 h-4 text-gray-400" />
                            <span className="bg-slate-800 px-2 py-1 rounded">
                              {'{' + fd.right.join(', ') + '}'}
                            </span>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFunctionalDependency(fd.id)}
                          className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="closure" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Closure Input */}
              <Card className="bg-black/20 border-white/10 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Target className="w-5 h-5" />
                    Compute Closure
                  </CardTitle>
                  <CardDescription className="text-gray-300">
                    Select starting attributes to compute their closure
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm text-gray-300">Starting Attributes:</label>
                    <div className="flex flex-wrap gap-2">
                      {attributes.map((attr) => (
                        <Button
                          key={attr}
                          variant={selectedAttributes.includes(attr) ? "default" : "outline"}
                          size="sm"
                          onClick={() => {
                            if (selectedAttributes.includes(attr)) {
                              setSelectedAttributes(selectedAttributes.filter(a => a !== attr));
                            } else {
                              setSelectedAttributes([...selectedAttributes, attr]);
                            }
                          }}
                          className={selectedAttributes.includes(attr) 
                            ? "bg-purple-600 hover:bg-purple-700" 
                            : "border-white/20 text-white hover:bg-white/10"
                          }
                        >
                          {attr}
                        </Button>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      onClick={() => computeClosure(selectedAttributes)}
                      disabled={selectedAttributes.length === 0 || isAnimating}
                      className="flex-1 bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700"
                    >
                      <Play className="w-4 h-4 mr-2" />
                      {isAnimating ? 'Computing...' : 'Compute Closure'}
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={resetDemo}
                      className="border-white/20 text-white hover:bg-white/10"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Closure Result */}
              <Card className="bg-black/20 border-white/10 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-white">Closure Result</CardTitle>
                  <CardDescription className="text-gray-300">
                    Final closure: {closureSteps.length > 0 ? `{${closureSteps[closureSteps.length - 1]?.currentClosure.join(', ')}}` : 'Not computed'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {closureSteps.length === 0 ? (
                    <div className="text-center py-8 text-gray-400">
                      <Target className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>Select attributes and compute closure</p>
                    </div>
                  ) : (
                    <div className="text-center">
                      <div className="text-4xl font-bold text-white mb-2">
                        {'{' + closureSteps[closureSteps.length - 1]?.currentClosure.join(', ') + '}'}
                      </div>
                      <p className="text-gray-300">Closure of {'{' + selectedAttributes.join(', ') + '}'}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Closure Steps */}
            {closureSteps.length > 0 && (
              <Card className="bg-black/20 border-white/10 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-white">Computation Steps</CardTitle>
                  <CardDescription className="text-gray-300">
                    Step-by-step closure computation
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-4">
                      {closureSteps.map((step, index) => (
                        <div key={step.step} className="flex items-start gap-4 p-4 bg-slate-900/30 rounded-lg border border-white/10">
                          <div className="flex-shrink-0 w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                            {step.step}
                          </div>
                          <div className="flex-1">
                            <p className="text-white mb-2">{step.description}</p>
                            <div className="flex items-center gap-2">
                              <span className="text-gray-300 text-sm">Closure:</span>
                              <div className="flex gap-1">
                                {step.currentClosure.map((attr) => (
                                  <Badge 
                                    key={attr} 
                                    variant="outline" 
                                    className={`border-white/20 ${
                                      step.newAttributes.includes(attr) 
                                        ? 'bg-green-500/20 text-green-400 border-green-500/30' 
                                        : 'text-white'
                                    }`}
                                  >
                                    {attr}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                            {step.appliedFD && (
                              <div className="mt-2 flex items-center gap-2">
                                <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${step.appliedFD.color}`}></div>
                                <span className="text-sm text-gray-400">
                                  Applied: {'{' + step.appliedFD.left.join(', ') + '}'} → {'{' + step.appliedFD.right.join(', ') + '}'}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="keys" className="space-y-6">
            <Card className="bg-black/20 border-white/10 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Key className="w-5 h-5" />
                  Candidate Keys
                </CardTitle>
                <CardDescription className="text-gray-300">
                  Minimal sets of attributes that determine all other attributes
                </CardDescription>
              </CardHeader>
              <CardContent>
                {candidateKeys.length === 0 ? (
                  <div className="text-center py-12 text-gray-400">
                    <Key className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No candidate keys found</p>
                    <p className="text-sm mt-2">Add functional dependencies to find keys</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {candidateKeys.map((key, index) => (
                      <div key={index} className="p-4 bg-slate-900/30 rounded-lg border border-white/10">
                        <div className="flex items-center gap-2 mb-2">
                          <Key className="w-4 h-4 text-yellow-400" />
                          <span className="text-white font-semibold">Key {index + 1}</span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {key.map((attr) => (
                            <Badge key={attr} className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
                              {attr}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {candidateKeys.length > 0 && (
              <Alert className="border-blue-500/50 bg-blue-500/10">
                <Lightbulb className="h-4 w-4 text-blue-400" />
                <AlertDescription className="text-blue-300">
                  <strong>Candidate Keys Found:</strong> {candidateKeys.length} minimal key{candidateKeys.length !== 1 ? 's' : ''} that can uniquely identify all tuples in the relation.
                </AlertDescription>
              </Alert>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}