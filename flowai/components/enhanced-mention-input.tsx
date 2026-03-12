"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { ArrowUp } from "lucide-react"
import MentionPill from "./mention-pill"

interface EnhancedMentionInputProps {
  value: string
  onChange: (value: string) => void
  onSubmit: (value: string, mentions: string[]) => void
  placeholder?: string
  disabled?: boolean
}

export default function EnhancedMentionInput({
  value,
  onChange,
  onSubmit,
  placeholder = "Type a message...",
  disabled = false,
}: EnhancedMentionInputProps) {
  const [showMentionMenu, setShowMentionMenu] = useState(false)
  const [mentionFilter, setMentionFilter] = useState("")
  const [selectedMentionIndex, setSelectedMentionIndex] = useState(0)
  const [mentionStartIndex, setMentionStartIndex] = useState(-1)
  const [cursorPosition, setCursorPosition] = useState(0)

  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const mentionMenuRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const hiddenTextRef = useRef<HTMLDivElement>(null)

  // Available mention options
  const MENTION_OPTIONS = ["Start", "Export", "LLM", "Form", "Choose", "Extract"]

  // Update cursor position when text changes
  useEffect(() => {
    if (textareaRef.current) {
      setCursorPosition(textareaRef.current.selectionStart || 0)
    }
  }, [value])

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
    const cursorPosition = e.target.selectionStart || 0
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

  // Format the input with styled mentions
  const formatInputWithMentions = () => {
    const parts = []
    let lastIndex = 0
    const regex = /@(\w+)/g
    let match

    while ((match = regex.exec(value)) !== null) {
      // Add text before the mention
      if (match.index > lastIndex) {
        parts.push({
          type: "text",
          content: value.substring(lastIndex, match.index),
        })
      }

      // Add the mention
      parts.push({
        type: "mention",
        content: match[0], // The full mention with @
      })

      lastIndex = match.index + match[0].length
    }

    // Add any remaining text
    if (lastIndex < value.length) {
      parts.push({
        type: "text",
        content: value.substring(lastIndex),
      })
    }

    return parts
  }

  const formattedParts = formatInputWithMentions()

  return (
    <div className="relative" ref={containerRef}>
      <div className="relative border rounded-md overflow-hidden">
        <Textarea
          ref={textareaRef}
          value={value}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full pr-12 resize-none text-sm border-0 focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-[#a6a6a6]"
          style={{
            minHeight: "40px",
            maxHeight: "420px",
            overflow: "auto",
          }}
          disabled={disabled}
        />

        {/* Apply styling to mentions without affecting cursor position */}
        <div
          className="absolute top-0 left-0 right-12 bottom-0 pointer-events-none p-3 overflow-hidden"
          aria-hidden="true"
        >
          {value.split(/(@\w+)/).map((part, i) => {
            if (part.match(/^@\w+$/)) {
              // This is a mention
              return <MentionPill key={i} text={part} isInput={true} />
            } else {
              // Calculate the exact width to ensure proper spacing
              return (
                <span key={i} className="whitespace-pre-wrap invisible">
                  {part}
                </span>
              )
            }
          })}
        </div>

        <Button
          onClick={handleSubmit}
          size="icon"
          className="absolute right-2 bottom-2 h-8 w-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 disabled:opacity-50 disabled:pointer-events-none transition-colors"
          disabled={!value.trim() || disabled}
          style={{
            backgroundColor: value.trim() && !disabled ? "#0061FF" : "",
            color: value.trim() && !disabled ? "white" : "",
          }}
        >
          <ArrowUp size={18} />
        </Button>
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
    </div>
  )
}
