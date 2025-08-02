import React, { useState, useEffect } from 'react';
import { Search, ChevronDown, ChevronRight, BookOpen, Clock, TrendingUp, Filter } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { faqAPI } from '@/lib/api';

interface FAQ {
  id: string;
  question: string;
  answer: string;
  keywords: string[];
  isActive: boolean;
}

type Category = 'all' | 'charging' | 'maintenance' | 'safety' | 'troubleshooting' | 'ordering';

const categories: { value: Category; label: string; icon: React.ComponentType<any> }[] = [
  { value: 'all', label: 'All FAQs', icon: BookOpen },
  { value: 'charging', label: 'Charging', icon: TrendingUp },
  { value: 'maintenance', label: 'Maintenance', icon: Clock },
  { value: 'safety', label: 'Safety', icon: BookOpen },
  { value: 'troubleshooting', label: 'Troubleshooting', icon: BookOpen },
  { value: 'ordering', label: 'Ordering', icon: BookOpen },
];

export function FAQDisplay() {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category>('all');
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    loadFaqs();
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchTerm) {
        searchFaqs();
      } else {
        loadFaqs();
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  const loadFaqs = async () => {
    try {
      setLoading(true);
      const response = await faqAPI.getFaqs({ 
        isActive: true,
        limit: 100 
      });
      setFaqs(response.data.faqs);
    } catch (error) {
      console.error('Failed to load FAQs:', error);
    } finally {
      setLoading(false);
    }
  };

  const searchFaqs = async () => {
    try {
      setLoading(true);
      const response = await faqAPI.getFaqs({ 
        search: searchTerm,
        isActive: true,
        limit: 100 
      });
      setFaqs(response.data.faqs);
      
      // Auto-expand all items when searching
      if (searchTerm) {
        setExpandedItems(new Set(response.data.faqs.map((faq: FAQ) => faq.id)));
      } else {
        setExpandedItems(new Set());
      }
    } catch (error) {
      console.error('Failed to search FAQs:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleExpanded = (id: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedItems(newExpanded);
  };

  const highlightSearchTerm = (text: string, searchTerm: string) => {
    if (!searchTerm) return text;
    
    const regex = new RegExp(`(${searchTerm})`, 'gi');
    const parts = text.split(regex);
    
    return parts.map((part, index) => 
      regex.test(part) ? (
        <mark key={index} className="bg-yellow-200 dark:bg-yellow-800 px-1 rounded">
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  const getCategoryFromKeywords = (keywords: string[]): Category => {
    const keywordString = keywords.join(' ').toLowerCase();
    if (keywordString.includes('charge') || keywordString.includes('battery')) return 'charging';
    if (keywordString.includes('maintain') || keywordString.includes('service')) return 'maintenance';
    if (keywordString.includes('safe') || keywordString.includes('helmet')) return 'safety';
    if (keywordString.includes('trouble') || keywordString.includes('fix')) return 'troubleshooting';
    if (keywordString.includes('order') || keywordString.includes('buy')) return 'ordering';
    return 'all';
  };

  const filteredFaqs = faqs.filter(faq => {
    if (selectedCategory === 'all') return true;
    return getCategoryFromKeywords(faq.keywords) === selectedCategory;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <BookOpen className="h-6 w-6 text-primary" />
              Frequently Asked Questions
            </h2>
            <p className="text-muted-foreground mt-1">
              Find answers to common questions about your electric scooter
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className="md:hidden"
          >
            <Filter className="h-4 w-4 mr-2" />
            Filters
          </Button>
        </div>

        {/* Search and Filters */}
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search FAQs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Category Filter */}
          <div className={`${showFilters ? 'block' : 'hidden'} md:block`}>
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => {
                const Icon = category.icon;
                return (
                  <Button
                    key={category.value}
                    variant={selectedCategory === category.value ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedCategory(category.value)}
                    className="flex items-center gap-2"
                  >
                    <Icon className="h-4 w-4" />
                    {category.label}
                  </Button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="text-muted-foreground mt-2">Searching...</p>
          </div>
        ) : filteredFaqs.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">
                {searchTerm ? 'No FAQs found' : 'No FAQs available'}
              </h3>
              <p className="text-muted-foreground">
                {searchTerm 
                  ? 'Try adjusting your search terms or browse all categories.'
                  : 'Check back later for updated FAQs.'
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>{filteredFaqs.length} FAQ{filteredFaqs.length !== 1 ? 's' : ''} found</span>
              {searchTerm && (
                <span>Searching for "{searchTerm}"</span>
              )}
            </div>
            
            {filteredFaqs.map((faq) => (
              <Card key={faq.id} className="overflow-hidden hover:shadow-md transition-shadow">
                <Collapsible
                  open={expandedItems.has(faq.id)}
                  onOpenChange={() => toggleExpanded(faq.id)}
                >
                  <CollapsibleTrigger asChild>
                    <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-left text-lg leading-relaxed">
                            {highlightSearchTerm(faq.question, searchTerm)}
                          </CardTitle>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge variant="secondary" className="text-xs">
                              {getCategoryFromKeywords(faq.keywords)}
                            </Badge>
                            {faq.keywords.slice(0, 2).map((keyword, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {keyword}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        {expandedItems.has(faq.id) ? (
                          <ChevronDown className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                        ) : (
                          <ChevronRight className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                        )}
                      </div>
                    </CardHeader>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <CardContent className="pt-0">
                      <div className="prose prose-sm max-w-none dark:prose-invert">
                        <p className="text-muted-foreground whitespace-pre-wrap leading-relaxed">
                          {highlightSearchTerm(faq.answer, searchTerm)}
                        </p>
                      </div>
                      {faq.keywords.length > 0 && (
                        <div className="mt-4 pt-4 border-t">
                          <div className="flex flex-wrap gap-1">
                            <span className="text-xs text-muted-foreground mr-2">Related:</span>
                            {faq.keywords.map((keyword, index) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                {keyword}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </CollapsibleContent>
                </Collapsible>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}