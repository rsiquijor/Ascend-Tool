import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MessageCircle, Send, X, Bot, User, Minus, Maximize2, Minimize2, Sparkles, Target, Compass, Users, Rocket, Navigation, Trophy, Lightbulb, Wand2 } from "lucide-react";

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

interface ASCENDStep {
  key: string;
  name: string;
  fullName: string;
  icon: React.ReactNode;
  color: string;
  description: string;
  prompts: string[];
}

const ASCEND_STEPS: ASCENDStep[] = [
  {
    key: 'assess',
    name: 'A',
    fullName: 'Assess',
    icon: <Target className="h-3 w-3" />,
    color: 'bg-red-500 hover:bg-red-600',
    description: 'Digital maturity assessment',
    prompts: [
      'Help me complete the digital maturity assessment',
      'What questions should I ask for the People assessment?',
      'How do I score our technology capabilities?',
      'Auto-populate assessment based on industry benchmarks'
    ]
  },
  {
    key: 'strategize',
    name: 'S',
    fullName: 'Strategize',
    icon: <Compass className="h-3 w-3" />,
    color: 'bg-orange-500 hover:bg-orange-600',
    description: 'Vision, goals & roadmap planning',
    prompts: [
      'Help me create a compelling Master Vision statement',
      'Suggest goals for my digital transformation',
      'Generate objectives linked to my goals',
      'Auto-populate a strategic roadmap for my project'
    ]
  },
  {
    key: 'cascade',
    name: 'C',
    fullName: 'Cascade',
    icon: <Users className="h-3 w-3" />,
    color: 'bg-yellow-500 hover:bg-yellow-600',
    description: 'Stakeholder communication',
    prompts: [
      'How should I communicate the vision to stakeholders?',
      'Create a change management communication plan',
      'What training materials should I prepare?',
      'Help me draft an executive summary for leadership'
    ]
  },
  {
    key: 'execute',
    name: 'E',
    fullName: 'Execute',
    icon: <Rocket className="h-3 w-3" />,
    color: 'bg-green-500 hover:bg-green-600',
    description: 'Project implementation & tasks',
    prompts: [
      'Help me create a project charter',
      'Generate tasks for implementing my solution',
      'What OKRs should I set for this project?',
      'Auto-populate solution design components'
    ]
  },
  {
    key: 'navigate',
    name: 'N',
    fullName: 'Navigate',
    icon: <Navigation className="h-3 w-3" />,
    color: 'bg-blue-500 hover:bg-blue-600',
    description: 'Issue tracking & resolution',
    prompts: [
      'Help me identify potential risks and issues',
      'How should I categorize and prioritize issues?',
      'Suggest resolution strategies for common blockers',
      'Create a risk mitigation plan'
    ]
  },
  {
    key: 'deliver',
    name: 'D',
    fullName: 'Deliver',
    icon: <Trophy className="h-3 w-3" />,
    color: 'bg-purple-500 hover:bg-purple-600',
    description: 'Value tracking & ROI measurement',
    prompts: [
      'Help me calculate ROI for this initiative',
      'What metrics should I track for success?',
      'Auto-populate value metrics based on industry standards',
      'Generate an executive summary report'
    ]
  }
];

