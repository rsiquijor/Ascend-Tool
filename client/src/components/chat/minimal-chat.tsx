import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageCircle, Send, X, Bot, User, Minus, Maximize2, Minimize2 } from "lucide-react";

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

// Simple markdown formatter for better display
const formatMessage = (content: string) => {
  return content
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/• /g, '• ')
    .replace(/\n/g, '<br />')
    .replace(/#{1,6} (.*?)(<br \/>|$)/g, '<strong>$1</strong><br />')
    .replace(/(\d+\. )/g, '<strong>$1</strong>');
};

export function MinimalChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [size, setSize] = useState({ width: 384, height: 500 }); // Default w-96 h-[500px]
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeHandle, setResizeHandle] = useState('');
  const chatWindowRef = useRef<HTMLDivElement>(null);
  
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Hello! I\'m your **ASCEND AI Assist**. I can help you with:\n\n• **Digital transformation guidance**\n• **ASCEND framework insights**\n• **Project-specific recommendations**\n• **Best practices and next steps**\n\nWhat would you like to explore today?'
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Drag functionality
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!chatWindowRef.current) return;
    
    const rect = chatWindowRef.current.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
    setIsDragging(true);
  };

  // Resize functionality
  const handleResizeMouseDown = (e: React.MouseEvent, handle: string) => {
    e.stopPropagation();
    setIsResizing(true);
    setResizeHandle(handle);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (isDragging && !isResizing) {
      const newX = e.clientX - dragOffset.x;
      const newY = e.clientY - dragOffset.y;
      
      // Keep window within viewport bounds
      const maxX = window.innerWidth - size.width;
      const maxY = window.innerHeight - size.height;
      
      setPosition({
        x: Math.max(0, Math.min(newX, maxX)),
        y: Math.max(0, Math.min(newY, maxY))
      });
    } else if (isResizing && chatWindowRef.current) {
      const rect = chatWindowRef.current.getBoundingClientRect();
      let newWidth = size.width;
      let newHeight = size.height;
      let newX = position.x;
      let newY = position.y;

      // Handle different resize directions
      if (resizeHandle.includes('right')) {
        newWidth = Math.max(300, e.clientX - rect.left);
      }
      if (resizeHandle.includes('left')) {
        const newLeft = e.clientX;
        newWidth = Math.max(300, rect.right - newLeft);
        newX = Math.min(newLeft, rect.right - 300);
      }
      if (resizeHandle.includes('bottom')) {
        newHeight = Math.max(200, e.clientY - rect.top);
      }
      if (resizeHandle.includes('top')) {
        const newTop = e.clientY;
        newHeight = Math.max(200, rect.bottom - newTop);
        newY = Math.min(newTop, rect.bottom - 200);
      }

      // Keep within viewport bounds
      newWidth = Math.min(newWidth, window.innerWidth - newX);
      newHeight = Math.min(newHeight, window.innerHeight - newY);

      setSize({ width: newWidth, height: newHeight });
      if (resizeHandle.includes('left') || resizeHandle.includes('top')) {
        setPosition({ x: newX, y: newY });
      }
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setIsResizing(false);
    setResizeHandle('');
  };

  useEffect(() => {
    if (isDragging || isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, isResizing, dragOffset, size, position, resizeHandle]);

  // Initialize position when window opens
  useEffect(() => {
    if (isOpen && position.x === 0 && position.y === 0) {
      setPosition({
        x: window.innerWidth / 2 - size.width / 2, // center horizontally
        y: window.innerHeight / 2 - size.height / 2  // center vertically
      });
    }
  }, [isOpen, size]);

  const sendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString() + '-user',
      role: 'user',
      content: inputValue,
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ message: inputValue }),
      });

      if (response.ok) {
        const data = await response.json();
        const assistantMessage: ChatMessage = {
          id: Date.now().toString() + '-assistant',
          role: 'assistant',
          content: data.response || "I received your message but couldn't generate a response.",
        };
        setMessages(prev => [...prev, assistantMessage]);
      } else {
        const errorMessage: ChatMessage = {
          id: Date.now().toString() + '-error',
          role: 'assistant',
          content: `Error: ${response.status}. ${response.status === 401 ? 'Please make sure you are logged in.' : 'Please try again.'}`,
        };
        setMessages(prev => [...prev, errorMessage]);
      }
    } catch (error) {
      const errorMessage: ChatMessage = {
        id: Date.now().toString() + '-error',
        role: 'assistant',
        content: 'Connection error. Please check your internet and try again.',
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative">
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center justify-center gap-1 whitespace-nowrap text-sm ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-input hover:bg-accent hover:text-accent-foreground h-9 rounded-md px-2 bg-[#2094f3] text-[#fcfbf7] font-semibold"
      >
        <MessageCircle className="h-4 w-4" />
        AI Assist
      </Button>
      {isOpen && (
        <div className="fixed inset-0 z-50 pointer-events-none">
          <Card 
            ref={chatWindowRef}
            className={`absolute flex flex-col pointer-events-auto shadow-2xl border-2 ${
              isMaximized 
                ? 'inset-4' 
                : isMinimized 
                  ? 'h-12' 
                  : ''
            } ${isDragging ? 'cursor-grabbing' : ''}`}
            style={isMaximized ? {} : {
              left: `${position.x}px`,
              top: `${position.y}px`,
              width: isMinimized ? '320px' : `${size.width}px`,
              height: isMinimized ? '48px' : `${size.height}px`,
            }}
          >
            <CardHeader 
              className="pb-2 cursor-grab active:cursor-grabbing select-none border-b"
              onMouseDown={handleMouseDown}
            >
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm flex items-center">
                  <Bot className="h-4 w-4 mr-2 text-primary" />
                  ASCEND AI Assistant
                </CardTitle>
                <div className="flex space-x-1">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => setIsMinimized(!isMinimized)}
                    className="h-6 w-6 p-0"
                  >
                    <Minus className="h-3 w-3" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => setIsMaximized(!isMaximized)}
                    className="h-6 w-6 p-0"
                  >
                    {isMaximized ? <Minimize2 className="h-3 w-3" /> : <Maximize2 className="h-3 w-3" />}
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => {
                      setIsOpen(false);
                      setIsMinimized(false);
                      setIsMaximized(false);
                    }}
                    className="h-6 w-6 p-0"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            
            {!isMinimized && (
              <CardContent className="flex-1 flex flex-col p-4 min-h-0">
                <div className="flex-1 overflow-y-auto overflow-x-hidden space-y-3 mb-4 pr-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex gap-2 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {message.role === 'assistant' && (
                      <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Bot className="h-3 w-3 text-primary" />
                      </div>
                    )}
                    <div
                      className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
                        message.role === 'user'
                          ? 'bg-primary text-white'
                          : 'bg-gray-100 dark:bg-gray-700'
                      }`}
                    >
                      <div 
                        dangerouslySetInnerHTML={{ 
                          __html: message.role === 'assistant' ? formatMessage(message.content) : message.content 
                        }} 
                      />
                    </div>
                    {message.role === 'user' && (
                      <div className="h-6 w-6 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                        <User className="h-3 w-3" />
                      </div>
                    )}
                  </div>
                ))}
                {isLoading && (
                  <div className="flex gap-2">
                    <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center">
                      <Bot className="h-3 w-3 text-primary animate-pulse" />
                    </div>
                    <div className="bg-gray-100 rounded-lg px-3 py-2 text-sm">
                      Thinking...
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <Input
                  placeholder="Ask about your transformation journey..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  disabled={isLoading}
                  className="flex-1"
                />
                <Button
                  size="sm"
                  onClick={sendMessage}
                  disabled={!inputValue.trim() || isLoading}
                >
                  <Send className="h-4 w-4" />
                </Button>
                </div>
              </CardContent>
            )}
            
            {/* Resize handles - only show when not minimized/maximized */}
            {!isMinimized && !isMaximized && (
              <>
                {/* Corner handles */}
                <div 
                  className="absolute bottom-0 right-0 w-3 h-3 cursor-nw-resize bg-gray-300 opacity-50 hover:opacity-100"
                  onMouseDown={(e) => handleResizeMouseDown(e, 'bottom-right')}
                />
                <div 
                  className="absolute bottom-0 left-0 w-3 h-3 cursor-ne-resize bg-gray-300 opacity-50 hover:opacity-100"
                  onMouseDown={(e) => handleResizeMouseDown(e, 'bottom-left')}
                />
                <div 
                  className="absolute top-0 right-0 w-3 h-3 cursor-sw-resize bg-gray-300 opacity-50 hover:opacity-100"
                  onMouseDown={(e) => handleResizeMouseDown(e, 'top-right')}
                />
                <div 
                  className="absolute top-0 left-0 w-3 h-3 cursor-se-resize bg-gray-300 opacity-50 hover:opacity-100"
                  onMouseDown={(e) => handleResizeMouseDown(e, 'top-left')}
                />
                
                {/* Edge handles */}
                <div 
                  className="absolute right-0 top-3 bottom-3 w-1 cursor-ew-resize bg-gray-300 opacity-0 hover:opacity-50"
                  onMouseDown={(e) => handleResizeMouseDown(e, 'right')}
                />
                <div 
                  className="absolute left-0 top-3 bottom-3 w-1 cursor-ew-resize bg-gray-300 opacity-0 hover:opacity-50"
                  onMouseDown={(e) => handleResizeMouseDown(e, 'left')}
                />
                <div 
                  className="absolute bottom-0 left-3 right-3 h-1 cursor-ns-resize bg-gray-300 opacity-0 hover:opacity-50"
                  onMouseDown={(e) => handleResizeMouseDown(e, 'bottom')}
                />
                <div 
                  className="absolute top-0 left-3 right-3 h-1 cursor-ns-resize bg-gray-300 opacity-0 hover:opacity-50"
                  onMouseDown={(e) => handleResizeMouseDown(e, 'top')}
                />
              </>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}