"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { ArrowUp } from "lucide-react"
import { Textarea } from "@/components/ui/textarea"

// Custom stop icon component - circle with square in center
const StopIcon = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="12" cy="12" r="10" fill="currentColor" />
    <rect x="8" y="8" width="8" height="8" fill="white" />
  </svg>
)

// Update the interface to include the stopButton prop and inputRef
interface SimpleMentionInputProps {
  value: string
  onChange: (value: string) => void
  onSubmit: (value: string, mentions: string[]) => void
  placeholder?: string
  disabled?: boolean
  stopButton?: () => void
  inputRef?: React.RefObject<HTMLInputElement>
}

// Update the function signature to include the stopButton prop
export default function SimpleMentionInput({
  value,
  onChange,
  onSubmit,
  placeholder = "What can I help you with?", // Changed from "What do you want help with?"
  disabled = false,
  stopButton,
  inputRef,
}: SimpleMentionInputProps) {
  const [showMentionMenu, setShowMentionMenu] = useState(false)
  const [mentionFilter, setMentionFilter] = useState("")
  const [selectedMentionIndex, setSelectedMentionIndex] = useState(0)
  const [mentionStartIndex, setMentionStartIndex] = useState(-1)

  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const mentionMenuRef = useRef<HTMLDivElement>(null)

  // Available mention options
  const MENTION_OPTIONS = ["Start", "Export", "LLM", "Form", "Choose", "Extract"]

  // Auto-resize textarea based on content
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto"
      const newHeight = Math.min(textareaRef.current.scrollHeight, 420)
      textareaRef.current.style.height = `${newHeight}px`
    }
  }, [value])

  // Handle clicks outside the mention menu
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (mentionMenuRef.current && !mentionMenuRef.current.contains(event.target as Node)) {
        setShowMentionMenu(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value
    onChange(newValue)

    // Check for @ symbol
    const cursorPosition = e.target.selectionStart
    const textBeforeCursor = newValue.substring(0, cursorPosition)
    const lastAtIndex = textBeforeCursor.lastIndexOf("@")

    if (lastAtIndex !== -1) {
      // Check if there's a space between @ and cursor
      const textBetweenAtAndCursor = textBeforeCursor.substring(lastAtIndex + 1)
      if (!textBetweenAtAndCursor.includes(" ")) {
        // Get the filter text (what's typed after @)
        const filterText = textBetweenAtAndCursor

        setMentionFilter(filterText)
        setShowMentionMenu(true)
        setSelectedMentionIndex(0)
        setMentionStartIndex(lastAtIndex)
        return
      }
    }

    setShowMentionMenu(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (showMentionMenu) {
      const filteredOptions = MENTION_OPTIONS.filter((option) =>
        option.toLowerCase().includes(mentionFilter.toLowerCase()),
      )

      switch (e.key) {
        case "ArrowDown":
          e.preventDefault()
          setSelectedMentionIndex((prev) => (prev + 1) % filteredOptions.length)
          break
        case "ArrowUp":
          e.preventDefault()
          setSelectedMentionIndex((prev) => (prev - 1 + filteredOptions.length) % filteredOptions.length)
          break
        case "Enter":
        case "Tab":
          e.preventDefault()
          insertMention(filteredOptions[selectedMentionIndex])
          break
        case "Escape":
          e.preventDefault()
          setShowMentionMenu(false)
          break
      }
    } else if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const insertMention = (mention: string) => {
    const textarea = textareaRef.current
    if (!textarea || mentionStartIndex === -1) return

    const currentValue = textarea.value
    const beforeAt = currentValue.substring(0, mentionStartIndex)
    const afterMentionFilter = currentValue.substring(mentionStartIndex + 1 + mentionFilter.length)

    const newValue = beforeAt + "@" + mention + " " + afterMentionFilter
    onChange(newValue)

    // Focus and set cursor position
    setTimeout(() => {
      if (textarea) {
        textarea.focus()
        const cursorPos = mentionStartIndex + mention.length + 2 // +2 for @ and space
        textarea.setSelectionRange(cursorPos, cursorPos)
      }
    }, 0)

    setShowMentionMenu(false)
    setMentionStartIndex(-1)
  }

  const handleSubmit = () => {
    if (!value.trim()) return

    // Extract mentions
    const mentions: string[] = []
    const regex = /@(\w+)/g
    let match

    while ((match = regex.exec(value)) !== null) {
      mentions.push(match[1])
    }

    onSubmit(value, mentions)
  }

  // Filter mention options based on what's typed after @
  const filteredMentionOptions = MENTION_OPTIONS.filter((option) =>
    option.toLowerCase().includes(mentionFilter.toLowerCase()),
  )

  return (
    <div className="relative">
      <div className="relative border rounded-md overflow-hidden">
        <Textarea
          ref={textareaRef}
          value={value}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full pr-12 resize-none text-sm border-0 focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-[#a6a6a6] chat-input-field"
          style={{
            minHeight: "56px", // Increased by 16px from the original 40px
            maxHeight: "420px",
            overflow: "auto",
            paddingTop: "8px", // Reduced top padding
            paddingBottom: "24px", // Increased bottom padding to maintain overall height
            verticalAlign: "top", // Align text to the top
          }}
          disabled={disabled}
        />

        {/* Stop button during loading - styled like Undo button with custom stop icon */}
        {stopButton ? (
          <button
            onClick={stopButton}
            className="absolute right-2 bottom-2 h-8 px-3 rounded-md bg-white border border-gray-300 text-gray-500 hover:text-gray-700 hover:bg-gray-100 flex items-center space-x-1 text-xs transition-colors"
          >
            <StopIcon size={12} />
            <span>Stop</span>
          </button>
        ) : (
          /* Regular submit button */
          <Button
            onClick={handleSubmit}
            size="icon"
            className="absolute right-2 bottom-2 h-8 w-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 disabled:opacity-50 disabled:pointer-events-none transition-colors"
            disabled={disabled || !value.trim()}
            data-submit-button
            style={{
              backgroundColor: value.trim() && !disabled ? "#0061FF" : "",
              color: value.trim() && !disabled ? "white" : "",
            }}
          >
            <ArrowUp size={18} />
          </Button>
        )}
      </div>

      {showMentionMenu && filteredMentionOptions.length > 0 && (
        <div
          ref={mentionMenuRef}
          className="absolute z-50 bg-white rounded-md shadow-[0px_2px_1px_-1px_rgba(0,0,0,0.098),0px_1px_1px_0px_rgba(0,0,0,0.069),0px_1px_3px_0px_rgba(0,0,0,0.059)] border border-[#e0e0e0] overflow-hidden"
          style={{
            bottom: "100%",
            left: "0",
            minWidth: "150px",
            marginBottom: "5px",
          }}
        >
          <ul className="py-1">
            {filteredMentionOptions.map((option, index) => (
              <li
                key={option}
                className={`px-3 py-2 text-sm cursor-pointer ${
                  index === selectedMentionIndex ? "bg-[#0061FF] text-white" : "text-[#3f3f3f] hover:bg-[#f7f7f7]"
                }`}
                onClick={() => insertMention(option)}
              >
                @{option}
              </li>
            ))}
          </ul>
        </div>
      )}

      <style jsx global>{`
        .mention-tag {
          display: inline-block;
          background-color: white;
          border: 1px solid #e0e0e0;
          border-radius: 0.375rem;
          padding: 0.125rem 0.25rem;
          margin-right: 0.125rem;
          font-weight: 500;
          line-height: 1;
          vertical-align: baseline;
        }
        
        /* Add custom styles for the textarea to position text higher */
        textarea {
          display: block;
          line-height: 1.2;
          padding-top: 8px !important;
        }
      `}</style>
    </div>
  )
}
