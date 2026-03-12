"use client"

import { useState, useEffect } from "react"
import {
  X,
  MoreHorizontal,
  Play,
  User,
  Clock,
  Database,
  GitBranch,
  ChevronDown,
  BarChart3,
  Sparkles,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import type { WorkflowNode } from "@/types/workflow"

interface BlockPanelProps {
  node: WorkflowNode | null
  isOpen: boolean
  onClose: () => void
  onEventAdded?: (nodeId: string, eventName: string, eventType: string) => void
  existingEvents?: Record<string, string>
}

interface EventData {
  name: string
  type: string
  trigger: string
  attributes: Array<{ name: string; value: string }>
}

// V0-style loader component
const V0Loader = ({ size = 16, className = "" }: { size?: number; className?: string }) => (
  <svg
    className={`animate-spin ${className}`}
    width={size}
    height={size}
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
  >
    <g>
      <circle cx="12" cy="3" r="1" opacity="0.16" />
      <circle cx="16.5" cy="4.21" r="1" opacity="0.25" />
      <circle cx="19.79" cy="7.5" r="1" opacity="0.33" />
      <circle cx="21" cy="12" r="1" opacity="0.42" />
      <circle cx="19.79" cy="16.5" r="1" opacity="0.5" />
      <circle cx="16.5" cy="19.79" r="1" opacity="0.58" />
      <circle cx="12" cy="21" r="1" opacity="0.67" />
      <circle cx="7.5" cy="19.79" r="1" opacity="0.75" />
      <circle cx="4.21" cy="16.5" r="1" opacity="0.83" />
      <circle cx="3" cy="12" r="1" opacity="0.92" />
      <circle cx="4.21" cy="7.5" r="1" opacity="1" />
      <circle cx="7.5" cy="4.21" r="1" opacity="0.08" />
    </g>
  </svg>
)

// Line segments icon component
const LineSegmentsIcon = ({ color = "#737373", size = 16 }: { color?: string; size?: number }) => (
  <BarChart3 size={size} style={{ color }} />
)

export default function BlockPanel({ node, isOpen, onClose, onEventAdded, existingEvents = {} }: BlockPanelProps) {
  const [activeTab, setActiveTab] = useState("Configuration")
  const [mockOutputEnabled, setMockOutputEnabled] = useState(false)
  const [animationClass, setAnimationClass] = useState("")
  const [events, setEvents] = useState<EventData[]>([])
  const [isAddingEvent, setIsAddingEvent] = useState(false)
  const [newAttributeName, setNewAttributeName] = useState("")
  const [newAttributeValue, setNewAttributeValue] = useState("")

  // Initialize events based on existing events when node changes
  useEffect(() => {
    if (node && existingEvents[node.id]) {
      const eventName = existingEvents[node.id]
      const newEvent: EventData = {
        name: eventName,
        type: eventName.toLowerCase().replace(" ", "-"),
        trigger: "When block ends",
        attributes: [
          { name: "isTest", value: "{{call.icd10.data}}" },
          { name: "patientId", value: "{{patient.id}}" },
          { name: "timestamp", value: "{{block.timestamp}}" },
        ],
      }
      setEvents([newEvent])
    } else {
      setEvents([])
    }
  }, [node, existingEvents])

  // Handle animation state
  useEffect(() => {
    if (isOpen) {
      setAnimationClass("animate-slide-in")
    } else {
      setAnimationClass("animate-slide-out")
    }
  }, [isOpen])

  // If no node or not open, don't render anything
  if (!node) return null

  const tabs = ["Configuration", "Analytics", "Documentation"]

  // Get block icon and color based on type - matching canvas icons
  const getBlockIcon = () => {
    switch (node.type) {
      case "start":
        return <Play className="w-4 h-4 text-white" />
      case "api":
        return <User className="w-4 h-4 text-white" />
      case "wait":
        return <Clock className="w-4 h-4 text-white" />
      case "fhir":
        return <Database className="w-4 h-4 text-white" />
      case "conditional":
        return <GitBranch className="w-4 h-4 text-white" />
      default:
        return <div className="w-4 h-4 bg-gray-400 rounded" />
    }
  }

  const getBlockColor = () => {
    switch (node.type) {
      case "start":
        return "bg-green-500"
      case "api":
        return "bg-purple-500"
      case "wait":
        return "bg-orange-500"
      case "fhir":
        return "bg-teal-500"
      case "conditional":
        return "bg-orange-600"
      default:
        return "bg-gray-500"
    }
  }

  const handleExplainWithAI = () => {
    // First, ensure chat is open
    const chatContainer = document.querySelector('[data-chat-open="true"]')
    if (!chatContainer) {
      const sparkleButton = document.querySelector("button[data-sparkle-button]") as HTMLButtonElement
      if (sparkleButton) {
        sparkleButton.click()
      }
    }

    // Wait a moment for chat to open, then trigger the explain action
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent("triggerExplainEvents"))
    }, 100)
  }

  const handleAddEvent = (eventName: string) => {
    setIsAddingEvent(true)

    // Show loader for 1.5 seconds
    setTimeout(() => {
      const newEvent: EventData = {
        name: eventName,
        type: eventName.toLowerCase().replace(" ", "-"),
        trigger: "When block ends",
        attributes: [
          { name: "isTest", value: "{{call.icd10.data}}" },
          { name: "patientId", value: "{{patient.id}}" },
          { name: "timestamp", value: "{{block.timestamp}}" },
        ],
      }

      setEvents([...events, newEvent])

      // Notify parent component about the event addition
      if (onEventAdded && node) {
        onEventAdded(node.id, eventName, eventName.toLowerCase().replace(" ", "-"))
      }

      setIsAddingEvent(false)
    }, 1500)
  }

  const handleAddAttribute = (eventIndex: number) => {
    if (newAttributeName.trim() && newAttributeValue.trim()) {
      const updatedEvents = [...events]
      updatedEvents[eventIndex].attributes.push({
        name: newAttributeName.trim(),
        value: newAttributeValue.trim(),
      })
      setEvents(updatedEvents)
      setNewAttributeName("")
      setNewAttributeValue("")
    }
  }

  const eventSuggestions = [
    {
      name: "Ingested",
      description: "Track when a referral is first received and enters your system for processing.",
    },
    {
      name: "In Scope",
      description: "Track when a referral meets the criteria to be worked within your configured flow.",
    },
    {
      name: "Patient Matched",
      description: "Track when a referral is successfully matched to an existing patient record.",
    },
    {
      name: "Exported",
      description: "Track when referral data is exported to external systems.",
    },
    {
      name: "Returned",
      description: "Track when a referral is returned for additional information or processing.",
    },
    {
      name: "Completed",
      description: "Track when a referral has been fully processed and completed.",
    },
  ]

  return (
    <div
      className={`fixed bg-white border-l border-gray-200 z-40 ${animationClass} flex flex-col`}
      style={{
        width: "420px",
        top: "114px",
        right: isOpen ? "0" : "-420px",
        height: "calc(100vh - 114px)",
      }}
    >
      {/* Header - Sticky */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white z-10">
        <div className="flex items-center space-x-3 flex-1 min-w-0">
          <div className={`${getBlockColor()} w-8 h-8 rounded flex items-center justify-center flex-shrink-0`}>
            {getBlockIcon()}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-semibold truncate text-[rgba(63,63,63,1)]">{node.title}</h2>
            <p
              className="text-gray-500 overflow-hidden"
              style={{
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                lineHeight: "1.4",
                maxHeight: "2.8em",
                fontSize: "12px",
              }}
            >
              {node.description}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2 flex-shrink-0">
          <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-500 hover:text-gray-700">
            <MoreHorizontal size={16} />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-500 hover:text-gray-700">
            <Play size={16} />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-500 hover:text-gray-700" onClick={onClose}>
            <X size={16} />
          </Button>
        </div>
      </div>

      {/* Tabs - Sticky with contained gray background matching event suggestions */}
      <div className="px-4 py-3 z-10">
        <div className="flex space-x-1 bg-gray-50 rounded-lg p-1 py-2">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-2 text-sm font-medium rounded-md transition-colors px-4 ${
                activeTab === tab
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-200"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Content - Scrollable */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 space-y-6">
          {activeTab === "Configuration" && (
            <>
              {/* Type */}
              <div className="space-y-2">
                <Label htmlFor="type" className="text-sm font-medium text-gray-700">
                  Type
                </Label>
                <div className="relative">
                  <Input id="type" value="User Defined" className="pr-8" readOnly />
                  <button className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    <X size={16} />
                  </button>
                </div>
              </div>

              {/* Form Set ID */}
              <div className="space-y-2">
                <Label htmlFor="formSetId" className="text-sm font-medium text-gray-700">
                  Form Set ID
                </Label>
                <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
                  <code className="text-sm text-blue-800">{"{{findFormSetId.data}}"}</code>
                </div>
              </div>

              {/* Form Template ID */}
              <div className="space-y-2">
                <Label htmlFor="formTemplateId" className="text-sm font-medium text-gray-700">
                  Form Template ID
                </Label>
                <Input id="formTemplateId" placeholder="" className="bg-gray-50" />
              </div>

              {/* Primitive */}
              <div className="space-y-2">
                <Label htmlFor="primitive" className="text-sm font-medium text-gray-700">
                  Primitive
                </Label>
                <Input id="primitive" placeholder="" className="bg-gray-50" />
              </div>

              {/* Mock output for test run */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="mockOutput" className="text-sm font-medium text-gray-700">
                    Mock output for test run
                  </Label>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-gray-500">Off</span>
                    <Switch id="mockOutput" checked={mockOutputEnabled} onCheckedChange={setMockOutputEnabled} />
                  </div>
                </div>
                <p className="text-xs text-gray-500">
                  When enabled, this block will skip running during a test run and output the data below.
                </p>
              </div>
            </>
          )}

          {activeTab === "Analytics" && (
            <div className="space-y-8">
              {/* Top section - either no events/loading or events list */}
              {events.length === 0 && !isAddingEvent ? (
                /* No events added section with better vertical centering */
                <div className="flex items-center justify-center" style={{ minHeight: "500px" }}>
                  <div className="text-center leading-8">
                    <h3 className="text-base font-semibold mb-2 text-[rgba(63,63,63,1)]">No events added</h3>
                    <div className="mx-auto mb-4" style={{ width: "320px" }}>
                      <p className="text-sm" style={{ color: "#737373" }}>
                        Events help you to capture important steps. Add one here if it matters for reporting.
                      </p>
                    </div>
                    <div className="flex flex-col items-center space-y-4">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 flex items-center"
                            style={{ height: "32px" }}
                          >
                            <LineSegmentsIcon color="white" size={16} />
                            <span className="ml-1">Add event</span>
                            <ChevronDown size={16} className="ml-0.5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="center" className="w-56">
                          {eventSuggestions.map((suggestion) => (
                            <DropdownMenuItem
                              key={suggestion.name}
                              onClick={() => handleAddEvent(suggestion.name)}
                              className="cursor-pointer"
                            >
                              {suggestion.name}
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                      <div className="my-1 py-1" style={{ paddingBottom: "4px" }}>
                        <button className="text-blue-600 border-0 p-0 h-auto" onClick={handleExplainWithAI}>
                          <div className="flex space-x-2 items-center my-0">
                            <Sparkles className="w-4 h-4" />
                            <span className="text-sm">Explain with AI</span>
                          </div>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : isAddingEvent ? (
                /* Loading state - matching the height of no events section */
                <div className="flex items-center justify-center" style={{ minHeight: "400px" }}>
                  <div>
                    <V0Loader size={24} className="text-blue-600 mx-auto mb-4" />
                    <p className="text-sm text-gray-600">Adding event...</p>
                  </div>
                </div>
              ) : (
                /* Events section when events exist */
                <div className="space-y-4">
                  {events.map((event, index) => (
                    <div key={index} className="rounded-lg border border-gray-200 overflow-hidden bg-white">
                      {/* Event header - ONLY the header has gray background */}
                      <div
                        className="flex items-center justify-between p-4 pb-3 pt-3"
                        style={{ backgroundColor: "#f8f9fa" }}
                      >
                        <h5 className="font-medium text-gray-900">{event.name}</h5>
                        <Button variant="ghost" size="icon" className="h-6 w-6 text-gray-400 hover:text-gray-600">
                          <MoreHorizontal size={14} />
                        </Button>
                      </div>

                      {/* Event content - white background */}
                      <div className="px-4 pb-4 space-y-4 bg-white">
                        {/* Event triggered - with 8px more spacing above */}
                        <div className="space-y-2" style={{ paddingTop: "8px" }}>
                          <Label className="text-sm font-medium text-gray-700">Event triggered</Label>
                          <Select defaultValue={event.trigger}>
                            <SelectTrigger className="bg-white border-gray-300">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="When block ends">When block ends</SelectItem>
                              <SelectItem value="When block starts">When block starts</SelectItem>
                              <SelectItem value="On success">On success</SelectItem>
                              <SelectItem value="On failure">On failure</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        {/* Attributes */}
                        <div className="space-y-3">
                          <Label className="text-sm font-medium text-gray-700">Attributes</Label>
                          <div className="bg-white border border-gray-200 rounded-md overflow-hidden">
                            {/* Table header - using same gray as event header */}
                            <div
                              className="grid grid-cols-12 gap-4 px-4 py-3 text-sm font-medium text-gray-700"
                              style={{ backgroundColor: "#f8f9fa" }}
                            >
                              <div className="col-span-4">Name</div>
                              <div className="col-span-6">Value</div>
                              <div className="col-span-2 text-right">Actions</div>
                            </div>

                            {/* Existing attributes */}
                            {event.attributes.map((attr, attrIndex) => (
                              <div
                                key={attrIndex}
                                className="grid grid-cols-12 gap-4 px-4 py-3 border-t border-gray-200 bg-white"
                              >
                                <div className="col-span-4 text-sm text-gray-900">{attr.name}</div>
                                <div className="col-span-6 text-sm text-gray-600">{attr.value}</div>
                                <div className="col-span-2 flex justify-end">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6 text-gray-400 hover:text-gray-600"
                                  >
                                    <MoreHorizontal size={12} />
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Add event button below events - styled like Save/Test buttons with 32px height */}
                  <div className="flex justify-start">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-gray-700 border-gray-300 hover:bg-gray-50 bg-white flex items-center"
                          style={{ height: "32px" }}
                        >
                          <LineSegmentsIcon color="#737373" size={16} />
                          <span className="ml-1">Add event</span>
                          <ChevronDown size={14} className="ml-0.5 text-gray-700" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" className="w-56">
                        {eventSuggestions.map((suggestion) => (
                          <DropdownMenuItem
                            key={suggestion.name}
                            onClick={() => handleAddEvent(suggestion.name)}
                            className="cursor-pointer"
                          >
                            {suggestion.name}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "Documentation" && (
            <div className="text-center text-gray-500 py-8">
              <p>Documentation will be displayed here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
