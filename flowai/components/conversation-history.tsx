"use client"

import { ArrowLeft, MessageSquare, Maximize2, Minimize2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"

interface ConversationHistoryProps {
  onBack: () => void
  onOpenChat: (chatId: string) => void
  isExpanded?: boolean
  onToggleExpand?: () => void
}

interface ChatItem {
  id: string
  title: string
  lastMessageTime: string
  context: string
  timeAgo: string
}

export default function ConversationHistory({
  onBack,
  onOpenChat,
  isExpanded = false,
  onToggleExpand,
}: ConversationHistoryProps) {
  // Mock data for previous chats - sorted by most recent first
  const previousChats: ChatItem[] = [
    {
      id: "chat-1",
      title: "How do I add events to this flow and configure them properly?",
      lastMessageTime: "2024-01-10T14:30:00Z",
      context: "Fort Bone Density CT Observation",
      timeAgo: "2 hours ago",
    },
    {
      id: "chat-2",
      title: "What does this flow do and how does it work?",
      lastMessageTime: "2024-01-10T09:15:00Z",
      context: "Fort Bone Density CT Observation",
      timeAgo: "7 hours ago",
    },
    {
      id: "chat-3",
      title: "Optimize the workflow for better performance and reduce processing time significantly",
      lastMessageTime: "2024-01-09T16:45:00Z",
      context: "Patient Appointment Scheduling",
      timeAgo: "Yesterday",
    },
  ]

  const ExpandContractIcon = ({ size = 16, isExpanded = false }: { size?: number; isExpanded?: boolean }) => (
    <div style={{ width: size, height: size, display: "flex", alignItems: "center", justifyContent: "center" }}>
      {isExpanded ? (
        <Minimize2 size={14} className="text-gray-500" />
      ) : (
        <Maximize2 size={12} className="text-gray-500" />
      )}
    </div>
  )

  return (
    <div className="flex flex-col h-full bg-white overflow-hidden relative font-sans">
      {/* Header */}
      <div className="flex items-center justify-between px-4 h-14 bg-white border-b border-gray-200">
        <div className="flex items-center">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 mr-2 text-gray-500 hover:text-gray-700"
            onClick={onBack}
          >
            <ArrowLeft size={16} />
          </Button>
          <h2 className="text-base font-medium">Previous chats</h2>
        </div>
        <div className="flex items-center space-x-2">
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

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4" style={{ backgroundColor: "#F9FAFB" }}>
        <div className="space-y-3">
          {previousChats.map((chat) => (
            <button
              key={chat.id}
              onClick={() => onOpenChat(chat.id)}
              className="w-full p-4 text-left bg-white rounded-lg border border-gray-200 hover:border-gray-300 hover:shadow-sm transition-all duration-200 group"
            >
              {/* Removed the icon and flex container, now just the content */}
              <div className="w-full">
                {/* Time ago - now at the top */}
                <div className="text-xs text-gray-500 mb-1">{chat.timeAgo}</div>

                {/* Chat title - supports 2 lines with proper truncation */}
                <h3
                  className="text-sm font-medium text-gray-900 group-hover:text-gray-700 mb-2"
                  style={{
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                    lineHeight: "1.4",
                    maxHeight: "2.8em", // 2 lines * 1.4 line-height
                  }}
                >
                  {chat.title}
                </h3>

                {/* Context only */}
                <p className="text-xs text-gray-500 truncate">{chat.context}</p>
              </div>
            </button>
          ))}
        </div>

        {/* Empty state if no chats */}
        {previousChats.length === 0 && (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <MessageSquare size={48} className="text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No previous chats</h3>
            <p className="text-gray-500 max-w-sm">
              Your conversation history will appear here once you start chatting with the AI assistant.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
