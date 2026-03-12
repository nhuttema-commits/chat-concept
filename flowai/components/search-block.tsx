"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ChevronRight, Search, MoreHorizontal } from "lucide-react"

interface SearchBlockProps {
  title?: string
  content?: string
}

export default function SearchBlock({ title = "Search Results", content = "" }: SearchBlockProps) {
  const [isCollapsed, setIsCollapsed] = useState(true)

  return (
    <div className="relative rounded-md overflow-hidden border border-[#d9d9d9] my-6 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.098)]">
      <div className="flex justify-between items-center px-3 py-3 bg-[#FAFAFA] text-xs text-[#3F3F3F] border-b border-[#d9d9d9]">
        <div className="flex items-center" style={{ marginLeft: "-2px" }}>
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="mr-1 p-1 rounded-md hover:bg-white hover:shadow-sm transition-all duration-200"
            aria-label={isCollapsed ? "Expand" : "Collapse"}
          >
            <ChevronRight
              size={16}
              className={`transition-transform duration-300 ease-in-out text-[#3F3F3F] ${
                isCollapsed ? "" : "transform rotate-90"
              }`}
            />
          </button>
          <div className="flex items-center">
            <div
              className="h-6 w-6 rounded-md flex items-center justify-center mr-2"
              style={{
                background: "linear-gradient(to bottom, #0061FF 0%, #0043B0 100%)",
              }}
            >
              <Search size={14} className="text-white" />
            </div>
            <span className="font-medium text-[#3F3F3F]" style={{ fontSize: "calc(0.75rem + 2px)" }}>
              {title}
            </span>
          </div>
        </div>
        <div className="flex items-center">
          <Button
            variant="outline"
            size="icon"
            className="h-6 w-6 text-[#3F3F3F] hover:text-[#3F3F3F] hover:bg-[#F7F7F7] bg-white border border-[#BFBFBF] flex items-center justify-center"
            onClick={() => {
              alert("More options")
              // In a real implementation, this would show a dropdown menu
            }}
          >
            <div className="scale-[0.7]">
              <MoreHorizontal />
            </div>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-6 text-xs text-[#0061FF] hover:text-[#0061FF] hover:bg-[#F0F6FF] px-2 py-0 bg-white border border-[#99C0FF] ml-1"
          >
            View block
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-6 text-xs text-[#0061FF] hover:text-[#0061FF] hover:bg-[#F0F6FF] px-2 py-0 bg-white border border-[#99C0FF] ml-1"
            onClick={() => {
              alert("Applied search results")
              // In a real implementation, this would apply the search results
            }}
          >
            Apply
          </Button>
        </div>
      </div>

      {/* Content container with CSS transition */}
      <div
        className="transition-all duration-500 ease-in-out bg-white overflow-hidden"
        style={{
          maxHeight: isCollapsed ? "0" : "2000px", // Use a large value that will contain all content
          opacity: isCollapsed ? 0 : 1,
        }}
      >
        <div>
          <div className="relative">
            <pre className="p-3 text-xs leading-relaxed text-[#3F3F3F] overflow-auto">
              <code>{content || "No search results available."}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  )
}
