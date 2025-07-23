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
    console.log('FAQManagement component mounted, loading FAQs...');
    loadFaqs();
  }, [searchTerm]);

  useEffect(() => {
    console.log('FAQs updated:', faqs.length, 'items');
  }, [faqs]);

  const loadFaqs = async () => {
    setLoading(true);
    console.log('Loading FAQs with params:', { search: searchTerm || undefined, limit: 100 });
    console.log('API Base URL:', import.meta.env.VITE_API_URL);
    
    let usesMockData = false;
    
    try {
      const response = await faqAPI.getFaqs({ 
        search: searchTerm || undefined,
        limit: 100 
      });
      
      console.log('API Response received:', response);
      
      // Check if response is valid JSON data (not HTML)
      const isValidApiResponse = response.data && 
        typeof response.data === 'object' && 
        !response.data.toString().includes('<!DOCTYPE html>');
      
      if (!isValidApiResponse) {
        console.warn('API returned HTML instead of JSON, falling back to mock data');
        throw new Error('Invalid API response format');
      }
      
      // Handle different response structures
      let faqsData: FAQ[] = [];
      
      if (response.data.faqs && Array.isArray(response.data.faqs)) {
        faqsData = response.data.faqs;
      } else if (Array.isArray(response.data)) {
        faqsData = response.data;
      } else {
        console.warn('Unexpected API response structure, falling back to mock data');
        throw new Error('Unexpected response structure');
      }
      
      // Ensure each FAQ has safe defaults
      const safeFaqs = faqsData.map(faq => ({
        ...faq,
        keywords: faq.keywords || [],
        createdBy: faq.createdBy || { id: 'unknown', name: 'Unknown' }
      }));
      
      setFaqs(safeFaqs);
      console.log('Successfully loaded', safeFaqs.length, 'FAQs from API');
      
    } catch (apiError) {
      console.log('API call failed, using mock data. Error:', apiError);
      usesMockData = true;
      
      // Use mock data when backend is not available
      const mockFaqs: FAQ[] = [
          {
            id: '1',
            question: 'How do I charge my electric scooter?',
            answer: 'To charge your electric scooter, follow these steps: 1) Ensure the scooter is turned off, 2) Connect the charger to the charging port (usually located under a rubber cover), 3) Plug the charger into a wall outlet, 4) The LED indicator will show red while charging and green when fully charged. A full charge typically takes 3-6 hours.',
            keywords: ['charge', 'charging', 'battery', 'charger', 'plug', 'power'],
            isActive: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            createdBy: { id: 'admin', name: 'Admin User' }
          },
          {
            id: '2',
            question: 'What is the maximum speed of the scooter?',
            answer: 'Most electric scooters have a maximum speed between 15-25 mph (24-40 km/h), depending on the model. The speed can be affected by factors like rider weight, terrain, battery level, and weather conditions. Always check your local laws for speed limits on electric scooters.',
            keywords: ['speed', 'maximum', 'fast', 'mph', 'kmh', 'velocity'],
            isActive: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            createdBy: { id: 'admin', name: 'Admin User' }
          },
          {
            id: '3',
            question: 'How far can I travel on a single charge?',
            answer: 'The range on a single charge varies by model but typically ranges from 15-40 miles (24-64 km). Factors affecting range include: rider weight, terrain (hills reduce range), riding style, weather conditions, and battery age. For best range, maintain steady speeds and keep tires properly inflated.',
            keywords: ['range', 'distance', 'miles', 'kilometers', 'travel', 'battery life'],
            isActive: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            createdBy: { id: 'admin', name: 'Admin User' }
          },
          {
            id: '4',
            question: 'How do I fold/unfold my scooter?',
            answer: 'To fold: 1) Ensure the scooter is off and stable, 2) Locate the folding mechanism (usually a lever or latch near the stem base), 3) Release the latch and gently fold the stem down. To unfold: 1) Lift the stem upright, 2) Ensure it clicks or locks into place, 3) Check that it\'s securely locked before riding.',
            keywords: ['fold', 'unfold', 'folding', 'compact', 'storage', 'mechanism'],
            isActive: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            createdBy: { id: 'admin', name: 'Admin User' }
          },
          {
            id: '5',
            question: 'What should I do if my scooter won\'t turn on?',
            answer: 'If your scooter won\'t turn on, try these troubleshooting steps: 1) Check if the battery is charged, 2) Ensure all connections are secure, 3) Look for any error codes on the display, 4) Try turning it off and on again, 5) Check if the power button needs to be held for a few seconds. If none of these work, contact customer support.',
            keywords: ['won\'t turn on', 'power', 'not working', 'dead', 'troubleshooting', 'error'],
            isActive: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            createdBy: { id: 'admin', name: 'Admin User' }
          },
          {
            id: '6',
            question: 'How do I maintain my electric scooter?',
            answer: 'Regular maintenance includes: 1) Keep the scooter clean and dry, 2) Check tire pressure regularly, 3) Tighten loose bolts and screws, 4) Keep the battery charged (don\'t let it completely drain), 5) Store in a dry place, 6) Check brakes regularly, 7) Lubricate moving parts as needed. Schedule professional maintenance every 6 months or 500 miles.',
            keywords: ['maintenance', 'care', 'clean', 'service', 'upkeep', 'repair'],
            isActive: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            createdBy: { id: 'admin', name: 'Admin User' }
          },
          {
            id: '7',
            question: 'What safety gear should I wear?',
            answer: 'Essential safety gear includes: 1) Helmet (most important - always wear one), 2) Knee and elbow pads, 3) Reflective clothing for visibility, 4) Closed-toe shoes with good grip, 5) Gloves for better grip. Always follow local traffic laws and ride defensively. Consider additional lighting for night riding.',
            keywords: ['safety', 'helmet', 'gear', 'protection', 'pads', 'clothing'],
            isActive: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            createdBy: { id: 'admin', name: 'Admin User' }
          },
          {
            id: '8',
            question: 'Can I ride my scooter in the rain?',
            answer: 'Most electric scooters have some water resistance (IP rating), but it\'s generally not recommended to ride in heavy rain. Light drizzle may be okay for some models, but always check your scooter\'s IP rating. Rain reduces traction, visibility, and can damage electrical components. If you must ride in wet conditions, go slowly and avoid puddles.',
            keywords: ['rain', 'water', 'wet', 'weather', 'waterproof', 'IP rating'],
            isActive: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            createdBy: { id: 'admin', name: 'Admin User' }
          },
          {
            id: '9',
            question: 'How do I check my scooter\'s tire pressure?',
            answer: 'To check tire pressure: 1) Locate the recommended PSI on the tire sidewall, 2) Use a tire pressure gauge or pump with gauge, 3) Remove the valve cap and press the gauge firmly onto the valve, 4) Read the pressure and compare to recommended PSI, 5) Add or release air as needed. Check pressure weekly for optimal performance and safety.',
            keywords: ['tire pressure', 'PSI', 'tires', 'gauge', 'air', 'inflation'],
            isActive: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            createdBy: { id: 'admin', name: 'Admin User' }
          },
          {
            id: '10',
            question: 'What\'s the weight limit for the scooter?',
            answer: 'Weight limits vary by model but typically range from 220-330 lbs (100-150 kg). Exceeding the weight limit can affect performance, safety, and warranty coverage. The weight limit includes the rider plus any cargo. Always check your specific model\'s specifications in the user manual for exact limits.',
            keywords: ['weight limit', 'capacity', 'maximum weight', 'load', 'rider weight'],
            isActive: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            createdBy: { id: 'admin', name: 'Admin User' }
          }
        ];
        
        // Filter by search term if provided
        const filteredFaqs = searchTerm 
          ? mockFaqs.filter(faq => 
              faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
              faq.answer.toLowerCase().includes(searchTerm.toLowerCase()) ||
              faq.keywords.some(keyword => keyword.toLowerCase().includes(searchTerm.toLowerCase()))
            )
          : mockFaqs;
        
        setFaqs(filteredFaqs);
        console.log('Successfully loaded', filteredFaqs.length, 'mock FAQs');
        
        if (usesMockData) {
          toast({
            title: 'Demo Mode',
            description: 'Using mock data. Start backend server for full functionality.',
          });
        }
    }
    
    setLoading(false);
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