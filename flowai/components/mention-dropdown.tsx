"use client"

import { useState, useEffect, useRef } from "react"

interface MentionDropdownProps {
  isOpen: boolean
  options: string[]
  position: { top: number; left: number }
  onSelect: (option: string) => void
}

export default function MentionDropdown({ isOpen, options, position, onSelect }: MentionDropdownProps) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isOpen) {
      setSelectedIndex(0)
    }
  }, [isOpen])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return

      switch (e.key) {
        case "ArrowDown":
          e.preventDefault()
          setSelectedIndex((prev) => (prev + 1) % options.length)
          break
        case "ArrowUp":
          e.preventDefault()
          setSelectedIndex((prev) => (prev - 1 + options.length) % options.length)
          break
        case "Enter":
          e.preventDefault()
          onSelect(options[selectedIndex])
          break
        case "Escape":
          e.preventDefault()
          onSelect("")
          break
        case "Tab":
          e.preventDefault()
          onSelect(options[selectedIndex])
          break
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [isOpen, options, selectedIndex, onSelect])

  if (!isOpen) return null

  return (
    <div
      ref={dropdownRef}
      className="absolute z-50 bg-[#1e1e1e] rounded-md shadow-[0px_2px_1px_-1px_rgba(0,0,0,0.098),0px_1px_1px_0px_rgba(0,0,0,0.069),0px_1px_3px_0px_rgba(0,0,0,0.059)] border border-[#333333] overflow-hidden"
      style={{
        bottom: `${window.innerHeight - position.top + 10}px`,
        left: position.left,
        minWidth: "150px",
      }}
    >
      <ul className="py-1">
        {options.map((option, index) => (
          <li
            key={option}
            className={`px-3 py-2 text-sm cursor-pointer ${
              index === selectedIndex ? "bg-[#0061FF] text-white" : "text-gray-200 hover:bg-[#2a2a2a]"
            }`}
            onClick={() => onSelect(option)}
          >
            @{option}
          </li>
        ))}
      </ul>
    </div>
  )
}
