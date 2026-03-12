"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import {
  X,
  ChevronDown,
  ArrowLeft,
  ChevronRight,
  FileText,
  BookOpen,
  Zap,
  Clock,
  Maximize2,
  Minimize2,
  Sparkles,
} from "lucide-react"
import MessageList from "./message-list"
import type { Message } from "@/types/chat"
import SimpleMentionInput from "./simple-mention-input"
import { Button } from "@/components/ui/button"
import ConversationHistory from "./conversation-history"

// Custom expand/contract icon component
const ExpandContractIcon = ({ size = 16, isExpanded = false }: { size?: number; isExpanded?: boolean }) => (
  <div style={{ width: size, height: size, display: "flex", alignItems: "center", justifyContent: "center" }}>
    {isExpanded ? <Minimize2 size={14} className="text-gray-500" /> : <Maximize2 size={12} className="text-gray-500" />}
  </div>
)

// V0-style radial loader component with 12 spokes
const V0Loader = ({ size = 16, className = "" }: { size?: number; className?: string }) => (
  <svg
    className={`animate-spin ${className}`}
    width={size}
    height={size}
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
  >
    <g>
      <circle cx="12" cy="3" r="1" opacity="0.16" />
      <circle cx="16.5" cy="4.21" r="1" opacity="0.25" />
      <circle cx="19.79" cy="7.5" r="1" opacity="0.33" />
      <circle cx="21" cy="12" r="1" opacity="0.42" />
      <circle cx="19.79" cy="16.5" r="1" opacity="0.5" />
      <circle cx="16.5" cy="19.79" r="1" opacity="0.58" />
      <circle cx="12" cy="21" r="1" opacity="0.67" />
      <circle cx="7.5" cy="19.79" r="1" opacity="0.75" />
      <circle cx="4.21" cy="16.5" r="1" opacity="0.83" />
      <circle cx="3" cy="12" r="1" opacity="0.92" />
      <circle cx="4.21" cy="7.5" r="1" opacity="1" />
      <circle cx="7.5" cy="4.21" r="1" opacity="0.08" />
    </g>
  </svg>
)

interface ChatInterfaceProps {
  inputRef?: React.RefObject<HTMLInputElement>
  isExpanded?: boolean
  onToggleExpand?: () => void
}

