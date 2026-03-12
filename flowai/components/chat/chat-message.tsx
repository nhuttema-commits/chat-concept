import { cn } from "@/lib/utils"
import type { MessageType } from "./types"
import { Avatar } from "@/components/ui/avatar"
import { User, Bot } from "lucide-react"

interface ChatMessageProps {
  message: MessageType
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.sender === "user"

  return (
    <div className={cn("flex items-start gap-3 max-w-[80%]", isUser ? "ml-auto" : "mr-auto")}>
      {!isUser && (
        <Avatar className="h-8 w-8">
          <div className="bg-primary text-primary-foreground w-full h-full flex items-center justify-center">
            <Bot className="h-4 w-4" />
          </div>
        </Avatar>
      )}

      <div className={cn("rounded-lg p-3", isUser ? "bg-primary text-primary-foreground" : "bg-muted")}>
        <p className="text-sm">{message.content}</p>
        <span className="text-xs opacity-70 block mt-1">{formatTime(message.timestamp)}</span>
      </div>

      {isUser && (
        <Avatar className="h-8 w-8">
          <div className="bg-secondary text-secondary-foreground w-full h-full flex items-center justify-center">
            <User className="h-4 w-4" />
          </div>
        </Avatar>
      )}
    </div>
  )
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  })
}
