import React, { useState, useEffect, useRef } from 'react';
import { Send, Smile, Paperclip, ThumbsDown, Download, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { chatAPI, uploadAPI } from '@/lib/api';
import { format } from 'date-fns';
import EmojiPicker from 'emoji-picker-react';

interface Message {
  id: string;
  content: string;
  sender: 'user' | 'system';
  createdAt: string;
  isUnsatisfactory?: boolean;
  attachmentPath?: string;
  attachmentName?: string;
}

interface Chat {
  id: string;
  title: string;
  messages: Message[];
  isEscalated: boolean;
  createdAt: string;
}

interface ChatInterfaceProps {
  chatId?: string;
  onNewChat?: (chat: Chat) => void;
}

export function ChatInterface({ chatId, onNewChat }: ChatInterfaceProps) {
  const [chat, setChat] = useState<Chat | null>(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [typing, setTyping] = useState(false);
  const [emojiPickerOpen, setEmojiPickerOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (chatId) {
      loadChat();
    }
  }, [chatId]);

  useEffect(() => {
    scrollToBottom();
  }, [chat?.messages]);

  // Simulate typing indicator
  useEffect(() => {
    if (loading) {
      setTyping(true);
      const timer = setTimeout(() => setTyping(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [loading]);

  const loadChat = async () => {
    if (!chatId) return;
    
    try {
      const response = await chatAPI.getChat(chatId);
      setChat(response.data);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to load chat',
      });
    }
  };

  const createNewChat = async () => {
    if (!message.trim()) return;

    try {
      setLoading(true);
      const response = await chatAPI.createChat({ title: message.slice(0, 50) });
      const newChat = response.data;
      
      // Send the first message
      await sendMessage(newChat.id, message);
      
      if (onNewChat) {
        onNewChat(newChat);
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to create chat',
      });
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async (targetChatId?: string, content?: string) => {
    const chatIdToUse = targetChatId || chatId;
    const messageContent = content || message;
    
    if (!chatIdToUse || !messageContent.trim()) return;

    try {
      setLoading(true);
      const response = await chatAPI.sendMessage(chatIdToUse, {
        content: messageContent,
        attachmentPath: selectedFile ? await uploadFile(selectedFile) : undefined,
      });
      
      // Update chat with new message
      if (chat) {
        setChat({
          ...chat,
          messages: [...chat.messages, response.data],
        });
      }
      
      setMessage('');
      setSelectedFile(null);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to send message',
      });
    } finally {
      setLoading(false);
    }
  };

  const uploadFile = async (file: File): Promise<string> => {
    const response = await uploadAPI.uploadFile(file);
    return response.data.path;
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file size (2MB limit)
    if (file.size > 2 * 1024 * 1024) {
      toast({
        variant: 'destructive',
        title: 'File too large',
        description: 'Please select a file smaller than 2MB',
      });
      return;
    }

    // Validate file type
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowedTypes.includes(file.type)) {
      toast({
        variant: 'destructive',
        title: 'Invalid file type',
        description: 'Please select a PDF or Word document',
      });
      return;
    }

    setSelectedFile(file);
    toast({
      title: 'File selected',
      description: `${file.name} is ready to send`,
    });
  };

  const removeSelectedFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const markUnsatisfactory = async (messageId: string) => {
    try {
      await chatAPI.markUnsatisfactory(messageId);
      toast({
        title: 'Feedback received',
        description: 'Thank you for your feedback. We\'ll improve our responses.',
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to submit feedback',
      });
    }
  };

  const onEmojiSelect = (emojiData: any) => {
    setMessage(prev => prev + emojiData.emoji);
    setEmojiPickerOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (chatId) {
      sendMessage();
    } else {
      createNewChat();
    }
  };

  if (!chatId) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            Start a New Conversation
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col h-full">
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                <Send className="h-8 w-8 text-primary" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  How can we help you today?
                </h3>
                <p className="text-muted-foreground">
                  Type your question below to start a conversation with our support team.
                </p>
              </div>
            </div>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            {selectedFile && (
              <div className="flex items-center gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <Paperclip className="h-4 w-4 text-blue-600" />
                <span className="text-sm text-blue-700 dark:text-blue-300 flex-1">
                  {selectedFile.name}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={removeSelectedFile}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )}
            
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Input
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can we help you today?"
                  disabled={loading}
                  className="pr-20"
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={loading}
                  >
                    <Paperclip className="h-4 w-4" />
                  </Button>
                  <Popover open={emojiPickerOpen} onOpenChange={setEmojiPickerOpen}>
                    <PopoverTrigger asChild>
                      <Button type="button" variant="ghost" size="sm">
                        <Smile className="h-4 w-4" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="end">
                      <EmojiPicker onEmojiClick={onEmojiSelect} />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
              <Button type="submit" disabled={loading || (!message.trim() && !selectedFile)}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CardTitle className="truncate">{chat?.title}</CardTitle>
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          </div>
          {chat?.isEscalated && (
            <Badge variant="destructive">Escalated</Badge>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col p-0">
        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4">
            {chat?.messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${
                  msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
                }`}
              >
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="text-xs">
                    {msg.sender === 'user' ? 'U' : 'S'}
                  </AvatarFallback>
                </Avatar>
                <div className={`flex flex-col gap-1 max-w-[80%] ${
                  msg.sender === 'user' ? 'items-end' : 'items-start'
                }`}>
                  <div
                    className={`rounded-2xl px-4 py-3 shadow-sm ${
                      msg.sender === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted border'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                    {msg.attachmentName && (
                      <div className="mt-3 p-3 bg-background/20 rounded-lg">
                        <div className="flex items-center gap-2">
                          <Paperclip className="h-4 w-4" />
                          <span className="text-xs font-medium">{msg.attachmentName}</span>
                          <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                            <Download className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(msg.createdAt), 'HH:mm')}
                    </span>
                    {msg.sender === 'system' && !msg.isUnsatisfactory && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => markUnsatisfactory(msg.id)}
                        className="h-6 px-2 text-muted-foreground hover:text-foreground"
                      >
                        <ThumbsDown className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
            
            {typing && (
              <div className="flex gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="text-xs">S</AvatarFallback>
                </Avatar>
                <div className="flex items-center gap-1 p-3 bg-muted rounded-2xl">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}
          </div>
          <div ref={messagesEndRef} />
        </ScrollArea>
        
        <div className="p-4 border-t">
          <form onSubmit={handleSubmit} className="space-y-4">
            {selectedFile && (
              <div className="flex items-center gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <Paperclip className="h-4 w-4 text-blue-600" />
                <span className="text-sm text-blue-700 dark:text-blue-300 flex-1">
                  {selectedFile.name}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={removeSelectedFile}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )}
            
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Input
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Type your message..."
                  disabled={loading}
                  className="pr-20"
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={loading}
                  >
                    <Paperclip className="h-4 w-4" />
                  </Button>
                  <Popover open={emojiPickerOpen} onOpenChange={setEmojiPickerOpen}>
                    <PopoverTrigger asChild>
                      <Button type="button" variant="ghost" size="sm">
                        <Smile className="h-4 w-4" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="end">
                      <EmojiPicker onEmojiClick={onEmojiSelect} />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
              <Button type="submit" disabled={loading || (!message.trim() && !selectedFile)}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </div>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}