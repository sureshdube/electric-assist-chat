import * as React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ChatInterface } from '@/components/chat/ChatInterface';
import { FAQDisplay } from '@/components/faq/FAQDisplay';

const Chat: React.FC = () => {
  const [selectedChatId, setSelectedChatId] = React.useState<string | undefined>();

  return (
    <div className="p-6 h-full">
      <Tabs defaultValue="chat" className="h-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="chat">Live Chat</TabsTrigger>
          <TabsTrigger value="faq">FAQ</TabsTrigger>
        </TabsList>
        <TabsContent value="chat" className="h-full mt-4">
          <ChatInterface 
            chatId={selectedChatId}
            onNewChat={(chat) => setSelectedChatId(chat.id)}
          />
        </TabsContent>
        <TabsContent value="faq" className="mt-4">
          <FAQDisplay />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Chat;