const formatMessage = (content: string) => {
  return content
    // Convert navigation links [/path] to clickable links with nice styling
    .replace(/\[\/(\w+)\]/g, '<a href="/$1" class="inline-flex items-center gap-1 px-2 py-0.5 bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 rounded-md text-xs font-medium hover:bg-purple-200 dark:hover:bg-purple-800 transition-colors cursor-pointer" onclick="event.preventDefault(); window.location.href=\'/$1\'">→ $1</a>')
    // Bold text
    .replace(/\*\*(.*?)\*\*/g, '<strong class="text-purple-700 dark:text-purple-300">$1</strong>')
    // Italic text
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    // Headers with ## prefix
    .replace(/## (.*?)(\n|$)/g, '<div class="text-sm font-bold text-gray-800 dark:text-gray-200 mt-3 mb-1 border-b border-gray-200 dark:border-gray-600 pb-1">$1</div>')
    // Bullet points with better styling
    .replace(/^[-•] (.*?)$/gm, '<div class="flex gap-2 ml-2"><span class="text-purple-500">•</span><span>$1</span></div>')
    // Numbered lists
    .replace(/^(\d+)\. (.*?)$/gm, '<div class="flex gap-2 ml-2"><span class="font-bold text-purple-600 dark:text-purple-400 min-w-[20px]">$1.</span><span>$2</span></div>')
    // Line breaks
    .replace(/\n/g, '<br />')
    // Clean up double breaks
    .replace(/<br \/><br \/>/g, '<div class="h-2"></div>');
};

const getContextFromPath = (pathname: string): { step: ASCENDStep | null; context: string } => {
  const path = pathname.toLowerCase();
  
  if (path.includes('/assess')) {
    return { step: ASCEND_STEPS[0], context: 'assessment phase - evaluating digital maturity' };
  } else if (path.includes('/strategize')) {
    return { step: ASCEND_STEPS[1], context: 'strategize phase - setting vision, goals, and roadmap' };
  } else if (path.includes('/cascade')) {
    return { step: ASCEND_STEPS[2], context: 'cascade phase - stakeholder communication and training' };
  } else if (path.includes('/execute')) {
    return { step: ASCEND_STEPS[3], context: 'execute phase - project implementation and task management' };
  } else if (path.includes('/navigate')) {
    return { step: ASCEND_STEPS[4], context: 'navigate phase - issue tracking and resolution' };
  } else if (path.includes('/deliver')) {
    return { step: ASCEND_STEPS[5], context: 'deliver phase - value tracking and ROI measurement' };
  }
  
  return { step: null, context: 'home dashboard' };
};

export function MinimalChat() {
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [size, setSize] = useState({ width: 420, height: 550 });
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeHandle, setResizeHandle] = useState('');
  const [showQuickActions, setShowQuickActions] = useState(true);
  const chatWindowRef = useRef<HTMLDivElement>(null);
  
  const { step: currentStep, context: currentContext } = getContextFromPath(location);
  
  const getWelcomeMessage = (): string => {
    if (currentStep) {
      return `Welcome to the **${currentStep.fullName}** phase! I'm your ASCEND AI assistant.\n\n**Current Focus:** ${currentStep.description}\n\nI can help you:\n• **Answer questions** about this phase\n• **Auto-populate fields** with smart suggestions\n• **Guide you** through each step\n\nClick a quick action below or ask me anything!`;
    }
    return `Hello! I'm your **ASCEND AI** assistant. I can help you navigate your digital transformation journey.\n\n**The ASCEND Framework:**\n• **A**ssess - Evaluate digital maturity\n• **S**trategize - Plan vision & roadmap\n• **C**ascade - Communicate & train\n• **E**xecute - Implement solutions\n• **N**avigate - Track & resolve issues\n• **D**eliver - Measure value & ROI\n\nClick any phase button below to get started!`;
  };

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: getWelcomeMessage()
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setShowQuickActions(true);
  }, [location]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!chatWindowRef.current) return;
    
    const rect = chatWindowRef.current.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
    setIsDragging(true);
  };

  const handleResizeMouseDown = (e: React.MouseEvent, handle: string) => {
    e.stopPropagation();
    setIsResizing(true);
    setResizeHandle(handle);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (isDragging && !isResizing) {
      const newX = e.clientX - dragOffset.x;
      const newY = e.clientY - dragOffset.y;
      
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

  useEffect(() => {
    if (isOpen && position.x === 0 && position.y === 0) {
      setPosition({
        x: window.innerWidth / 2 - size.width / 2,
        y: window.innerHeight / 2 - size.height / 2
      });
    }
  }, [isOpen, size]);

  const sendMessage = async (messageText?: string) => {
    const text = messageText || inputValue;
    if (!text.trim() || isLoading) return;

    setShowQuickActions(false);
    
    const userMessage: ChatMessage = {
      id: Date.now().toString() + '-user',
      role: 'user',
      content: text,
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    try {
      const contextEnhancedMessage = currentStep 
        ? `[Context: User is in the ${currentStep.fullName} phase of ASCEND - ${currentStep.description}. Current page: ${currentContext}]\n\nUser question: ${text}`
        : text;

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ message: contextEnhancedMessage }),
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

  const handleQuickAction = (prompt: string) => {
    sendMessage(prompt);
  };

  return (
    <div className="relative">
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap text-sm ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/30 h-9 rounded-md px-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold shadow-md hover:shadow-lg"
      >
        <Sparkles className="h-4 w-4" />
        ASCEND AI
      </Button>
      {isOpen && (
        <div className="fixed inset-0 z-50 pointer-events-none">
          <Card 
            ref={chatWindowRef}
            className={`absolute flex flex-col pointer-events-auto shadow-2xl border-2 border-purple-200 dark:border-purple-800 ${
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
              className="pb-2 cursor-grab active:cursor-grabbing select-none border-b bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/30 dark:to-indigo-900/30"
              onMouseDown={handleMouseDown}
            >
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm flex items-center gap-2">
                  <div className="h-6 w-6 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 flex items-center justify-center">
                    <Sparkles className="h-3 w-3 text-white" />
                  </div>
                  <span className="font-bold bg-gradient-to-r from-purple-700 to-indigo-700 dark:from-purple-400 dark:to-indigo-400 bg-clip-text text-transparent">
                    ASCEND AI
                  </span>
                  {currentStep && (
                    <Badge variant="outline" className={`text-xs text-white border-0 ${currentStep.color.split(' ')[0]}`}>
                      {currentStep.fullName}
                    </Badge>
                  )}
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
              <CardContent className="flex-1 flex flex-col p-3 min-h-0">
                {/* ASCEND Phase Navigation */}
                <div className="flex gap-1 mb-3 justify-center flex-wrap">
                  {ASCEND_STEPS.map((step) => (
                    <Button
                      key={step.key}
                      variant="outline"
                      size="sm"
                      className={`h-7 w-7 p-0 text-xs font-bold text-white border-0 ${step.color} ${
                        currentStep?.key === step.key ? 'ring-2 ring-offset-1 ring-gray-400' : ''
                      }`}
                      onClick={() => handleQuickAction(`Tell me about the ${step.fullName} phase and how to complete it`)}
                      title={`${step.fullName}: ${step.description}`}
                    >
                      {step.name}
                    </Button>
                  ))}
                </div>

                {/* Quick Actions for Current Phase */}
                {showQuickActions && currentStep && (
                  <div className="mb-3 p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div className="flex items-center gap-1 text-xs font-medium text-gray-600 dark:text-gray-400 mb-2">
                      <Lightbulb className="h-3 w-3" />
                      Quick Actions for {currentStep.fullName}
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {currentStep.prompts.slice(0, 3).map((prompt, idx) => (
                        <Button
                          key={idx}
                          variant="outline"
                          size="sm"
                          className="text-xs h-auto py-1 px-2 whitespace-normal text-left"
                          onClick={() => handleQuickAction(prompt)}
                        >
                          {prompt.includes('Auto-populate') && <Wand2 className="h-3 w-3 mr-1 flex-shrink-0" />}
                          <span className="line-clamp-1">{prompt}</span>
                        </Button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Auto-populate suggestion when no current step */}
                {showQuickActions && !currentStep && (
                  <div className="mb-3 p-2 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                    <div className="flex items-center gap-1 text-xs font-medium text-purple-700 dark:text-purple-300 mb-2">
                      <Wand2 className="h-3 w-3" />
                      Smart Auto-Populate
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs w-full border-purple-300 text-purple-700 hover:bg-purple-100"
                      onClick={() => handleQuickAction('Help me auto-populate my project with recommended goals, objectives, and metrics based on industry best practices')}
                    >
                      Auto-populate my project with AI recommendations
                    </Button>
                  </div>
                )}

                {/* Messages */}
                <div className="flex-1 overflow-y-auto overflow-x-hidden space-y-3 mb-3 pr-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex gap-2 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      {message.role === 'assistant' && (
                        <div className="h-6 w-6 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 flex items-center justify-center flex-shrink-0">
                          <Sparkles className="h-3 w-3 text-white" />
                        </div>
                      )}
                      <div
                        className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
                          message.role === 'user'
                            ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white'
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
                      <div className="h-6 w-6 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 flex items-center justify-center">
                        <Sparkles className="h-3 w-3 text-white animate-pulse" />
                      </div>
                      <div className="bg-gray-100 dark:bg-gray-700 rounded-lg px-3 py-2 text-sm">
                        <span className="animate-pulse">Thinking...</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Input */}
                <div className="flex gap-2">
                  <Input
                    placeholder={currentStep ? `Ask about ${currentStep.fullName}...` : "Ask about your transformation journey..."}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                    disabled={isLoading}
                    className="flex-1"
                  />
                  <Button
                    size="sm"
                    onClick={() => sendMessage()}
                    disabled={!inputValue.trim() || isLoading}
                    className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            )}
            
            {/* Resize handles */}
            {!isMinimized && !isMaximized && (
              <>
                <div 
                  className="absolute bottom-0 right-0 w-3 h-3 cursor-nw-resize bg-purple-300 opacity-50 hover:opacity-100"
                  onMouseDown={(e) => handleResizeMouseDown(e, 'bottom-right')}
                />
                <div 
                  className="absolute bottom-0 left-0 w-3 h-3 cursor-ne-resize bg-purple-300 opacity-50 hover:opacity-100"
                  onMouseDown={(e) => handleResizeMouseDown(e, 'bottom-left')}
                />
                <div 
                  className="absolute top-0 right-0 w-3 h-3 cursor-sw-resize bg-purple-300 opacity-50 hover:opacity-100"
                  onMouseDown={(e) => handleResizeMouseDown(e, 'top-right')}
                />
                <div 
                  className="absolute top-0 left-0 w-3 h-3 cursor-se-resize bg-purple-300 opacity-50 hover:opacity-100"
                  onMouseDown={(e) => handleResizeMouseDown(e, 'top-left')}
                />
                <div 
                  className="absolute right-0 top-3 bottom-3 w-1 cursor-ew-resize bg-purple-300 opacity-0 hover:opacity-50"
                  onMouseDown={(e) => handleResizeMouseDown(e, 'right')}
                />
                <div 
                  className="absolute left-0 top-3 bottom-3 w-1 cursor-ew-resize bg-purple-300 opacity-0 hover:opacity-50"
                  onMouseDown={(e) => handleResizeMouseDown(e, 'left')}
                />
                <div 
                  className="absolute bottom-0 left-3 right-3 h-1 cursor-ns-resize bg-purple-300 opacity-0 hover:opacity-50"
                  onMouseDown={(e) => handleResizeMouseDown(e, 'bottom')}
                />
                <div 
                  className="absolute top-0 left-3 right-3 h-1 cursor-ns-resize bg-purple-300 opacity-0 hover:opacity-50"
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
