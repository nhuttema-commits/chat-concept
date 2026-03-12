"use client"

import { useState, useEffect, useRef } from "react"
import { Search, ChevronDown, ArrowLeft, X, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import ChatInterface from "./chat-interface"
import BlockPanel from "./block-panel"
import { WorkflowCanvas } from "./workflow-canvas"
import { workflowNodes } from "@/data/workflow-data"
import type { WorkflowNode } from "@/types/workflow"

export default function WorkflowPage() {
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [selectedNode, setSelectedNode] = useState<WorkflowNode | null>(null)
  const [isBlockPanelOpen, setIsBlockPanelOpen] = useState(false)
  const [isClient, setIsClient] = useState(false)
  const chatInputRef = useRef<HTMLInputElement | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [isChatExpanded, setIsChatExpanded] = useState(false)
  const [showTooltip, setShowTooltip] = useState(false)
  const [tooltipClosed, setTooltipClosed] = useState(false)
  // Initialize with predefined events
  const [nodeEvents, setNodeEvents] = useState<Record<string, string>>({
    "get-patient": "Flow started",
    "fhir-appointments": "In scope",
    "generate-report": "Completed",
  })
  const sparkleButtonRef = useRef<HTMLButtonElement>(null)
  const chatContainerRef = useRef<HTMLDivElement>(null)

  // Ensure we're on the client side before showing the chat panel
  useEffect(() => {
    setIsClient(true)
    // Show tooltip after a short delay on initial load
    const timer = setTimeout(() => {
      if (!tooltipClosed) {
        setShowTooltip(true)
      }
    }, 1500)
    return () => clearTimeout(timer)
  }, [tooltipClosed])

  const toggleChat = () => {
    setIsChatOpen((prev) => !prev)

    // Focus the input when chat is opened
    if (!isChatOpen) {
      setTimeout(() => {
        // Use the ref passed to the ChatInterface
        const inputElement = document.querySelector(".chat-input-field") as HTMLInputElement
        if (inputElement) {
          inputElement.focus()
        }
      }, 300) // Wait for animation to complete
    }
  }

  const toggleChatExpand = () => {
    setIsChatExpanded((prev) => !prev)
  }

  const handleNodeClick = (node: WorkflowNode) => {
    setSelectedNode(node)
    setIsBlockPanelOpen(true)
  }

  const handleCloseBlockPanel = () => {
    setIsBlockPanelOpen(false)
    setSelectedNode(null)
  }

  const handleEventAdded = (nodeId: string, eventName: string, eventType: string) => {
    setNodeEvents((prev) => ({
      ...prev,
      [nodeId]: eventName,
    }))
  }

  const handleCloseTooltip = () => {
    setShowTooltip(false)
    setTooltipClosed(true)
  }

  const handleAIButtonClick = () => {
    // Close tooltip when button is clicked
    if (showTooltip) {
      setShowTooltip(false)
      setTooltipClosed(true)
    }
    toggleChat()
  }

  // Add event listener to close chat when closeChat event is fired
  useEffect(() => {
    const handleCloseChat = () => {
      setIsChatOpen(false)
      setIsChatExpanded(false) // Reset expansion when closing
    }

    window.addEventListener("closeChat", handleCloseChat)
    return () => {
      window.removeEventListener("closeChat", handleCloseChat)
    }
  }, [])

  useEffect(() => {
    const handleProcessingStart = () => {
      setIsProcessing(true)
    }

    const handleProcessingEnd = () => {
      setIsProcessing(false)
    }

    window.addEventListener("processingStart", handleProcessingStart)
    window.addEventListener("processingEnd", handleProcessingEnd)

    return () => {
      window.removeEventListener("processingStart", handleProcessingStart)
      window.removeEventListener("processingEnd", handleProcessingEnd)
    }
  }, [])

  return (
    <div className="h-screen bg-gray-50 relative overflow-hidden flex flex-col font-sans">
      {/* Header */}
      <header className="bg-[#002766] text-white px-6 py-3 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-8">
            <img src="/notable-logo.svg" alt="Notable" style={{ width: "34px" }} className="h-auto" />
            <nav className="flex items-center space-x-6">
              <span className="hover:text-blue-200 cursor-pointer">Appointments</span>
              <span className="hover:text-blue-200 cursor-pointer">Providers</span>
              <span className="hover:text-blue-200 cursor-pointer">Reports</span>
              <div className="flex items-center space-x-1 hover:text-blue-200 cursor-pointer">
                <span>Messaging</span>
                <ChevronDown size={16} />
              </div>
              <div className="flex items-center space-x-1 hover:text-blue-200 cursor-pointer">
                <span>Payments</span>
                <ChevronDown size={16} />
              </div>
              <span className="hover:text-blue-200 cursor-pointer">Assistant</span>
              <div className="flex items-center space-x-1 hover:text-blue-200 cursor-pointer">
                <span className="font-medium">Workflows</span>
                <ChevronDown size={16} />
              </div>
              <div className="flex items-center space-x-1 hover:text-blue-200 cursor-pointer">
                <span>Integrations</span>
                <ChevronDown size={16} />
              </div>
              <div className="flex items-center space-x-1 hover:text-blue-200 cursor-pointer">
                <span>More</span>
                <ChevronDown size={16} />
              </div>
            </nav>
          </div>
          <div className="flex items-center" style={{ gap: "8px" }}>
            {/* AI Assistant Button with Tooltip */}
            <div className="relative">
              <button
                ref={sparkleButtonRef}
                onClick={handleAIButtonClick}
                className="flex items-center px-3 h-8 rounded-md border border-opacity-30 bg-opacity-10 transition-all duration-300 ease-in-out text-white text-sm font-medium bg-transparent border-[rgba(255,255,255,0.2)] hover:bg-white hover:bg-opacity-15"
                data-sparkle-button
              >
                <Sparkles className="w-4 h-4 mr-2" />
                AI Assistant
              </button>

              {/* Tooltip */}
              {showTooltip && (
                <div
                  className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 z-50 animate-tooltip-in"
                  style={{ width: "280px" }}
                >
                  {/* Tooltip arrow */}
                  <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
                    <div className="w-4 h-4 bg-gray-900 rotate-45"></div>
                  </div>

                  {/* Tooltip content */}
                  <div className="bg-gray-900 text-white rounded-lg p-4 shadow-xl">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center mb-2">
                          <Sparkles className="w-4 h-4 mr-2" />
                          <span className="font-medium text-sm">AI Assistant</span>
                        </div>
                        <p className="text-sm text-gray-300 leading-relaxed">
                          Explain this flow with AI, make changes, get recommendations, and more
                        </p>
                      </div>
                      <button
                        onClick={handleCloseTooltip}
                        className="ml-3 p-1 hover:bg-gray-800 rounded transition-colors flex-shrink-0"
                      >
                        <X size={14} className="text-gray-400" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white" size={16} />
              <Input
                placeholder="Search Notable"
                className="pl-10 bg-white bg-opacity-20 text-white border-0 placeholder:text-white h-8"
                style={{ width: "240px" }}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Sub-header */}
      <div className="bg-white border-b px-6 py-2 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Button variant="ghost" size="icon" className="mr-1">
              <ArrowLeft size={20} className="text-[#2563eb]" />
            </Button>
            <h1 className="text-xl font-medium">Fort Bone Density CT Observation</h1>
          </div>
          <div className="flex items-center" style={{ gap: "8px" }}>
            <Button variant="outline" size="sm">
              Save
            </Button>
            <Button variant="outline" size="sm">
              Test
            </Button>
            <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white">
              Move to review
            </Button>
          </div>
        </div>
      </div>

      {/* Main content area */}
      <div className="relative flex-1 min-h-0">
        {/* Workflow canvas */}
        <div className="absolute inset-0">
          <WorkflowCanvas
            nodes={workflowNodes}
            onNodeClick={handleNodeClick}
            selectedNodeId={selectedNode?.id}
            isProcessing={isProcessing}
            nodeEvents={nodeEvents}
          />
        </div>
      </div>

      {/* Block Panel */}
      <BlockPanel
        node={selectedNode}
        isOpen={isBlockPanelOpen}
        onClose={handleCloseBlockPanel}
        onEventAdded={handleEventAdded}
        existingEvents={nodeEvents}
      />

      {/* Chat panel with scale animation always from bottom right AND position transition */}
      {isClient && (
        <div
          ref={chatContainerRef}
          className={`fixed bg-white z-50 overflow-hidden transition-all duration-300 ease-out ${
            isChatOpen ? "scale-100 opacity-100" : "scale-0 opacity-0"
          }`}
          data-chat-open={isChatOpen}
          style={{
            right: isBlockPanelOpen ? "436px" : "16px",
            bottom: "16px",
            width: isChatExpanded ? "500px" : "380px", // 380px + 120px = 500px
            height: isChatExpanded ? "calc(100vh - 137px)" : "530px",
            maxHeight: "calc(100vh - 137px)",
            border: "1px solid rgb(229, 231, 235)",
            borderRadius: "12px",
            boxShadow: "0 10px 25px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
            transformOrigin: "bottom right",
            transition:
              "transform 0.3s ease-out, opacity 0.3s ease-out, width 0.3s ease-in-out, height 0.3s ease-in-out, right 0.3s ease-in-out",
          }}
        >
          {isChatOpen && (
            <ChatInterface inputRef={chatInputRef} isExpanded={isChatExpanded} onToggleExpand={toggleChatExpand} />
          )}
        </div>
      )}

      <style jsx>{`
        @keyframes tooltip-in {
          0% {
            opacity: 0;
            transform: translateX(-50%) translateY(-8px) scale(0.95);
          }
          100% {
            opacity: 1;
            transform: translateX(-50%) translateY(0) scale(1);
          }
        }

        .animate-tooltip-in {
          animation: tooltip-in 0.2s ease-out forwards;
        }
      `}</style>
    </div>
  )
}
