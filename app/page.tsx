'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { 
  Database, 
  Play, 
  BarChart3, 
  Shuffle, 
  Eye, 
  Search, 
  Layers, 
  Lock,
  Film,
  Sparkles,
  TrendingUp,
  Zap
} from 'lucide-react';

interface CategoryCard {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  gradient: string;
  status: 'available' | 'coming-soon';
  features: string[];
}

const categories: CategoryCard[] = [
  {
    id: 'movie-rental',
    title: '🎬 Movie Rental DB',
    description: 'Explore a complete movie rental system with customers, movies, rentals, and payments',
    icon: <Film className="w-8 h-8" />,
    gradient: 'from-red-500 via-red-600 to-red-700',
    status: 'available',
    features: ['ER Diagrams', 'Sample Data', 'Schema Visualization']
  },
  {
    id: 'query-playground',
    title: '🧮 Query Playground',
    description: 'Write and execute SQL queries with syntax highlighting and visual results',
    icon: <Search className="w-8 h-8" />,
    gradient: 'from-blue-500 via-blue-600 to-blue-700',
    status: 'available',
    features: ['SQL Editor', 'Query Execution', 'Result Visualization']
  },
  {
    id: 'normalization',
    title: '🧠 Normalization Studio',
    description: 'Step through 1NF → 2NF → 3NF → BCNF with animated visualizations',
    icon: <Layers className="w-8 h-8" />,
    gradient: 'from-purple-500 via-purple-600 to-purple-700',
    status: 'available',
    features: ['Step-by-step Process', 'Visual Splitting', 'Dependency Tracking']
  },
  {
    id: 'analytics',
    title: '📊 Analytics Room',
    description: 'Visualize aggregate functions with beautiful charts and graphs',
    icon: <BarChart3 className="w-8 h-8" />,
    gradient: 'from-green-500 via-green-600 to-green-700',
    status: 'available',
    features: ['COUNT, AVG, SUM', 'Chart Visualizations', 'Data Insights']
  },
  {
    id: 'functional-deps',
    title: '🔗 Dependencies Lab',
    description: 'Visualize functional dependencies with animated arrows and closures',
    icon: <Shuffle className="w-8 h-8" />,
    gradient: 'from-orange-500 via-orange-600 to-orange-700',
    status: 'available',
    features: ['FD Visualization', 'Closure Calculation', 'Key Determination']
  },
  {
    id: 'constraints',
    title: '🔐 Constraints Theater',
    description: 'Explore database constraints with interactive hover effects',
    icon: <Lock className="w-8 h-8" />,
    gradient: 'from-indigo-500 via-indigo-600 to-indigo-700',
    status: 'available',
    features: ['Primary Keys', 'Foreign Keys', 'Check Constraints']
  },
  {
    id: 'views',
    title: '👁️ Views Gallery',
    description: 'Create and manage SQL views like movie collections',
    icon: <Eye className="w-8 h-8" />,
    gradient: 'from-teal-500 via-teal-600 to-teal-700',
    status: 'available',
    features: ['View Creation', 'Visual Management', 'Query Abstraction']
  },
  {
    id: 'window-functions',
    title: '🏆 Ranking Studio',
    description: 'Master window functions with color-coded ranks and animations',
    icon: <TrendingUp className="w-8 h-8" />,
    gradient: 'from-yellow-500 via-yellow-600 to-yellow-700',
    status: 'available',
    features: ['Dense Rank', 'Partitioning', 'Row Highlighting']
  }
];