export default function ChatInterface({ inputRef, isExpanded = false, onToggleExpand }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [showScrollButton, setShowScrollButton] = useState(false)
  const [responseTimer, setResponseTimer] = useState<NodeJS.Timeout | null>(null)
  const [autoScroll, setAutoScroll] = useState(true)
  const [viewportHeight, setViewportHeight] = useState(0)
  const [currentView, setCurrentView] = useState<"welcome" | "topic" | "conversationHistory">("welcome")
  const [currentTopic, setCurrentTopic] = useState("")
  const [headerVisible, setHeaderVisible] = useState(false)
  const [welcomeScrolled, setWelcomeScrolled] = useState(false)
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const messagesContainerRef = useRef<HTMLDivElement>(null)
  const inputContainerRef = useRef<HTMLDivElement>(null)
  const chatContainerRef = useRef<HTMLDivElement>(null)
  const localInputRef = useRef<HTMLInputElement>(null)

  // Load chat history when a specific chat is selected
  useEffect(() => {
    if (selectedChatId) {
      loadChatHistory(selectedChatId)
    }
  }, [selectedChatId])

  const loadChatHistory = (chatId: string) => {
    // Mock chat history data - in a real app this would come from an API
    const chatHistories: Record<string, Message[]> = {
      "chat-1": [
        {
          id: "1",
          role: "user",
          content: "How do I add events to this flow?",
          user: { initials: "NH" },
          feedback: null,
        },
        {
          id: "2",
          role: "assistant",
          sections: [
            {
              type: "text",
              content: "Here are 5 steps to add events to your workflow:",
            },
            {
              type: "list",
              content:
                "1. Select the block where you want to track an event by clicking on it in the workflow canvas.\n2. Navigate to the Analytics tab in the block panel that opens on the right side.\n3. Click the '+ Add event' button in the 'No events added' section.\n4. Configure your event by giving it a descriptive name and selecting the trigger condition (success, failure, or custom).\n5. Save the event configuration and test your workflow to ensure the event is being captured correctly.",
            },
          ],
          feedback: null,
        },
      ],
      "chat-2": [
        {
          id: "3",
          role: "user",
          content: "What does this flow do?",
          user: { initials: "NH" },
          feedback: null,
        },
        {
          id: "4",
          role: "assistant",
          sections: [
            {
              type: "text",
              content:
                "Summary:\nThis flow automates the imaging order process by checking if a follow-up appointment is already scheduled, prompting the patient to complete a form if not, and following up with additional reminders to ensure the appointment gets booked.",
            },
            {
              type: "text",
              content: "Steps:",
            },
            {
              type: "list",
              content:
                "1. Check for existing matching appointments; if found, mark as already scheduled.\n2. If no appointment exists, send a form to the patient and wait for completion.\n3. After a delay, recheck for appointments and resend the form if still not booked.",
            },
          ],
          feedback: null,
        },
      ],
      "chat-3": [
        {
          id: "5",
          role: "user",
          content: "Optimize the workflow for better performance",
          user: { initials: "NH" },
          feedback: null,
        },
        {
          id: "6",
          role: "assistant",
          sections: [
            {
              type: "text",
              content:
                "Here are several optimization opportunities I've identified for your Patient Appointment Scheduling workflow:",
            },
          ],
          feedback: null,
          structuredResponse: true,
        },
      ],
    }

    const history = chatHistories[chatId] || []
    if (history.length > 0) {
      setMessages(history)
      setCurrentView("topic")
      setCurrentTopic(history[0].content)
    }
  }

  // Prompt suggestions organized into sections with section-specific icons
  const promptSections = [
    {
      title: "This flow",
      icon: FileText,
      prompts: [
        "What does this flow do?",
        "Insert a block to validate patient info",
        "How do I add events to this flow?",
      ],
    },
    {
      title: "Learn",
      icon: BookOpen,
      prompts: [
        "How do I create conditional logic?",
        "What are the different block types?",
        "How do I handle API errors?",
      ],
    },
    {
      title: "Optimize",
      icon: Zap,
      prompts: [
        "Optimize the workflow for better performance",
        "Add error handling to the API call",
        "Create a notification when the process fails",
      ],
    },
  ]

  const handleBackToWelcome = () => {
    setWelcomeScrolled(false) // Reset scroll state FIRST
    setCurrentView("welcome")
    setCurrentTopic("")
    setMessages([])
    setSelectedChatId(null)
  }

  const handleBackFromTopic = () => {
    setCurrentView("conversationHistory")
    setCurrentTopic("")
    setMessages([])
    setSelectedChatId(null)
  }

  const handleBackFromConversationHistory = () => {
    setCurrentView("welcome")
    setWelcomeScrolled(false)
  }

  const handleOpenConversationHistory = () => {
    setCurrentView("conversationHistory")
  }

  const handleOpenChat = (chatId: string) => {
    setSelectedChatId(chatId)
    // loadChatHistory will be called by the useEffect
  }

  const handlePromptClick = (prompt: string) => {
    setCurrentTopic(prompt)
    setCurrentView("topic")
    handleSubmit(prompt, [])
  }

  const stopResponse = () => {
    if (responseTimer) {
      clearTimeout(responseTimer)
      setIsLoading(false)
    }
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  // Replace the entire handleSubmit function with this updated version
  const handleSubmit = (value: string, mentions: string[]) => {
    if (!value.trim()) return

    // Switch to topic view if we're in welcome view
    if (currentView === "welcome") {
      setCurrentTopic(value)
      setCurrentView("topic")
    }

    // Create a unique ID for the new user message
    const newMessageId = Date.now().toString()

    // Add user message
    const userMessage: Message = {
      id: newMessageId,
      role: "user",
      content: value,
      user: {
        initials: "NH",
      },
      mentions: mentions.length > 0 ? mentions : undefined,
      feedback: null,
    }

    // Update messages
    setMessages((prev) => [...prev, userMessage])
    setInputValue("")
    setIsLoading(true)

    // Use exactly 3 seconds for the loading state
    const responseTimer = setTimeout(() => {
      // Check if the message is about explaining events
      if (value.toLowerCase().includes("explain events")) {
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          sections: [
            {
              type: "text",
              content: "I see you have a bone density observation flow, that has the following events:",
            },
            {
              type: "text",
              content: "• Flow Started\n• In Scope\n• Completed",
            },
            {
              type: "text",
              content:
                "I see you've also added a new block that exports the data. I recommend adding an **Exported** event so that you can easily report to your stakeholders the rate of successful exports as well as a breakdown of the exception reasons when the export does not succeed.",
            },
          ],
          feedback: null,
        }
        setMessages((prev) => [...prev, assistantMessage])
      }
      // Check if the message is about adding events to the flow
      else if (
        value.toLowerCase().includes("add events") ||
        (value.toLowerCase().includes("how") &&
          value.toLowerCase().includes("events") &&
          value.toLowerCase().includes("flow"))
      ) {
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          sections: [
            {
              type: "text",
              content: "Here are 5 steps to add events to your workflow:",
            },
            {
              type: "list",
              content:
                "1. Select the block where you want to track an event by clicking on it in the workflow canvas.\n2. Navigate to the Analytics tab in the block panel that opens on the right side.\n3. Click the '+ Add event' button in the 'No events added' section.\n4. Configure your event by giving it a descriptive name and selecting the trigger condition (success, failure, or custom).\n5. Save the event configuration and test your workflow to ensure the event is being captured correctly.",
            },
          ],
          feedback: null,
        }
        setMessages((prev) => [...prev, assistantMessage])
      }
      // Check if the message is about optimization FIRST
      else if (
        value.toLowerCase().includes("optimize") ||
        value.toLowerCase().includes("improve") ||
        value.toLowerCase().includes("enhance") ||
        (value.toLowerCase().includes("what") &&
          value.toLowerCase().includes("can") &&
          value.toLowerCase().includes("do"))
      ) {
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          sections: [
            {
              type: "text",
              content:
                "Here are several optimization opportunities I've identified for your Fort Bone Density CT Observation workflow:",
            },
          ],
          feedback: null,
          structuredResponse: true,
        }
        setMessages((prev) => [...prev, assistantMessage])
      }
      // Check if the message is asking what the flow does
      else if (
        value.toLowerCase().includes("what") &&
        (value.toLowerCase().includes("flow") || value.toLowerCase().includes("this")) &&
        value.toLowerCase().includes("do")
      ) {
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          sections: [
            {
              type: "text",
              content:
                "Summary:\nThis flow automates the imaging order process by checking if a follow-up appointment is already scheduled, prompting the patient to complete a form if not, and following up with additional reminders to ensure the appointment gets booked.",
            },
            {
              type: "text",
              content: "Steps:",
            },
            {
              type: "list",
              content:
                "1. Check for existing matching appointments; if found, mark as already scheduled.\n2. If no appointment exists, send a form to the patient and wait for completion.\n3. After a delay, recheck for appointments and resend the form if still not booked.",
            },
          ],
          feedback: null,
        }
        setMessages((prev) => [...prev, assistantMessage])
      }
      // Check if the message is about workflow or debugging
      else if (
        value.toLowerCase().includes("workflow") ||
        value.toLowerCase().includes("error") ||
        value.toLowerCase().includes("debug") ||
        value.toLowerCase().includes("fix")
      ) {
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          sections: [
            {
              type: "text",
              content:
                "I can help you troubleshoot your workflow. Based on your Fort Bone Density CT Observation workflow, here are some common solutions:",
            },
            {
              type: "list",
              content:
                "1. Check API credentials: Ensure your FHIR endpoints have valid authentication\n2. Validate data formats: Make sure patient data matches expected schema\n3. Review conditional logic: Verify your true/false conditions are properly configured\n4. Test connections: Use the Test button to validate each block individually\n5. Check error logs: Review the detailed error messages for specific failure points",
            },
            {
              type: "text",
              content: "Would you like me to help you with any specific block or error message?",
            },
          ],
          feedback: null,
        }
        setMessages((prev) => [...prev, assistantMessage])
      } else {
        // Default response for other messages
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          sections: [
            {
              type: "text",
              content: `${mentions.length > 0 ? "Mentions detected: " + mentions.map((m) => `@${m}`).join(", ") + ". " : ""}I'm here to help with your workflow development. I can assist with building flows, debugging errors, optimizing performance, and integrating with various services.`,
            },
          ],
          feedback: null,
        }
        setMessages((prev) => [...prev, assistantMessage])
      }
      setIsLoading(false)
    }, 3000) // Exactly 3 seconds

    // Store the timer ID so we can cancel it if needed
    setResponseTimer(responseTimer)
  }

  // Listen for the triggerExplainEvents event from block panel
  useEffect(() => {
    const handleTriggerExplainEvents = () => {
      // Switch to topic view immediately
      setCurrentView("topic")
      setCurrentTopic("Please explain events for this Fort Bone Density CT Observation flow.")

      // Create user message
      const userMessage: Message = {
        id: Date.now().toString(),
        role: "user",
        content: "Please explain events for this Fort Bone Density CT Observation flow.",
        user: { initials: "NH" },
        feedback: null,
      }

      // Set messages and start loading
      setMessages([userMessage])
      setIsLoading(true)

      // Generate assistant response after 3 seconds
      const timer = setTimeout(() => {
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          sections: [
            {
              type: "text",
              content: "I see you have a bone density observation flow, that has the following events:",
            },
            {
              type: "text",
              content: "• Flow Started\n• In Scope\n• Completed",
            },
            {
              type: "text",
              content:
                "I see you've also added a new block that exports the data. I recommend adding an **Exported** event so that you can easily report to your stakeholders the rate of successful exports as well as a breakdown of the exception reasons when the export does not succeed.",
            },
          ],
          feedback: null,
        }
        setMessages((prev) => [...prev, assistantMessage])
        setIsLoading(false)
      }, 3000)

      setResponseTimer(timer)
    }

    window.addEventListener("triggerExplainEvents", handleTriggerExplainEvents)

    return () => {
      window.removeEventListener("triggerExplainEvents", handleTriggerExplainEvents)
    }
  }, [])

  // Function to handle feedback on messages
  const handleFeedback = (messageId: string, feedback: "positive" | "negative") => {
    setMessages((prev) => prev.map((message) => (message.id === messageId ? { ...message, feedback } : message)))
  }

  // Add this useEffect after the existing scroll detection useEffect
  useEffect(() => {
    const container = messagesContainerRef.current
    if (!container || currentView !== "welcome") return

    const handleWelcomeScroll = () => {
      const scrollTop = container.scrollTop
      setWelcomeScrolled(scrollTop >= 50)
    }

    container.addEventListener("scroll", handleWelcomeScroll)
    return () => container.removeEventListener("scroll", handleWelcomeScroll)
  }, [currentView])

  // Render conversation history view
  if (currentView === "conversationHistory") {
    return (
      <ConversationHistory
        onBack={handleBackFromConversationHistory}
        onOpenChat={handleOpenChat}
        isExpanded={isExpanded}
        onToggleExpand={onToggleExpand}
      />
    )
  }

  return (
    <div
      ref={chatContainerRef}
      className="flex flex-col h-full bg-white overflow-hidden relative font-sans"
      style={{
        width: "100%",
        boxSizing: "border-box",
      }}
    >
      {/* Header - with conditional styling based on scroll and view */}
      <div
        className={`flex items-center justify-between px-4 h-14 transition-all duration-300 ${
          currentView === "welcome"
            ? welcomeScrolled
              ? "bg-white border-b border-gray-200"
              : "bg-gray-50 border-b-0"
            : "bg-white border-b border-gray-200"
        }`}
      >
        <div className="flex items-center">
          {currentView === "topic" && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 mr-2 text-gray-500 hover:text-gray-700"
              onClick={handleBackFromTopic}
            >
              <ArrowLeft size={16} />
            </Button>
          )}
          {/* Only show sparkles and text when in welcome view AND scrolled */}
          {currentView === "welcome" && welcomeScrolled && (
            <>
              <Sparkles className="w-4 h-4 mr-2" />
              <h2 className="text-base font-medium transition-opacity duration-300">AI Assistant</h2>
            </>
          )}
          {/* Show Chat title only in topic view */}
          {currentView === "topic" && <h2 className="text-base font-medium truncate max-w-[200px]">Chat</h2>}
        </div>
        <div className="flex items-center space-x-2">
          {/* Replace MessageSquareText with Clock icon */}
          <button
            onClick={handleOpenConversationHistory}
            className="text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded p-1 transition-colors"
            aria-label="Previous chats"
          >
            <Clock size={18} strokeWidth={1.5} />
          </button>
          <button
            onClick={onToggleExpand}
            className="text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded p-1 transition-colors"
          >
            <ExpandContractIcon size={16} isExpanded={isExpanded} />
          </button>
          <button
            onClick={() => window.dispatchEvent(new CustomEvent("closeChat"))}
            className="text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded p-1 transition-colors"
          >
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="relative flex-1 overflow-hidden">
        {currentView === "welcome" ? (
          /* Welcome Screen */
          <div className="h-full flex flex-col" style={{ backgroundColor: "#F9FAFB" }}>
            {/* Welcome content - now scrollable */}
            <div className="flex-1 overflow-y-auto" ref={messagesContainerRef}>
              <div className="px-6 pt-6 pb-0">
                {/* Main headline with sparkles - animated size change that happens during expansion */}
                <div className="flex items-center justify-center mb-8">
                  <Sparkles className="w-[18px] h-[18px] mr-2" />
                  <h1
                    className="font-medium text-gray-900 transition-all duration-300 ease-in-out"
                    style={{
                      fontSize: isExpanded ? "22px" : "18px", // 18px to 22px (4px increase)
                    }}
                  >
                    Hi Nick, what can I help you with?
                  </h1>
                </div>
              </div>

              <div className="px-4">
                {/* Prompt suggestion sections */}
                <div className="space-y-6">
                  {promptSections.map((section, sectionIndex) => {
                    // Only show first section in collapsed mode, all sections in expanded mode
                    if (!isExpanded && sectionIndex > 0) return null

                    const SectionIcon = section.icon

                    return (
                      <div key={section.title} className="space-y-2">
                        {/* Section header - no icon, just text */}
                        <h3 className="text-sm font-medium text-gray-900">{section.title}</h3>

                        {/* Section prompts with section-specific icons */}
                        <div className="space-y-2">
                          {section.prompts.map((prompt, index) => (
                            <button
                              key={index}
                              onClick={() => handlePromptClick(prompt)}
                              className="w-full p-4 text-left bg-white rounded-lg border border-gray-200 hover:border-[#BFBFBF] transition-colors text-gray-700 hover:text-gray-900 flex items-center justify-between"
                              style={{ transitionProperty: "border-color", transitionDuration: "200ms" }}
                            >
                              <div className="flex items-center">
                                <SectionIcon size={18} className="mr-3 text-[#0061FF] flex-shrink-0" />
                                <span className="text-sm">{prompt}</span>
                              </div>
                              <ChevronRight size={16} className="text-gray-400 flex-shrink-0" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )
                  })}

                  {!isExpanded && (
                    <div className="flex justify-start" style={{ marginTop: "8px" }}>
                      <button
                        onClick={onToggleExpand}
                        className="inline-flex h-8 px-4 py-0 text-left bg-white rounded border border-gray-200 hover:bg-gray-50 transition-colors text-gray-700 font-normal text-sm items-center"
                      >
                        Show more
                      </button>
                    </div>
                  )}
                </div>

                {/* Add extra space at the bottom for scrolling */}
                <div style={{ height: "40px" }}></div>
              </div>
            </div>

            {/* Input at bottom */}
            <div className="p-4 border-t bg-white">
              <div className="focus-within:ring-2 focus-within:ring-[#0061FF] focus-within:ring-opacity-50 rounded-md">
                <SimpleMentionInput
                  value={inputValue}
                  onChange={setInputValue}
                  onSubmit={handleSubmit}
                  placeholder="What can I help you with?" // Changed from "What do you want help with?"
                  disabled={isLoading}
                  stopButton={isLoading ? stopResponse : undefined}
                  inputRef={localInputRef}
                />
              </div>
            </div>
          </div>
        ) : (
          /* Topic/Chat View */
          <div className="h-full flex flex-col">
            {/* Messages */}
            <div className="relative flex-1 overflow-hidden">
              <div
                ref={messagesContainerRef}
                className="absolute inset-0 overflow-y-auto p-4 scroll-smooth"
                style={{ backgroundColor: "#F9FAFB" }}
              >
                <MessageList messages={messages} onFeedback={handleFeedback} viewportHeight={viewportHeight} />

                {/* Loading indicator - positioned to align with message content */}
                {isLoading && (
                  <div className="flex items-center space-x-2 text-sm bg-white p-4 rounded-lg border border-gray-200">
                    <V0Loader size={16} className="text-[#0061FF]" />
                    <div className="text-[#a6a6a6]">Flow Assistant is thinking...</div>
                  </div>
                )}

                {/* Invisible element at the end for scrolling */}
                <div ref={messagesEndRef} style={{ height: "1px", width: "100%" }}></div>
              </div>

              {/* Fixed position scroll button with light gray hover */}
              {showScrollButton && (
                <div
                  className="absolute left-0 right-0 flex justify-center"
                  style={{
                    bottom: "8px",
                    zIndex: 50,
                  }}
                >
                  <Button
                    onClick={() => {
                      scrollToBottom()
                      setAutoScroll(true)
                    }}
                    className="flex items-center gap-2 bg-white border text-[#3f3f3f] rounded-md animate-fade-in border-gray-200 hover:bg-gray-100 font-normal"
                    style={{
                      height: "28px",
                      paddingLeft: "6px",
                      paddingRight: "6px",
                      borderRadius: "4px",
                      boxShadow: "none", // Remove shadow
                    }}
                  >
                    <span className="text-xs">Scroll to latest</span>
                    <ChevronDown size={14} className="text-[#3f3f3f]" />
                  </Button>
                </div>
              )}
            </div>

            {/* Input with blue focus ring */}
            <div ref={inputContainerRef} className="p-4 border-t relative bg-white">
              <div className="focus-within:ring-2 focus-within:ring-[#0061FF] focus-within:ring-opacity-50 rounded-md">
                <SimpleMentionInput
                  value={inputValue}
                  onChange={setInputValue}
                  onSubmit={handleSubmit}
                  placeholder="What can I help you with?" // Changed from "What do you want help with?"
                  disabled={isLoading}
                  stopButton={isLoading ? stopResponse : undefined}
                  inputRef={localInputRef}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
