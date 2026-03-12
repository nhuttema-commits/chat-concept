"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { ArrowUp } from "lucide-react"
import MentionDropdown from "./mention-dropdown"

interface ImprovedMentionInputProps {
  value: string
  onChange: (value: string) => void
  onSubmit: (value: string, mentions: string[]) => void
  placeholder?: string
  disabled?: boolean
}

export default function ImprovedMentionInput({
  value,
  onChange,
  onSubmit,
  placeholder = "Type a message...",
  disabled = false,
}: ImprovedMentionInputProps) {
  const [mentionDropdown, setMentionDropdown] = useState({
    isOpen: false,
    position: { top: 0, left: 0 },
    startPosition: 0,
  })
  const [mentions, setMentions] = useState<string[]>([])

  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const formRef = useRef<HTMLFormElement>(null)

  // Available mention options
  const MENTION_OPTIONS = ["Start", "Export", "LLM", "Form", "Choose", "Extract"]

  // Function to get caret position
  const getCaretCoordinates = () => {
    const textarea = textareaRef.current
    if (!textarea) return { top: 0, left: 0 }

    const { selectionStart } = textarea

    // Create a mirror div to calculate position
    const mirror = document.createElement("div")

    // Copy styles from textarea to mirror
    const style = window.getComputedStyle(textarea)
    const properties = [
      "font-family",
      "font-size",
      "font-weight",
      "line-height",
      "letter-spacing",
      "text-transform",
      "word-spacing",
      "padding-left",
      "padding-right",
      "padding-top",
      "padding-bottom",
      "border-width",
    ]

    properties.forEach((prop) => {
      // @ts-ignore
      mirror.style[prop] = style[prop]
    })

    mirror.style.position = "absolute"
    mirror.style.top = "0"
    mirror.style.left = "0"
    mirror.style.visibility = "hidden"
    mirror.style.whiteSpace = "pre-wrap"
    mirror.style.width = `${textarea.clientWidth}px`

    // Get text before caret
    const textBeforeCaret = textarea.value.substring(0, selectionStart)

    // Create a span for the caret position
    mirror.innerHTML = textBeforeCaret.replace(/\n/g, "<br>") + '<span id="caret">|</span>'

    document.body.appendChild(mirror)
    const caret = mirror.querySelector("#caret")

    const rect = caret?.getBoundingClientRect() || { top: 0, left: 0 }
    const textareaRect = textarea.getBoundingClientRect()

    document.body.removeChild(mirror)

    return {
      top: rect.top,
      left: rect.left,
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value
    const selectionStart = e.target.selectionStart

    // Check if @ was just typed
    if (value[selectionStart - 1] === "@") {
      // Get caret position
      const caretPosition = getCaretCoordinates()

      setMentionDropdown({
        isOpen: true,
        position: caretPosition,
        startPosition: selectionStart,
      })
    }

    onChange(value)
  }

  const handleMentionSelect = (option: string) => {
    if (!option) {
      setMentionDropdown((prev) => ({ ...prev, isOpen: false }))
      return
    }

    const textarea = textareaRef.current
    if (!textarea) return

    const { startPosition } = mentionDropdown
    const currentValue = textarea.value

    // Replace the @ with the selected mention
    const newText = currentValue.substring(0, startPosition - 1) + `@${option} ` + currentValue.substring(startPosition)

    // Update the value
    onChange(newText)

    // Add to mentions list
    setMentions((prev) => [...prev, option])

    // Close dropdown
    setMentionDropdown((prev) => ({ ...prev, isOpen: false }))

    // Focus back on textarea
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus()

        // Set cursor position after the inserted mention
        const newPosition = startPosition - 1 + option.length + 2 // +2 for @ and space
        textareaRef.current.setSelectionRange(newPosition, newPosition)
      }
    }, 0)
  }

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault()

    if (value.trim()) {
      // Extract mentions from the text
      const extractedMentions: string[] = []
      const regex = /@(\w+)/g
      let match

      while ((match = regex.exec(value)) !== null) {
        extractedMentions.push(match[1])
      }

      onSubmit(value, extractedMentions)
      setMentions([])
    }
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="relative">
      <Textarea
        ref={textareaRef}
        value={value}
        onChange={handleInputChange}
        placeholder={placeholder}
        className="w-full pr-12 resize-none"
        rows={1}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !mentionDropdown.isOpen) {
            e.preventDefault()
            handleSubmit()
          }
        }}
      />

      {mentionDropdown.isOpen && (
        <MentionDropdown
          isOpen={mentionDropdown.isOpen}
          options={MENTION_OPTIONS}
          position={mentionDropdown.position}
          onSelect={handleMentionSelect}
        />
      )}

      <Button
        type="submit"
        size="icon"
        className="absolute right-2 bottom-1.5 h-8 w-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 disabled:opacity-50 disabled:pointer-events-none transition-colors"
        disabled={!value.trim() || disabled}
        style={{
          backgroundColor: value.trim() && !disabled ? "#0061FF" : "",
          color: value.trim() && !disabled ? "white" : "",
        }}
      >
        <ArrowUp size={18} />
      </Button>
    </form>
  )
}