export default function Home() {
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      {/* Netflix-style Header */}
      <header className="relative z-10 px-8 py-6">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Database className="w-8 h-8 text-red-500" />
              <h1 className="text-3xl font-bold text-white">
                DB<span className="text-red-500">Flix</span>
              </h1>
            </div>
            <Badge variant="secondary" className="bg-red-500/20 text-red-400 border-red-500/30">
              Beta
            </Badge>
          </div>
          <div className="flex items-center space-x-4">
            <Button variant="ghost" className="text-white hover:text-red-400">
              <Sparkles className="w-4 h-4 mr-2" />
              Features
            </Button>
            <Button variant="ghost" className="text-white hover:text-red-400">
              <Zap className="w-4 h-4 mr-2" />
              Quick Start
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative px-8 py-16">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-6xl font-bold text-white mb-6">
            Watch your database
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-red-600">
              come alive
            </span>
          </h2>
          <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto">
            Query, normalize, and visualize with cinematic precision. 
            Experience database concepts like never before.
          </p>
          <Button 
            size="lg" 
            className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 text-lg"
          >
            <Play className="w-5 h-5 mr-2" />
            Start Learning
          </Button>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="px-8 py-16">
        <div className="max-w-7xl mx-auto">
          <h3 className="text-3xl font-bold text-white mb-12 text-center">
            Choose Your Database Adventure
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {categories.map((category) => (
              <Card 
                key={category.id}
                className={`
                  relative overflow-hidden border-0 bg-gradient-to-br ${category.gradient} 
                  transform transition-all duration-300 hover:scale-105 hover:shadow-2xl
                  cursor-pointer group
                  ${hoveredCard === category.id ? 'ring-2 ring-white/50' : ''}
                `}
                onMouseEnter={() => setHoveredCard(category.id)}
                onMouseLeave={() => setHoveredCard(null)}
              >
                {/* Animated Background */}
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-all duration-300" />
                
                {/* Glow Effect */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent" />
                </div>

                <CardHeader className="relative z-10 pb-2">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-white/90 group-hover:text-white transition-colors duration-300">
                      {category.icon}
                    </div>
                    {category.status === 'coming-soon' && (
                      <Badge variant="secondary" className="bg-white/20 text-white text-xs">
                        Soon
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="text-white text-lg font-bold group-hover:text-white transition-colors duration-300">
                    {category.title}
                  </CardTitle>
                </CardHeader>
                
                <CardContent className="relative z-10">
                  <CardDescription className="text-white/80 text-sm mb-4 group-hover:text-white/90 transition-colors duration-300">
                    {category.description}
                  </CardDescription>
                  
                  <div className="space-y-1">
                    {category.features.map((feature, index) => (
                      <div key={index} className="flex items-center text-xs text-white/70 group-hover:text-white/90 transition-colors duration-300">
                        <div className="w-1 h-1 bg-white/60 rounded-full mr-2" />
                        {feature}
                      </div>
                    ))}
                  </div>
                  
                  {category.id === 'movie-rental' ? (
                     <Link href="/movie-rental">
                       <Button 
                         variant="secondary" 
                         size="sm" 
                         className="w-full mt-4 bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-sm"
                       >
                         Explore
                       </Button>
                     </Link>
                   ) : category.id === 'query-playground' ? (
                     <Link href="/query-console">
                       <Button 
                         variant="secondary" 
                         size="sm" 
                         className="w-full mt-4 bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-sm"
                       >
                         Explore
                       </Button>
                     </Link>
                   ) : category.id === 'functional-deps' ? (
                     <Link href="/functional-dependencies">
                       <Button 
                         variant="secondary" 
                         size="sm" 
                         className="w-full mt-4 bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-sm"
                       >
                         Explore
                       </Button>
                     </Link>
                   ) : category.id === 'normalization' ? (
                     <Link href="/normalization">
                       <Button 
                         variant="secondary" 
                         size="sm" 
                         className="w-full mt-4 bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-sm"
                       >
                         Explore
                       </Button>
                     </Link>
                   ) : category.id === 'constraints' ? (
                     <Link href="/constraints">
                       <Button 
                         variant="secondary" 
                         size="sm" 
                         className="w-full mt-4 bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-sm"
                       >
                         Explore
                       </Button>
                     </Link>
                   ) : category.id === 'views' ? (
                     <Link href="/views">
                       <Button 
                         variant="secondary" 
                         size="sm" 
                         className="w-full mt-4 bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-sm"
                       >
                         Explore
                       </Button>
                     </Link>
                   ) : category.id === 'analytics' ? (
                     <Link href="/analytics">
                       <Button 
                         variant="secondary" 
                         size="sm" 
                         className="w-full mt-4 bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-sm"
                       >
                         Explore
                       </Button>
                     </Link>
                   ) : category.id === 'window-functions' ? (
                     <Link href="/ranking">
                       <Button 
                         variant="secondary" 
                         size="sm" 
                         className="w-full mt-4 bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-sm"
                       >
                         Explore
                       </Button>
                     </Link>
                   ) : (
                     <Button 
                       variant="secondary" 
                       size="sm" 
                       className="w-full mt-4 bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-sm"
                       disabled={category.status === 'coming-soon'}
                     >
                       {category.status === 'coming-soon' ? 'Coming Soon' : 'Explore'}
                     </Button>
                   )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-8 py-12 border-t border-gray-800">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-gray-400">
            Built with ❤️ for database enthusiasts • 
            <span className="text-red-400">Next.js</span> • 
            <span className="text-blue-400">Tailwind CSS</span> • 
            <span className="text-purple-400">Shadcn/UI</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
