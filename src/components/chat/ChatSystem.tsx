/**
 * Real-time Chat System
 * نظام المحادثات الفوري بين المحامين والعملاء
 */

"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Send,
  Paperclip,
  Smile,
  MoreVertical,
  Phone,
  Video,
  Info,
  Check,
  CheckCheck,
  Image,
  FileText,
  Clock,
  User,
  Search,
  Plus,
} from "lucide-react";

interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  content: string;
  type: 'text' | 'image' | 'file' | 'system';
  attachmentUrl?: string;
  attachmentName?: string;
  isRead: boolean;
  createdAt: string;
}

interface Conversation {
  id: string;
  participantId: string;
  participantName: string;
  participantAvatar?: string;
  participantRole?: 'lawyer' | 'client' | 'office';
  lastMessage?: Message;
  unreadCount: number;
  isOnline: boolean;
  isTyping: boolean;
  consultationId?: string;
}

const mockConversations: Conversation[] = [
  {
    id: "conv-1",
    participantId: "lawyer-1",
    participantName: "أحمد محمود عبد العليم",
    participantRole: "lawyer",
    lastMessage: {
      id: "msg-1",
      conversationId: "conv-1",
      senderId: "lawyer-1",
      senderName: "أحمد محمود عبد العليم",
      content: "مرحباً، لقد راجعت الملف وأحتاج بعض التفاصيل الإضافية حول العقد.",
      type: "text",
      isRead: true,
      createdAt: new Date(Date.now() - 10 * 60000).toISOString(),
    },
    unreadCount: 0,
    isOnline: true,
    isTyping: false,
    consultationId: "consult-1",
  },
  {
    id: "conv-2",
    participantId: "client-1",
    participantName: "محمد أحمد سالم",
    participantRole: "client",
    lastMessage: {
      id: "msg-2",
      conversationId: "conv-2",
      senderId: "client-1",
      senderName: "محمد أحمد سالم",
      content: "شكراً على المساعدة! متى يمكننا حجز موعد آخر؟",
      type: "text",
      isRead: false,
      createdAt: new Date(Date.now() - 30 * 60000).toISOString(),
    },
    unreadCount: 2,
    isOnline: false,
    isTyping: true,
    consultationId: "consult-2",
  },
  {
    id: "conv-3",
    participantId: "office-1",
    participantName: "مكتب النخبة القانونية",
    participantRole: "office",
    lastMessage: {
      id: "msg-3",
      conversationId: "conv-3",
      senderId: "office-1",
      senderName: "مكتب النخبة القانونية",
      content: "تم تحديد مقابلة يوم الأحد القادم الساعة 10 صباحاً.",
      type: "text",
      isRead: true,
      createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
    },
    unreadCount: 0,
    isOnline: true,
    isTyping: false,
  },
];

const mockMessages: Record<string, Message[]> = {
  "conv-1": [
    {
      id: "msg-1-1",
      conversationId: "conv-1",
      senderId: "current-user",
      senderName: "أنت",
      content: "السلام عليكم، لدي استفسار بخصوص عقد شركة تضامن",
      type: "text",
      isRead: true,
      createdAt: new Date(Date.now() - 3600000).toISOString(),
    },
    {
      id: "msg-1-2",
      conversationId: "conv-1",
      senderId: "lawyer-1",
      senderName: "أحمد محمود عبد العليم",
      content: "وعليكم السلام، تفضل بسؤالك وسأساعدك باذن الله.",
      type: "text",
      isRead: true,
      createdAt: new Date(Date.now() - 3500000).toISOString(),
    },
    {
      id: "msg-1-3",
      conversationId: "conv-1",
      senderId: "current-user",
      senderName: "أنت",
      content: "أريد معرفة الشروط اللازمة لتأسيس شركة تضامن وما هي المسؤوليات؟",
      type: "text",
      isRead: true,
      createdAt: new Date(Date.now() - 3400000).toISOString(),
    },
    {
      id: "msg-1-4",
      conversationId: "conv-1",
      senderId: "lawyer-1",
      senderName: "أحمد محمود عبد العليم",
      content: "مرحباً، لقد راجعت الملف وأحتاج بعض التفاصيل الإضافية حول العقد.",
      type: "text",
      isRead: true,
      createdAt: new Date(Date.now() - 10 * 60000).toISOString(),
    },
  ],
};

