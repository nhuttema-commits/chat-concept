"use client"

import type React from "react"
import { useState, useEffect, useRef } from "react"

interface MentionInputProps {
  value: string
  onChange: (value: string) => void
  onSubmit: (value: string, mentions: string[]) => void
  placeholder?: string
  disabled?: boolean
}

export default function MentionInput({
  value,
  onChange,
  onSubmit,
  placeholder = "Type a message...",
  disabled = false,
}: MentionInputProps) {
  const [inputValue, setInputValue] = useState(value)
  const [mentions, setMentions] = useState<string[]>([])
  const [showMentionMenu, setShowMentionMenu] = useState(false)
  const [mentionOptions, setMentionOptions] = useState<string[]>([])
  const [selectedMentionIndex, setSelectedMentionIndex] = useState(0)
  const [mentionStartIndex, setMentionStartIndex] = useState(-1)
  const inputRef = useRef<HTMLInputElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  // Available mention options
  const AVAILABLE_MENTIONS = ["Start", "Export", "LLM", "Form", "Choose", "Extract"]

  useEffect(() => {
    setInputValue(value)
  }, [value])

  useEffect(() => {
    // Close mention menu when clicking outside
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMentionMenu(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
    setInputValue(newValue)
    onChange(newValue)

    // Check for @ symbol to trigger mention menu
    const lastAtSymbolIndex = newValue.lastIndexOf("@")
    if (lastAtSymbolIndex !== -1) {
      const textAfterAt = newValue.substring(lastAtSymbolIndex + 1)
      const wordAfterAt = textAfterAt.split(/\s+/)[0]

      // If there's no space after @ or the word after @ is being typed
      if (!textAfterAt.includes(" ") || wordAfterAt === textAfterAt.trim()) {
        // Filter mention options based on what's typed after @
        const filteredOptions = AVAILABLE_MENTIONS.filter((option) =>
          option.toLowerCase().includes(wordAfterAt.toLowerCase()),
        )

        if (filteredOptions.length > 0) {
          setMentionOptions(filteredOptions)
          setShowMentionMenu(true)
          setMentionStartIndex(lastAtSymbolIndex)
          setSelectedMentionIndex(0)
          return
        }
      }
    }

    setShowMentionMenu(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (showMentionMenu) {
      switch (e.key) {
        case "ArrowDown":
          e.preventDefault()
          setSelectedMentionIndex((prev) => (prev + 1) % mentionOptions.length)
          break
        case "ArrowUp":
          e.preventDefault()
          setSelectedMentionIndex((prev) => (prev - 1 + mentionOptions.length) % mentionOptions.length)
          break
        case "Enter":
          e.preventDefault()
          insertMention(mentionOptions[selectedMentionIndex])
          break
        case "Escape":
          e.preventDefault()
          setShowMentionMenu(false)
          break
        case "Tab":
          e.preventDefault()
          insertMention(mentionOptions[selectedMentionIndex])
          break
      }
    } else if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const insertMention = (mention: string) => {
    if (mentionStartIndex === -1) return

    const beforeMention = inputValue.substring(0, mentionStartIndex)
    const afterMention = inputValue.substring(
      mentionStartIndex + 1 + inputValue.substring(mentionStartIndex + 1).split(/\s+/)[0].length,
    )

    const newValue = beforeMention + "@" + mention + " " + afterMention
    setInputValue(newValue)
    onChange(newValue)
    setMentions([...mentions, mention])
    setShowMentionMenu(false)

    // Focus back on input and place cursor after the inserted mention
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus()
        const cursorPosition = mentionStartIndex + mention.length + 2 // +2 for @ and space
        inputRef.current.setSelectionRange(cursorPosition, cursorPosition)
      }
    }, 0)
  }

  const handleSubmit = () => {
    if (inputValue.trim()) {
      // Extract mentions from the input value
      const extractedMentions: string[] = []
      const regex = /@(\w+)/g
      let match
      while ((match = regex.exec(inputValue)) !== null) {
        extractedMentions.push(match[1])
      }

      onSubmit(inputValue, extractedMentions)
      setInputValue("")
      setMentions([])
    }
  }

  const renderMentionMenu = () => {
    if (!showMentionMenu) return null

    // Calculate position based on input
    const inputElement = inputRef.current
    if (!inputElement) return null

    const inputRect = inputElement.getBoundingClientRect()

    return (
      <div
        ref={menuRef}
        className="absolute z-50 bg-[#1e1e1e] rounded-md shadow-lg border border-[#333333] overflow-hidden"
        style={{
          top: "100%",
          left: 0,
          minWidth: "150px",
          marginTop: "4px",
        }}
      >
        <ul className="py-1">
          {mentionOptions.map((option, index) => (
            <li
              key={option}
              className={`px-3 py-2 text-sm cursor-pointer ${
                index === selectedMentionIndex ? "bg-[#0061FF] text-white" : "text-gray-200 hover:bg-[#2a2a2a]"
              }`}
              onClick={() => insertMention(option)}
            >
              @{option}
            </li>
          ))}
        </ul>
      </div>
    )
  }

  return (
    <div className="relative w-full">
      <div className="flex items-center border rounded-md bg-white overflow-hidden">
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          className="w-full px-3 py-2 outline-none"
        />
        <button
          onClick={handleSubmit}
          disabled={!inputValue.trim() || disabled}
          className={`px-4 py-2 rounded-r-md transition-colors ${
            inputValue.trim() && !disabled ? "bg-[#0061FF] text-white" : "bg-gray-100 text-gray-400 cursor-not-allowed"
          }`}
        >
          Send
        </button>
      </div>
      {renderMentionMenu()}
    </div>
  )
}
