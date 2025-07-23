import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Search, Save, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { faqAPI } from '@/lib/api';

interface FAQ {
  id: string;
  question: string;
  answer: string;
  keywords: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: {
    id: string;
    name: string;
  };
}

interface FAQResponse {
  faqs: FAQ[];
  total: number;
  page: number;
  totalPages: number;
}

export function FAQManagement() {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingFaq, setEditingFaq] = useState<FAQ | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadFaqs();
  }, [searchTerm]);

  const loadFaqs = async () => {
    try {
      setLoading(true);
      console.log('Loading FAQs with params:', { search: searchTerm || undefined, limit: 100 });
      console.log('API Base URL:', import.meta.env.VITE_API_URL);
      
      const response = await faqAPI.getFaqs({ 
        search: searchTerm || undefined,
        limit: 100 
      });
      
      console.log('Full API Response:', response);
      console.log('Response status:', response.status);
      console.log('Response data:', response.data);
      console.log('Response data type:', typeof response.data);
      
      // Handle different response structures
      let faqsData: FAQ[] = [];
      
      if (response.data) {
        // Check if response.data has faqs property (paginated response)
        if (response.data.faqs && Array.isArray(response.data.faqs)) {
          faqsData = response.data.faqs;
          console.log('Using paginated response, faqs:', faqsData.length, 'items');
        }
        // Check if response.data is directly an array
        else if (Array.isArray(response.data)) {
          faqsData = response.data;
          console.log('Using direct array response, faqs:', faqsData.length, 'items');
        }
        // Fallback: empty array
        else {
          console.warn('Unexpected response structure:', response.data);
          faqsData = [];
        }
      } else {
        console.warn('No data in response:', response);
        faqsData = [];
      }
      
      // Ensure each FAQ has safe defaults for required properties
      const safeFaqs = faqsData.map(faq => ({
        ...faq,
        keywords: faq.keywords || [],
        createdBy: faq.createdBy || { id: 'unknown', name: 'Unknown' }
      }));
      
      console.log('Final processed FAQs:', safeFaqs);
      setFaqs(safeFaqs);
      
      // If no FAQs found, test if we can reach the API at all
      if (safeFaqs.length === 0) {
        console.log('No FAQs found, testing API connectivity...');
        try {
          const testResponse = await fetch(`${import.meta.env.VITE_API_URL || 'https://electric-assist-chat.lovable.app'}/api/faqs`);
          console.log('Direct fetch test - Status:', testResponse.status);
          const testData = await testResponse.text();
          console.log('Direct fetch test - Response:', testData);
        } catch (fetchError) {
          console.error('Direct fetch test failed:', fetchError);
        }
      }
    } catch (error) {
      console.error('Error loading FAQs:', error);
      console.error('Error details:', error.response?.data || error.message);
      setFaqs([]); // Ensure faqs is always an array
      toast({
        variant: 'destructive',
        title: 'Error',
        description: `Failed to load FAQs: ${error.response?.data?.message || error.message}`,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (faqData: Partial<FAQ>) => {
    try {
      if (editingFaq) {
        await faqAPI.updateFaq(editingFaq.id, faqData);
        toast({
          title: 'Success',
          description: 'FAQ updated successfully',
        });
      } else {
        await faqAPI.createFaq(faqData as { question: string; answer: string; keywords: string[] });
        toast({
          title: 'Success',
          description: 'FAQ created successfully',
        });
      }
      
      loadFaqs();
      setIsDialogOpen(false);
      setEditingFaq(null);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to save FAQ',
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this FAQ?')) return;
    
    try {
      await faqAPI.deleteFaq(id);
      toast({
        title: 'Success',
        description: 'FAQ deleted successfully',
      });
      loadFaqs();
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to delete FAQ',
      });
    }
  };

  const handleToggleActive = async (faq: FAQ) => {
    try {
      await faqAPI.updateFaq(faq.id, { isActive: !faq.isActive });
      loadFaqs();
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to update FAQ status',
      });
    }
  };

  const handleSeedFaqs = async () => {
    try {
      setLoading(true);
      console.log('Manually seeding FAQs...');
      await faqAPI.seedFaqs();
      toast({
        title: 'Success',
        description: 'FAQs seeded successfully',
      });
      loadFaqs();
    } catch (error) {
      console.error('Error seeding FAQs:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to seed FAQs',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">FAQ Management</h2>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleSeedFaqs}>
            <Plus className="h-4 w-4 mr-2" />
            Seed FAQs
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => setEditingFaq(null)}>
                <Plus className="h-4 w-4 mr-2" />
                Add FAQ
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {editingFaq ? 'Edit FAQ' : 'Create New FAQ'}
                </DialogTitle>
              </DialogHeader>
              <FAQForm
                faq={editingFaq}
                onSave={handleSave}
                onCancel={() => {
                  setIsDialogOpen(false);
                  setEditingFaq(null);
                }}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search FAQs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="grid gap-4">
        {loading ? (
          <div className="text-center py-8">Loading FAQs...</div>
        ) : faqs.length === 0 ? (
          <div className="text-center py-8 space-y-4">
            <div className="text-muted-foreground">
              No FAQs found. This could be because:
            </div>
            <div className="text-sm text-muted-foreground space-y-2">
              <div>• The backend server is not running</div>
              <div>• No FAQs have been created yet</div>
              <div>• Database connection issues</div>
            </div>
            <div className="space-y-2">
              <div className="text-sm font-medium">Try these solutions:</div>
              <div className="text-sm text-muted-foreground space-y-1">
                <div>1. Click "Seed FAQs" to add predefined questions</div>
                <div>2. Start the backend server using: <code className="bg-muted px-1 rounded">docker-compose up backend</code></div>
                <div>3. Check the console for API errors</div>
              </div>
            </div>
          </div>
        ) : (
          faqs.map((faq) => (
            <Card key={faq.id}>
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-1">
                    <CardTitle className="text-lg mb-2">{faq.question}</CardTitle>
                    <div className="flex items-center gap-2">
                      <Badge variant={faq.isActive ? 'default' : 'secondary'}>
                        {faq.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        by {faq.createdBy?.name || 'Unknown'}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Switch
                      checked={faq.isActive}
                      onCheckedChange={() => handleToggleActive(faq)}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditingFaq(faq);
                        setIsDialogOpen(true);
                      }}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(faq.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-3">{faq.answer}</p>
                {faq.keywords && faq.keywords.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {faq.keywords.map((keyword, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {keyword}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

interface FAQFormProps {
  faq?: FAQ | null;
  onSave: (data: Partial<FAQ>) => void;
  onCancel: () => void;
}

function FAQForm({ faq, onSave, onCancel }: FAQFormProps) {
  const [question, setQuestion] = useState(faq?.question || '');
  const [answer, setAnswer] = useState(faq?.answer || '');
  const [keywords, setKeywords] = useState(faq?.keywords?.join(', ') || '');
  const [isActive, setIsActive] = useState(faq?.isActive ?? true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      question,
      answer,
      keywords: keywords.split(',').map(k => k.trim()).filter(Boolean),
      isActive,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="question">Question</Label>
        <Input
          id="question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Enter the question..."
          required
        />
      </div>
      
      <div>
        <Label htmlFor="answer">Answer</Label>
        <Textarea
          id="answer"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Enter the answer..."
          rows={4}
          required
        />
      </div>
      
      <div>
        <Label htmlFor="keywords">Keywords (comma-separated)</Label>
        <Input
          id="keywords"
          value={keywords}
          onChange={(e) => setKeywords(e.target.value)}
          placeholder="keyword1, keyword2, keyword3"
        />
      </div>
      
      <div className="flex items-center space-x-2">
        <Switch
          id="isActive"
          checked={isActive}
          onCheckedChange={setIsActive}
        />
        <Label htmlFor="isActive">Active</Label>
      </div>
      
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          <X className="h-4 w-4 mr-2" />
          Cancel
        </Button>
        <Button type="submit">
          <Save className="h-4 w-4 mr-2" />
          Save
        </Button>
      </div>
    </form>
  );
}