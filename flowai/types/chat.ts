export interface MessageSection {
  type: "text" | "code" | "list" | "spacer"
  content: string
  language?: string
  truncated?: boolean
  extraSpacing?: boolean
}

export interface Message {
  id: string
  role: "user" | "assistant"
  sections?: MessageSection[]
  content?: string
  user?: {
    initials: string
  }
  feedback: "positive" | "negative" | null
  codeBlock?: boolean
  truncated?: boolean
  list?: boolean
  mentions?: string[]
  structuredResponse?: boolean
  hideActions?: boolean // New flag to hide feedback buttons
}
