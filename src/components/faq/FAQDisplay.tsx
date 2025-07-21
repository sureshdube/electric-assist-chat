import * as React from 'react';
import { Search, ChevronDown, ChevronRight } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Badge } from '@/components/ui/badge';
import { faqAPI } from '@/lib/api';

interface FAQ {
  id: string;
  question: string;
  answer: string;
  keywords: string[];
  isActive: boolean;
}

export function FAQDisplay() {
  const [faqs, setFaqs] = React.useState<FAQ[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [expandedItems, setExpandedItems] = React.useState<Set<string>>(new Set());

  React.useEffect(() => {
    loadFaqs();
  }, []);

  React.useEffect(() => {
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
        <mark key={index} className="bg-yellow-200 dark:bg-yellow-800">
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h2 className="text-2xl font-bold">Frequently Asked Questions</h2>
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search FAQs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-8">
            <div className="text-muted-foreground">Searching...</div>
          </div>
        ) : faqs.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <div className="text-muted-foreground">
                {searchTerm ? 'No FAQs found matching your search.' : 'No FAQs available.'}
              </div>
            </CardContent>
          </Card>
        ) : (
          faqs.map((faq) => (
            <Card key={faq.id} className="overflow-hidden">
              <Collapsible
                open={expandedItems.has(faq.id)}
                onOpenChange={() => toggleExpanded(faq.id)}
              >
                <CollapsibleTrigger asChild>
                  <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-left text-lg">
                        {highlightSearchTerm(faq.question, searchTerm)}
                      </CardTitle>
                      {expandedItems.has(faq.id) ? (
                        <ChevronDown className="h-5 w-5 text-muted-foreground" />
                      ) : (
                        <ChevronRight className="h-5 w-5 text-muted-foreground" />
                      )}
                    </div>
                  </CardHeader>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <CardContent className="pt-0">
                    <div className="prose prose-sm max-w-none dark:prose-invert">
                      <p className="text-muted-foreground whitespace-pre-wrap">
                        {highlightSearchTerm(faq.answer, searchTerm)}
                      </p>
                    </div>
                    {faq.keywords.length > 0 && (
                      <div className="mt-4 pt-4 border-t">
                        <div className="flex flex-wrap gap-1">
                          <span className="text-xs text-muted-foreground mr-2">Tags:</span>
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
          ))
        )}
      </div>
    </div>
  );
}