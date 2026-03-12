"use client"

import type React from "react"
import { ChevronDown, ChevronUp, ChevronRight, User, MoreHorizontal } from "lucide-react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

// Custom expand icon with one arrow up-right and one arrow down-left
const ExpandIcon = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Arrow pointing up-right */}
    <path d="M14 4h6v6M20 4l-8 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    {/* Arrow pointing down-left */}
    <path d="M10 20H4v-6M4 20l8-8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

interface CodeBlockProps {
  code: string
  language?: string
  truncated?: boolean
  customTitle?: string
  hideButtons?: boolean
  customContent?: React.ReactNode
  diffContent?: React.ReactNode
  showDiffOption?: boolean
  customHeader?: React.ReactNode
  removeShadow?: boolean
  hideApplyButton?: boolean
  blockIcon?: React.ReactNode
  diffSummary?: React.ReactNode
}

// Custom stop icon component - circle with square in center
const StopIcon = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="12" cy="12" r="10" fill="currentColor" />
    <rect x="8" y="8" width="8" height="8" fill="white" />
  </svg>
)

export default function CodeBlock({
  code,
  language = "json",
  truncated = true,
  customTitle,
  hideButtons = false,
  customContent,
  diffContent,
  showDiffOption = false,
  customHeader,
  removeShadow = false,
  hideApplyButton = false,
  blockIcon,
  diffSummary,
}: CodeBlockProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [isCopied, setIsCopied] = useState(false)
  const [isCollapsed, setIsCollapsed] = useState(true)
  const [showDiff, setShowDiff] = useState(true)
  const [codeView, setCodeView] = useState<"proposed" | "current">("proposed")

  // Reset expanded state when toggling between diff and code
  useEffect(() => {
    setIsExpanded(false)
  }, [showDiff])

  // Remove the markdown code block syntax if present
  const cleanCode = code.replace(/^```\w*\n/, "").replace(/\n```$/, "")

  // Current code (simulated - in real implementation this would come from props)
  const currentCode = `{
  "block_name": "GetMedications",
  "block_task_description": "Original task description",
  "prev_block_id": null,
  "next_block_id": "get-labs-002",
  "block_output_json": {
    "medications": [
      {
        "name": "Metformin",
        "dosage": "500mg",
        "frequency": "twice daily"
      }
    ],
    "last_updated": "2024-01-15"
  }
}`

  const copyToClipboard = () => {
    const textToCopy = codeView === "proposed" ? cleanCode : currentCode
    navigator.clipboard.writeText(textToCopy)
    setIsCopied(true)
    setTimeout(() => setIsCopied(false), 2000)
  }

  const openInLargerWindow = () => {
    // In a real implementation, this would open the content in a modal or new window
    alert("Opening in larger window...")
  }

  // Function to get the appropriate icon and title based on language
  function getHeaderContent() {
    // If a custom title is provided, use it without an icon
    if (customTitle) {
      return {
        title: customTitle,
        icon: null,
      }
    }

    switch (language.toLowerCase()) {
      case "json":
        return {
          title: "Voice call",
          icon: (
            <div
              className="h-6 w-6 rounded-md flex items-center justify-center mr-2"
              style={{
                background: "linear-gradient(to bottom, #a044ff 0%, #6a3093 100%)",
              }}
            >
              <User size={14} className="text-white" />
            </div>
          ),
        }
      default:
        return {
          title: language.toUpperCase(),
          icon: null,
        }
    }
  }

  const { title, icon } = getHeaderContent()

  const toggleDiff = () => {
    setShowDiff(!showDiff)
  }

  return (
    <div
      className="relative rounded-md overflow-hidden border border-[#e0e0e0]"
      style={{ marginTop: "8px", marginBottom: "16px" }}
    >
      {customHeader ? (
        customHeader
      ) : (
        <div
          className={`flex justify-between items-center px-3 py-3 text-xs text-[#3F3F3F] transition-colors duration-300 ${
            isCollapsed ? "bg-white" : "bg-[#FAFAFA] border-b border-[#e0e0e0]"
          }`}
        >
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
              {blockIcon && <div className="mr-2">{blockIcon}</div>}
              {!customTitle && !blockIcon && icon}
              <span className="text-[#3F3F3F] font-normal" style={{ fontSize: "calc(0.75rem + 2px)" }}>
                {title}
              </span>
            </div>
          </div>
          <div className="flex items-center">
            {/* Icon buttons with fade in/out animation */}
            {!hideButtons && (
              <div
                className={`flex items-center transition-opacity duration-300 ease-in-out ${
                  isCollapsed ? "opacity-0 pointer-events-none" : "opacity-100"
                }`}
              >
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-6 w-6 text-[#3F3F3F] hover:text-[#3F3F3F] hover:bg-[#F7F7F7] bg-white border border-[#EDEDED] flex items-center justify-center"
                    >
                      <div className="scale-[0.7]">
                        <MoreHorizontal />
                      </div>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={toggleDiff} className="text-[13px]">
                      {showDiff ? "Show code" : "Show diff"}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                {/* Always show external link button - moved after removing copy */}
                <Button
                  variant="outline"
                  size="icon"
                  className="h-6 w-6 text-[#3F3F3F] hover:text-[#3F3F3F] hover:bg-[#F7F7F7] bg-white border border-[#EDEDED] flex items-center justify-center ml-1"
                  onClick={openInLargerWindow}
                >
                  <div className="scale-[0.7]">
                    <ExpandIcon />
                  </div>
                </Button>
                {!hideApplyButton && (
                  <Button
                    size="sm"
                    className="h-6 text-xs text-white px-2 py-0 ml-1 border-none"
                    style={{ backgroundColor: "#0061FF" }}
                    onClick={() => {
                      alert("Applied code changes")
                      // In a real implementation, this would apply the code changes
                    }}
                  >
                    Apply
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Content container with CSS transition */}
      <div
        className="transition-all duration-500 ease-in-out bg-white overflow-hidden"
        style={{
          maxHeight: isCollapsed ? "0" : "5000px",
          opacity: isCollapsed ? 0 : 1,
        }}
      >
        {/* Content wrapper with vignette effect when not expanded */}
        <div className="relative">
          <div
            className="transition-all duration-500 ease-in-out"
            style={{
              maxHeight: isExpanded ? "2000px" : "240px",
              overflow: "hidden",
              transition: "max-height 0.5s ease-in-out",
            }}
          >
            {showDiff && diffContent ? (
              <div>
                {/* Diff summary section */}
                {diffSummary && <div className="bg-[#f7f7f7] rounded-md m-3 mb-0 p-0">{diffSummary}</div>}

                {/* Diff content */}
                <div className="p-3 text-xs text-[#3F3F3F]" style={{ lineHeight: "1.5" }}>
                  <pre
                    className="whitespace-pre-wrap"
                    style={{
                      backgroundColor: "transparent",
                      margin: 0,
                    }}
                  >
                    <code>{diffContent}</code>
                  </pre>
                </div>
              </div>
            ) : customContent ? (
              <div>{customContent}</div>
            ) : (
              <div>
                {/* Tab-style toggle for Proposed/Current when in code view */}
                {!showDiff && showDiffOption && (
                  <div className="px-3 pt-3 pb-2">
                    <div className="flex bg-[#F7F7F7] rounded-lg p-1 w-full">
                      <button
                        onClick={() => setCodeView("proposed")}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors flex-1 ${
                          codeView === "proposed"
                            ? "bg-white text-gray-900 shadow-sm"
                            : "text-gray-600 hover:text-gray-900"
                        }`}
                      >
                        Proposed
                      </button>
                      <button
                        onClick={() => setCodeView("current")}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors flex-1 ${
                          codeView === "current"
                            ? "bg-white text-gray-900 shadow-sm"
                            : "text-gray-600 hover:text-gray-900"
                        }`}
                      >
                        Current
                      </button>
                    </div>
                  </div>
                )}

                {/* Code content */}
                <pre
                  className={`${!showDiff && showDiffOption ? "px-3 pb-3" : "p-3"} text-xs leading-relaxed text-[#3F3F3F]`}
                  style={{
                    margin: 0,
                    backgroundColor: "transparent",
                  }}
                >
                  <code>{codeView === "proposed" ? cleanCode : currentCode}</code>
                </pre>
              </div>
            )}
          </div>

          {/* Vignette overlay when content is truncated and not expanded */}
          {truncated && !customContent && !isExpanded && !isCollapsed && (
            <div
              className="absolute bottom-0 left-0 right-0 h-8 pointer-events-none"
              style={{
                background:
                  "linear-gradient(to bottom, transparent 0%, rgba(255, 255, 255, 0.8) 70%, rgba(255, 255, 255, 1) 100%)",
              }}
            />
          )}
        </div>

        {/* Show More/Less button - only show when not collapsed and content is truncated */}
        {truncated && !customContent && !isCollapsed && (
          <div className="flex justify-center py-1 bg-white">
            <Button
              variant="ghost"
              size="sm"
              className="text-xs text-[#3F3F3F] hover:bg-[#FAFAFA] flex items-center rounded-md px-3 h-8 min-w-[100px] justify-center"
              onClick={() => setIsExpanded(!isExpanded)}
              style={{ borderRadius: "4px" }}
            >
              {isExpanded ? (
                <>
                  <ChevronUp size={14} className="mr-1 text-[#3F3F3F]" /> Show Less
                </>
              ) : (
                <>
                  <ChevronDown size={14} className="mr-1 text-[#3F3F3F]" /> Show More
                </>
              )}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