export function ChatSystem() {
  const [conversations, setConversations] = useState<Conversation[]>(mockConversations);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load messages when conversation changes
  useEffect(() => {
    if (selectedConversation) {
      setMessages(mockMessages[selectedConversation.id] || []);
      
      // Mark as read
      setConversations(prev =>
        prev.map(c => 
          c.id === selectedConversation.id ? { ...c, unreadCount: 0 } : c
        )
      );
    }
  }, [selectedConversation]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = () => {
    if (!newMessage.trim() || !selectedConversation) return;

    const message: Message = {
      id: `msg-${Date.now()}`,
      conversationId: selectedConversation.id,
      senderId: "current-user",
      senderName: "أنت",
      content: newMessage.trim(),
      type: "text",
      isRead: false,
      createdAt: new Date().toISOString(),
    };

    setMessages(prev => [...prev, message]);
    
    // Update conversation's last message
    setConversations(prev =>
      prev.map(c =>
        c.id === selectedConversation.id
          ? { ...c, lastMessage: message }
          : c
      )
    );

    setNewMessage("");

    // Simulate reply after 2 seconds (in production, this would be WebSocket)
    setTimeout(() => {
      const reply: Message = {
        id: `msg-reply-${Date.now()}`,
        conversationId: selectedConversation.id,
        senderId: selectedConversation.participantId,
        senderName: selectedConversation.participantName,
        content: getAutoReply(selectedConversation.participantRole),
        type: "text",
        isRead: true,
        createdAt: new Date().toISOString(),
      };
      
      setMessages(prev => [...prev, reply]);
      setConversations(prev =>
        prev.map(c =>
          c.id === selectedConversation.id
            ? { ...c, lastMessage: reply }
            : c
        )
      );
    }, 2000);
  };

  const getAutoReply = (role?: string): string => {
    const replies = {
      lawyer: [
        "شكراً على تواصلك. سأراجع الملف وأرد عليك قريباً.",
        "ملاحظة جيدة، دعني أوضح لك هذه النقطة...",
        "يمكننا مناقشة هذا بالتفصيل في الاستشارة القادمة.",
      ],
      client: [
        "شكراً على المساعدة!",
        "فهمت، هل يمكنني الحصول على مزيد من التفاصيل؟",
        "متى يمكننا حجز موعد آخر؟",
      ],
      office: [
        "سيتم التواصل معك قريباً بشأن طلبك.",
        "يرجى إرسال السيرة الذاتية إلى بريدنا الإلكتروني.",
        "تم استلام رسالتك وجاري المراجعة.",
      ],
    };

    const roleReplies = replies[role as keyof typeof replies] || replies.client;
    return roleReplies[Math.floor(Math.random() * roleReplies.length)];
  };

  const filteredConversations = conversations.filter(conv =>
    conv.participantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conv.lastMessage?.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalUnread = conversations.reduce((sum, c) => sum + c.unreadCount, 0);

  return (
    <>
      {/* Floating Chat Button */}
      <Dialog open={isChatOpen} onOpenChange={setIsChatOpen}>
        <DialogTrigger asChild>
          <Button
            size="lg"
            className="fixed bottom-6 left-6 z-50 rounded-full w-16 h-16 shadow-lg bg-gradient-to-r from-zameel-teal to-blue-600 hover:from-zameel-teal/90 hover:to-blue-600/90 p-0"
          >
            <div className="relative">
              <Send className="h-6 w-6 text-white rotate-[-45deg]" />
              {totalUnread > 0 && (
                <span className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center animate-bounce">
                  {totalUnread > 9 ? '9+' : totalUnread}
                </span>
              )}
            </div>
          </Button>
        </DialogTrigger>

        <DialogContent className="sm:max-w-5xl max-h-[90vh] p-0 overflow-hidden">
          <DialogHeader className="p-4 border-b">
            <DialogTitle className="flex items-center gap-2">
              <Send className="h-5 w-5 text-zameel-teal" />
              الرسائل والمحادثات
              {totalUnread > 0 && (
                <Badge variant="secondary">{totalUnread} غير مقروءة</Badge>
              )}
            </DialogTitle>
          </DialogHeader>

          <div className="flex h-[calc(90vh-80px)]">
            {/* Conversations List */}
            <div className="w-80 border-l flex flex-col bg-muted/30">
              {/* Search */}
              <div className="p-3 border-b">
                <div className="relative">
                  <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="بحث في المحادثات..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pr-9 h-9"
                  />
                </div>
              </div>

              {/* New Conversation Button */}
              <div className="p-3 border-b">
                <Button variant="outline" className="w-full justify-start gap-2">
                  <Plus className="h-4 w-4" />
                  محادثة جديدة
                </Button>
              </div>

              {/* Conversations */}
              <div className="flex-1 overflow-y-auto">
                {filteredConversations.map((conversation) => (
                  <button
                    key={conversation.id}
                    onClick={() => setSelectedConversation(conversation)}
                    className={`w-full p-4 flex items-start gap-3 hover:bg-background transition-colors text-right border-b ${
                      selectedConversation?.id === conversation.id ? 'bg-primary/5' : ''
                    }`}
                  >
                    {/* Avatar */}
                    <div className="relative shrink-0">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold ${
                        conversation.participantRole === 'lawyer' ? 'bg-zameel-teal' :
                        conversation.participantRole === 'office' ? 'bg-zameel-navy' :
                        'bg-gray-500'
                      }`}>
                        {conversation.participantName.charAt(0)}
                      </div>
                      {conversation.isOnline && (
                        <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-background" />
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-sm truncate">
                          {conversation.participantName}
                        </span>
                        <span className="text-[10px] text-muted-foreground shrink-0">
                          {formatTime(conversation.lastMessage?.createdAt)}
                        </span>
                      </div>
                      
                      <p className="text-xs text-muted-foreground truncate">
                        {conversation.lastMessage?.content}
                      </p>

                      <div className="flex items-center justify-between">
                        {conversation.isTyping ? (
                          <span className="text-xs text-primary animate-pulse">يكتب...</span>
                        ) : (
                          <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                            {conversation.participantRole === 'lawyer' ? 'محامي' :
                             conversation.participantRole === 'office' ? 'مكتب' : 'عميل'}
                          </Badge>
                        )}
                        
                        {conversation.unreadCount > 0 && (
                          <span className="min-w-5 h-5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center px-1.5">
                            {conversation.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col">
              {selectedConversation ? (
                <>
                  {/* Chat Header */}
                  <div className="p-4 border-b flex items-center justify-between bg-background">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${
                        selectedConversation.participantRole === 'lawyer' ? 'bg-zameel-teal' :
                        selectedConversation.participantRole === 'office' ? 'bg-zameel-navy' :
                        'bg-gray-500'
                      }`}>
                        {selectedConversation.participantName.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-semibold text-sm">{selectedConversation.participantName}</h3>
                        <p className="text-xs text-muted-foreground">
                          {selectedConversation.isOnline ? (
                            <span className="text-green-500">متاح الآن</span>
                          ) : (
                            'غير متاح'
                          )}
                          {selectedConversation.consultationId && ' • استشارة نشطة'}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" title="مكالمة صوتية">
                        <Phone className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" title="مكالمة فيديو">
                        <Video className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" title="مزيد">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-muted/20">
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.senderId === 'current-user' ? 'justify-start' : 'justify-end'}`}
                      >
                        <div className={`max-w-[70%] ${message.senderId === 'current-user' ? 'order-1' : ''}`}>
                          <div className={`rounded-2xl px-4 py-2 ${
                            message.senderId === 'current-user'
                              ? 'bg-zameel-teal text-white'
                              : 'bg-background border shadow-sm'
                          }`}>
                            {message.type === 'text' && (
                              <p className="text-sm leading-relaxed">{message.content}</p>
                            )}
                            {message.type === 'file' && (
                              <div className="flex items-center gap-2">
                                <FileText className="h-4 w-4" />
                                <span className="text-sm">{message.attachmentName}</span>
                              </div>
                            )}
                          </div>
                          
                          <div className={`flex items-center gap-1 mt-1 ${
                            message.senderId === 'current-user' ? 'justify-start' : 'justify-end'
                          }`}>
                            <span className="text-[10px] text-muted-foreground">
                              {formatTime(message.createdAt)}
                            </span>
                            {message.senderId === 'current-user' && (
                              message.isRead ? (
                                <CheckCheck className="h-3 w-3 text-primary" />
                              ) : (
                                <Check className="h-3 w-3 text-muted-foreground" />
                              )
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                    
                    {selectedConversation.isTyping && (
                      <div className="flex justify-end">
                        <div className="bg-background border rounded-2xl px-4 py-2 shadow-sm">
                          <div className="flex gap-1">
                            <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                            <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                            <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                          </div>
                        </div>
                      </div>
                    )}
                    
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Input Area */}
                  <div className="p-4 border-t bg-background">
                    <div className="flex items-end gap-2">
                      <Button variant="ghost" size="icon" className="shrink-0">
                        <Paperclip className="h-5 w-5" />
                      </Button>
                      
                      <div className="flex-1 relative">
                        <Input
                          placeholder="اكتب رسالتك..."
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                          className="min-h-[44px] pr-10"
                          rows={1}
                        />
                        <Button variant="ghost" size="icon" className="absolute left-1 bottom-1">
                          <Smile className="h-4 w-4" />
                        </Button>
                      </div>
                      
                      <Button
                        onClick={sendMessage}
                        disabled={!newMessage.trim()}
                        className="shrink-0 h-11 w-11 rounded-full p-0 bg-zameel-teal hover:bg-zameel-teal/90"
                      >
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </>
              ) : (
                /* Empty State */
                <div className="flex-1 flex items-center justify-center text-muted-foreground">
                  <div className="text-center space-y-3">
                    <Send className="h-16 w-16 mx-auto opacity-20" />
                    <p>اختر محادثة للبدء</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

function formatTime(dateString?: string): string {
  if (!dateString) return '';
  
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  
  if (diffMins < 1) return 'الآن';
  if (diffMins < 60) return `منذ ${diffMins}د`;
  
  return date.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
}
