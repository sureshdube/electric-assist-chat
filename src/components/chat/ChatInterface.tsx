import * as React from 'react';
import { Send, Smile, Paperclip, ThumbsDown } from 'lucide-react';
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
import data from '@emoji-mart/data';
import Picker from '@emoji-mart/react';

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
  const [chat, setChat] = React.useState<Chat | null>(null);
  const [message, setMessage] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [emojiPickerOpen, setEmojiPickerOpen] = React.useState(false);
  const { toast } = useToast();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  React.useEffect(() => {
    if (chatId) {
      loadChat();
    }
  }, [chatId]);

  React.useEffect(() => {
    scrollToBottom();
  }, [chat?.messages]);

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
    const messageContent = content || message;
    const targetId = targetChatId || chatId;
    
    if (!messageContent.trim() || !targetId) return;

    try {
      setLoading(true);
      const response = await chatAPI.sendMessage(targetId, { content: messageContent });
      setChat(response.data);
      setMessage('');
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

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !chatId) return;

    try {
      setUploading(true);
      const uploadResponse = await uploadAPI.uploadFile(file);
      const { filename, path } = uploadResponse.data;
      
      await chatAPI.sendMessage(chatId, {
        content: `📎 ${file.name}`,
        attachmentPath: path,
        attachmentName: filename,
      });
      
      loadChat();
      toast({
        title: 'Success',
        description: 'File uploaded successfully',
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to upload file',
      });
    } finally {
      setUploading(false);
    }
  };

  const markUnsatisfactory = async (messageId: string) => {
    try {
      await chatAPI.markUnsatisfactory(messageId);
      loadChat();
      toast({
        title: 'Feedback recorded',
        description: 'Thank you for your feedback',
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to record feedback',
      });
    }
  };

  const onEmojiSelect = (emoji: any) => {
    setMessage(prev => prev + emoji.native);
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
          <CardTitle>Start a New Conversation</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col h-full">
          <div className="flex-1 flex items-center justify-center">
            <p className="text-muted-foreground text-center">
              Type your question below to start a conversation with our support team.
            </p>
          </div>
          <form onSubmit={handleSubmit} className="flex gap-2">
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="How can we help you today?"
              disabled={loading}
            />
            <Popover open={emojiPickerOpen} onOpenChange={setEmojiPickerOpen}>
              <PopoverTrigger asChild>
                <Button type="button" variant="outline" size="icon">
                  <Smile className="h-4 w-4" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="end">
                <Picker data={data} onEmojiSelect={onEmojiSelect} />
              </PopoverContent>
            </Popover>
            <Button type="submit" disabled={loading || !message.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="truncate">{chat?.title}</CardTitle>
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
                  <AvatarFallback>
                    {msg.sender === 'user' ? 'U' : 'S'}
                  </AvatarFallback>
                </Avatar>
                <div className={`flex flex-col gap-1 max-w-[80%] ${
                  msg.sender === 'user' ? 'items-end' : 'items-start'
                }`}>
                  <div
                    className={`rounded-lg px-3 py-2 ${
                      msg.sender === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                    {msg.attachmentName && (
                      <div className="mt-2 p-2 bg-background/20 rounded text-xs">
                        📎 {msg.attachmentName}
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
                        className="h-6 px-2"
                      >
                        <ThumbsDown className="h-3 w-3" />
                      </Button>
                    )}
                    {msg.isUnsatisfactory && (
                      <Badge variant="outline" className="text-xs">
                        Marked as unhelpful
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div ref={messagesEndRef} />
        </ScrollArea>
        
        <div className="p-4 border-t">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <div className="flex-1 flex gap-2">
              <Input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your message..."
                disabled={loading}
              />
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                className="hidden"
                accept="image/*,.pdf,.doc,.docx"
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                <Paperclip className="h-4 w-4" />
              </Button>
              <Popover open={emojiPickerOpen} onOpenChange={setEmojiPickerOpen}>
                <PopoverTrigger asChild>
                  <Button type="button" variant="outline" size="icon">
                    <Smile className="h-4 w-4" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="end">
                  <Picker data={data} onEmojiSelect={onEmojiSelect} />
                </PopoverContent>
              </Popover>
            </div>
            <Button type="submit" disabled={loading || !message.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}