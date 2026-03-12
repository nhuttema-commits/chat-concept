"use client"

import React, { useRef } from "react"

import type { Message } from "@/types/chat"
import { Button } from "@/components/ui/button"
import CodeBlock from "./code-block"
import { MuiAvatar } from "./mui-avatar"
import { useState } from "react"
import { ThumbsUp, ThumbsDown, User, Check } from "lucide-react"

// Now let's import and use our new BlockTable component
import { BlockTable } from "./block-table"

// Updated interface without latestUserMessageId
interface MessageListProps {
  messages: Message[]
  onFeedback: (messageId: string, feedback: "positive" | "negative") => void
  viewportHeight: number
}

// Helper function to format list content with bold titles
const formatListContent = (content: string) => {
  return content
    .split("\n")
    .map((line) => {
      // Extract the number at the beginning of the line
      const match = line.match(/^(\d+)\.\s+(.+)$/)
      if (match) {
        const number = match[1]
        const restOfLine = match[2]

        // Create a structure with consistent alignment - using light gray for numbers and proper spacing
        // Decreased horizontal space by 4px (from 8px to 4px)
        return `<div style="display: flex; align-items: flex-start; margin-bottom: 8px; line-height: 1.4;">
                  <span style="width: 1.5em; text-align: left; color: #a6a6a6; line-height: 1.4; font-size: 14px; margin-left: 8px;">${number}.</span>
                  <div style="padding-left: 4px; flex: 1; line-height: 1.4; font-size: 14px; color: #3F3F3F;">
                    ${restOfLine}
                  </div>
                </div>`
      }
      return line
    })
    .join("")
}

// Helper function to format proposed updates with bold block names and code blocks
const formatProposedUpdatesWithCodeBlocks = (content: string) => {
  const lines = content.split("\n")
  const blocks = [
    {
      name: "GetMedications",
      code: `{
  "block_id": "get-medications-001",
  "block_type": "APICall",
  "block_name": "GetMedications",
  "block_task_description": "Retrieve patient medication history",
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
}`,
    },
    {
      name: "GetLabs",
      code: `{
  "block_id": "get-labs-002", 
  "block_type": "FormCollection",
  "block_name": "GetLabs",
  "block_task_description": "Collect lab result requirements",
  "prev_block_id": "get-medications-001",
  "next_block_id": "patient-validation-003",
  "block_output_json": {
    "required_labs": ["A1C", "Lipid Panel", "CBC"],
    "form_completed": true,
    "submission_date": "2024-01-15"
  }
}`,
    },
    {
      name: "PatientValidation",
      code: `{
  "block_id": "patient-validation-003",
  "block_type": "Validation",
  "block_name": "PatientValidation", 
  "block_task_description": "Validate patient data and insurance",
  "prev_block_id": "get-labs-002",
  "next_block_id": "notification-retry-004",
  "block_output_json": {
    "patient_valid": true,
    "insurance_verified": true,
    "validation_timestamp": "2024-01-15T10:30:00Z"
  }
}`,
    },
  ]

  return lines
    .map((line, lineIndex) => {
      const match = line.match(/^(\d+)\.\s+([^:]+):\s*(.+)$/)
      if (match) {
        const number = match[1]
        const blockName = match[2]
        const description = match[3]
        const blockData = blocks.find((b) => b.name === blockName)

        return `
      <div style="margin-bottom: 16px;">
        <div style="display: flex; align-items: flex-start; margin-bottom: 8px; line-height: 1.4;">
          <span style="width: 1.5em; text-align: left; color: #a6a6a6; line-height: 1.4; font-size: 14px; margin-left: 8px;">${number}.</span>
          <div style="padding-left: 4px; flex: 1; line-height: 1.4; font-size: 14px; color: #3F3F3F;">
            <span style="display: inline-block; background-color: #dbeafe; color: #1e40af; padding: 2px 6px; border-radius: 4px; font-weight: 500; margin-right: 4px;">@${blockName}</span>${description}
          </div>
        </div>
        <div style="margin-left: 32px;" data-code-block="${blockName}" data-code='${JSON.stringify(blockData?.code || "")}'>
          <!-- Code block will be inserted here -->
        </div>
      </div>
    `
      }
      return line
    })
    .join("")
}

// Function to render message content with mentions
const renderMessageWithMentions = (content: string, mentions?: string[]) => {
  if (!mentions || mentions.length === 0) {
    return <p className="text-sm whitespace-pre-wrap text-[#3F3F3F]">{content}</p>
  }

  // Split content by words and check for mentions
  const parts = content.split(/(@\w+)/).map((part, i) => {
    if (part.match(/^@\w+$/)) {
      const mentionName = part.substring(1)
      if (mentions.includes(mentionName)) {
        return (
          <span
            key={i}
            className="inline-flex items-center rounded-md bg-white px-1 py-0.5 text-sm font-medium text-[#3F3F3F] border border-[#e0e0e0]"
            style={{
              display: "inline-block",
              verticalAlign: "baseline",
              marginRight: "2px",
              lineHeight: "1",
              position: "relative",
              top: "0px",
            }}
          >
            {part}
          </span>
        )
      }
    }
    return <React.Fragment key={i}>{part}</React.Fragment>
  })

  return <p className="text-sm whitespace-pre-wrap text-[#3F3F3F]">{parts}</p>
}

// Add a structured response handler for when the user asks for a table and list
const renderStructuredResponse = (message: Message) => {
  // Check if this is a structured response message
  if (message.role === "assistant" && message.structuredResponse) {
    return (
      <div className="space-y-3">
        {message.sections?.map((section, index) => (
          <div key={index}>
            {section.type === "text" ? (
              <p className="text-sm whitespace-pre-wrap text-[#3F3F3F]">{section.content}</p>
            ) : section.type === "code" ? (
              <CodeBlock
                code={section.content}
                language={section.language || "json"}
                truncated={true}
                showDiffOption={false}
              />
            ) : null}
          </div>
        ))}

        {/* Removed "Proposed updates" header but kept the component */}
        <div style={{ marginTop: "20px" }}>
          <ProposedUpdatesWithCodeBlocks />
        </div>
      </div>
    )
  }
  return null
}

// V0-style spinner component
const V0Spinner = ({ size = 16 }: { size?: number }) => {
  return (
    <div className="inline-block" style={{ width: size, height: size }}>
      <svg
        className="animate-spin"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {Array.from({ length: 12 }).map((_, i) => (
          <rect
            key={i}
            x="11"
            y="1"
            width="2"
            height="6"
            rx="1"
            fill="currentColor"
            opacity={0.1 + i * 0.075}
            transform={`rotate(${i * 30} 12 12)`}
          />
        ))}
      </svg>
    </div>
  )
}

// Component to render proposed updates with embedded code blocks
const ProposedUpdatesWithCodeBlocks = () => {
  const [isProcessing, setIsProcessing] = useState(false)
  const [processingBlockId, setProcessingBlockId] = useState<string | null>(null)
  const [completedBlocks, setCompletedBlocks] = useState<string[]>([])
  const [showCodeBlocks, setShowCodeBlocks] = useState(true)
  const [showSummary, setShowSummary] = useState(false)

  const blocks = [
    {
      id: "get-medications",
      name: "GetMedications",
      description: "The flow begins and continues based on an initial decision to retrieve patient medication history.",
      status: "Add", // Add initial status
      code: `{
  "block_name": "GetMedications",
  "block_task_description": "Retrieve patient medication history",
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
}`,
      icon: "APICall",
      color: "bg-purple-500",
    },
    {
      id: "get-labs",
      name: "GetLabs",
      description: "Collects user input through filling out forms and validates lab result requirements.",
      status: "Update", // Add initial status
      code: `{
  "block_name": "GetLabs",
  "block_task_description": "Collect lab result requirements",
  "prev_block_id": "get-medications-001",
  "next_block_id": "patient-validation-003",
  "block_output_json": {
    "required_labs": ["A1C", "Lipid Panel", "CBC"],
    "form_completed": true,
    "submission_date": "2024-01-15"
  }
}`,
      icon: "Form",
      color: "bg-blue-500",
    },
    {
      id: "patient-validation",
      name: "PatientValidation",
      description: "Ensures patient data integrity and verifies insurance coverage before proceeding.",
      status: "Update", // Add initial status
      code: `{
  "block_name": "PatientValidation", 
  "block_task_description": "Validate patient data and insurance",
  "prev_block_id": "get-labs-002",
  "next_block_id": "notification-retry-004",
  "block_output_json": {
    "patient_valid": true,
    "insurance_verified": true,
    "validation_timestamp": "2024-01-15T10:30:00Z"
  }
}`,
      icon: "Validation",
      color: "bg-green-500",
    },
  ]

  const handleApplyAll = () => {
    setIsProcessing(true)

    // Dispatch event to gray out canvas
    window.dispatchEvent(new CustomEvent("processingStart"))

    // Process each block sequentially
    const processBlocks = async () => {
      for (let i = 0; i < blocks.length; i++) {
        const block = blocks[i]
        setProcessingBlockId(block.id)

        // Wait 3 seconds for each block
        await new Promise((resolve) => setTimeout(resolve, 3000))

        setCompletedBlocks((prev) => [...prev, block.id])
        setProcessingBlockId(null)
      }

      setIsProcessing(false)

      // After all blocks are completed, fade out code blocks and fade in summary
      setTimeout(() => {
        setShowCodeBlocks(false)
        setTimeout(() => {
          setShowSummary(true)
        }, 300) // Wait for fade out to complete
      }, 500)

      // Dispatch event to remove canvas graying
      window.dispatchEvent(new CustomEvent("processingEnd"))
    }

    processBlocks()
  }

  const handleStop = () => {
    setIsProcessing(false)
    setProcessingBlockId(null)
    // Dispatch event to remove canvas graying
    window.dispatchEvent(new CustomEvent("processingEnd"))
  }

  const handleUndo = () => {
    setCompletedBlocks([])
    setIsProcessing(false)
    setProcessingBlockId(null)
    setShowCodeBlocks(true)
    setShowSummary(false)
  }

  // Helper function to get icon based on block type
  const getBlockIcon = (iconType: string) => {
    switch (iconType) {
      case "APICall":
        return <User size={14} className="text-white" />
      case "Form":
        return <span className="text-white text-xs font-bold">F</span>
      case "Validation":
        return <Check size={14} className="text-white" />
      case "Retry":
        return <span className="text-white text-xs font-bold">R</span>
      default:
        return <span className="text-white text-xs font-bold">B</span>
    }
  }

  // Helper function to create diff summary with updated styling and text
  const createDiffSummary = (blockName: string) => {
    return (
      <div className="text-xs text-[#3F3F3F] p-4">
        {/* Changed header text to "Summary" */}
        <div className="font-semibold text-[#3F3F3F] mb-2" style={{ fontSize: "12px" }}>
          Update summary
        </div>
        <div className="space-y-1">
          {/* Using the same bullet style as in formatBulletPoints but with smaller text */}
          <div className="flex items-start">
            <span
              className="flex-shrink-0"
              style={{
                lineHeight: "1.4",
                marginTop: "0px",
                height: "fit-content",
                color: "#3F3F3F",
                fontSize: "12px",
                marginRight: "10px",
              }}
            >
              •
            </span>
            <div className="flex-1">
              <p className="text-xs text-[#3F3F3F]" style={{ lineHeight: "1.4", fontSize: "12px" }}>
                {/* Removed "with improved clarity" */}
                Enhance task description
              </p>
            </div>
          </div>
          <div className="flex items-start">
            <span
              className="flex-shrink-0"
              style={{
                lineHeight: "1.4",
                marginTop: "0px",
                height: "fit-content",
                color: "#3F3F3F",
                fontSize: "12px",
                marginRight: "10px",
              }}
            >
              •
            </span>
            <div className="flex-1">
              <p className="text-xs text-[#3F3F3F]" style={{ lineHeight: "1.4", fontSize: "12px" }}>
                Add enhanced_features configuration
              </p>
            </div>
          </div>
          {/* Removed one bullet point */}
          <div className="flex items-start">
            <span
              className="flex-shrink-0"
              style={{
                lineHeight: "1.4",
                marginTop: "0px",
                height: "fit-content",
                color: "#3F3F3F",
                fontSize: "12px",
                marginRight: "10px",
              }}
            >
              •
            </span>
            <div className="flex-1">
              <p className="text-xs text-[#3F3F3F]" style={{ lineHeight: "1.4", fontSize: "12px" }}>
                Remove generic task description
              </p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Check if all blocks are completed
  const isCompleted = completedBlocks.length === blocks.length && completedBlocks.length > 0

  return (
    <div className="space-y-3">
      <BlockTable
        blocks={blocks.map((block) => ({
          id: block.id,
          name: block.name,
          status: completedBlocks.includes(block.id) ? "Updated" : block.status, // Use initial status when not completed
        }))}
        variant="submission"
        hideHeader={false}
        onApplyAll={handleApplyAll}
        onStop={handleStop}
        onUndo={handleUndo}
        isProcessing={isProcessing}
        processingBlockId={processingBlockId}
        completedBlocks={completedBlocks}
      />

      {/* Only show "Proposed block updates" header when NOT completed */}
      {!isCompleted && (
        <div>
          <h3 className="text-lg font-semibold text-[#3F3F3F] mb-2">Proposed block updates</h3>
        </div>
      )}

      {/* Show code blocks initially, then replace with summary after completion */}
      {showCodeBlocks && (
        <div className={`transition-opacity duration-300 ${!showCodeBlocks ? "opacity-0" : "opacity-100"}`}>
          {blocks.map((block, index) => (
            <div
              key={block.name}
              className="space-y-1"
              style={{ marginBottom: index < blocks.length - 1 ? "20px" : "0" }}
            >
              <div style={{ display: "flex", alignItems: "flex-start", lineHeight: "1.4" }}>
                <span
                  style={{
                    width: "1.5em",
                    textAlign: "left",
                    color: "#a6a6a6",
                    lineHeight: "1.4",
                    fontSize: "14px",
                    marginLeft: "8px",
                  }}
                >
                  {index + 1}.
                </span>
                <div
                  style={{
                    paddingLeft: "4px",
                    flex: 1,
                    lineHeight: "1.4",
                    fontSize: "14px",
                    color:
                      isProcessing && !completedBlocks.includes(block.id) && processingBlockId !== block.id
                        ? "#a6a6a6"
                        : "#3F3F3F",
                  }}
                >
                  <span
                    className="inline-block text-blue-800 mr-1 py-0 px-1 bg-blue-50 border-0 rounded-md font-normal"
                    style={{
                      backgroundColor: "#dbeafe",
                      color: "#1e40af",
                      fontWeight: "normal",
                      fontSize: "14px",
                    }}
                  >
                    @{block.name}
                  </span>
                  {block.description}
                </div>
              </div>
              <div style={{ marginLeft: "32px", marginBottom: "4px" }}>
                <CodeBlock
                  code={block.code}
                  language="json"
                  truncated={true}
                  customTitle={block.name}
                  showDiffOption={true}
                  removeShadow={true}
                  hideApplyButton={true}
                  blockIcon={
                    <div className={`${block.color} w-5 h-5 rounded flex items-center justify-center`}>
                      {getBlockIcon(block.icon)}
                    </div>
                  }
                  diffSummary={createDiffSummary(block.name)}
                  diffContent={
                    <div className="diff-content">
                      <div className="diff-line diff-removed">
                        - "block_task_description": "Original task description",
                      </div>
                      <div className="diff-line diff-added">
                        + "block_task_description": "{block.description.split(".")[0]}",
                      </div>
                      <div className="diff-line diff-context"> "prev_block_id": null,</div>
                      <div className="diff-line diff-context"> "next_block_id": "next-block-002",</div>
                      <div className="diff-line diff-added">+ "enhanced_features": true,</div>
                      <div className="diff-line diff-added">+ "optimization_level": "high"</div>
                    </div>
                  }
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Summary text that replaces the code blocks after completion */}
      {showSummary && (
        <div className={`transition-opacity duration-300 ${showSummary ? "opacity-100" : "opacity-0"}`}>
          <h3 className="text-lg font-semibold text-[#3F3F3F] mb-2">Update summary</h3>
          <p className="text-sm text-[#3F3F3F] leading-relaxed mb-4">
            Your workflow should now process imaging orders more efficiently with reduced errors, faster patient
            notifications, and improved data accuracy. Patients will receive timely reminders and the system will
            automatically handle edge cases that previously required manual intervention.
          </p>

          {/* Show expandable block boxes with full functionality */}
          <div className="space-y-3">
            {blocks.map((block, index) => (
              <div key={block.name} className="space-y-1">
                <div>
                  <CodeBlock
                    code={block.code}
                    language="json"
                    truncated={true}
                    customTitle={block.name}
                    showDiffOption={true}
                    removeShadow={true}
                    hideApplyButton={true}
                    blockIcon={
                      <div className={`${block.color} w-5 h-5 rounded flex items-center justify-center`}>
                        {getBlockIcon(block.icon)}
                      </div>
                    }
                    diffSummary={createDiffSummary(block.name)}
                    diffContent={
                      <div className="diff-content">
                        <div className="diff-line diff-removed">
                          - "block_task_description": "Original task description",
                        </div>
                        <div className="diff-line diff-added">
                          + "block_task_description": "{block.description.split(".")[0]}",
                        </div>
                        <div className="diff-line diff-context"> "prev_block_id": null,</div>
                        <div className="diff-line diff-context"> "next_block_id": "next-block-002",</div>
                        <div className="diff-line diff-added">+ "enhanced_features": true,</div>
                        <div className="diff-line diff-added">+ "optimization_level": "high"</div>
                      </div>
                    }
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// Function to render text with special formatting for Summary and Steps
const renderSpecialText = (content: string) => {
  // Check if this is a question header (ends with ?)
  if (content.trim().endsWith("?")) {
    return <h4 className="text-base font-semibold text-[#3F3F3F] mb-2 mt-4">{content}</h4>
  }

  // Check if this is a Summary section
  if (content.includes("Summary:")) {
    const parts = content.split("Summary:")
    if (parts.length === 2) {
      return (
        <div>
          <h3 className="text-lg font-semibold text-[#3F3F3F] mb-2">Flow Summary</h3>
          <p className="text-sm whitespace-pre-wrap leading-relaxed text-[#3F3F3F]">{parts[1].trim()}</p>
        </div>
      )
    }
  }

  // Check if this is a Steps section
  if (content.trim() === "Steps:") {
    return <h4 className="text-base font-semibold text-[#3F3F3F] mb-2 mt-4">Steps:</h4>
  }

  // Default text rendering
  return <p className="text-sm whitespace-pre-wrap leading-relaxed text-[#3F3F3F]">{content}</p>
}

// Function to render text with markdown-style bold formatting
const renderTextWithMarkdown = (content: string) => {
  // Split by **bold** patterns
  const parts = content.split(/(\*\*[^*]+\*\*)/)

  return (
    <p className="text-sm whitespace-pre-wrap leading-relaxed text-[#3F3F3F]">
      {parts.map((part, index) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          // Remove the ** and make it bold
          const boldText = part.slice(2, -2)
          return <strong key={index}>{boldText}</strong>
        }
        return <React.Fragment key={index}>{part}</React.Fragment>
      })}
    </p>
  )
}

// Updated function signature without latestUserMessageId
export default function MessageList({ messages, onFeedback, viewportHeight }: MessageListProps) {
  const [feedbackMessages, setFeedbackMessages] = useState<Record<string, boolean>>({})
  const textRef = useRef(null)
  const messageRefs = useRef<Record<string, HTMLDivElement | null>>({})

  const handleFeedback = (messageId: string, feedback: "positive" | "negative") => {
    onFeedback(messageId, feedback)

    // Show feedback message
    setFeedbackMessages((prev) => ({ ...prev, [messageId]: true }))

    // Hide feedback message after 3 seconds
    setTimeout(() => {
      setFeedbackMessages((prev) => ({ ...prev, [messageId]: false }))
    }, 3000)
  }

  // Function to format bullet points with updated styling
  const formatBulletPoints = (content: string) => {
    // Split by bullet points
    const lines = content.split("• ")

    if (lines.length <= 1) return renderTextWithMarkdown(content)

    return (
      <div className="space-y-2" style={{ lineHeight: "1.4", paddingLeft: "4px" }}>
        {lines.map((line, index) => {
          if (index === 0 && !line.trim()) return null

          if (index === 0) {
            return (
              <p key={index} className="text-sm whitespace-pre-wrap text-[#3F3F3F]" style={{ lineHeight: "1.4" }}>
                {line}
              </p>
            )
          }

          // For bullet points, split by newlines to separate content
          const parts = line.split("\n")
          const firstLine = parts[0]
          const restOfContent = parts.slice(1).join("\n")

          return (
            <div key={index} className="flex items-start" style={{ marginBottom: "8px" }}>
              <span
                className="flex-shrink-0"
                style={{
                  lineHeight: "1.4",
                  marginTop: "0px",
                  height: "fit-content",
                  color: "#d9d9d9",
                  fontSize: "13px",
                  marginRight: "10px",
                }}
              >
                •
              </span>
              <div className="flex-1">
                <p
                  className="text-sm text-[#3F3F3F]"
                  style={{ lineHeight: "1.4", marginBottom: "0", fontWeight: "normal" }}
                >
                  {firstLine}
                </p>
                {restOfContent && (
                  <p
                    className="text-sm whitespace-pre-wrap text-[#3F3F3F]"
                    style={{ lineHeight: "1.4", marginTop: "4px" }}
                  >
                    {restOfContent}
                  </p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div className="space-y-4 text-[#3F3F3F] pb-4 font-sans">
      {messages.map((message) => (
        <div
          key={message.id}
          className={`flex ${message.role === "user" ? "justify-end" : "w-full"}`}
          data-role={message.role}
          ref={(el) => {
            messageRefs.current[message.id] = el
          }}
        >
          {message.role === "user" ? (
            <div className="flex flex-row-reverse max-w-[80%]">
              <div className="flex-shrink-0 ml-2">
                <MuiAvatar backgroundColor="bg-[#002766]">{message.user?.initials}</MuiAvatar>
              </div>
              <div className="bg-[#ededed] rounded-tl-lg rounded-bl-lg rounded-br-lg px-[20px] py-4 border border-gray-200">
                {renderMessageWithMentions(message.content || "", message.mentions)}
              </div>
            </div>
          ) : (
            <div className="w-full">
              <div className="bg-white rounded-lg px-[20px] py-4 border border-gray-200">
                {message.structuredResponse ? (
                  renderStructuredResponse(message)
                ) : message.sections ? (
                  <div className="space-y-3">
                    {message.sections.map((section, index) => (
                      <div key={index}>
                        {section.type === "list" ? (
                          <div className="prose prose-sm max-w-none text-[#3F3F3F] list-spacing">
                            <div
                              dangerouslySetInnerHTML={{
                                __html: formatListContent(section.content),
                              }}
                            />
                          </div>
                        ) : section.type === "text" ? (
                          section.content.includes("•") ? (
                            formatBulletPoints(section.content)
                          ) : section.content.includes("Summary:") ||
                            section.content.trim() === "Steps:" ||
                            section.content.trim().endsWith("?") ? (
                            renderSpecialText(section.content)
                          ) : section.content.includes("**") ? (
                            renderTextWithMarkdown(section.content)
                          ) : (
                            <p className="text-sm whitespace-pre-wrap leading-relaxed text-[#3F3F3F]">
                              {section.content}
                            </p>
                          )
                        ) : section.type === "code" ? (
                          <CodeBlock
                            code={section.content}
                            language={section.language || "json"}
                            truncated={true}
                            showDiffOption={false}
                          />
                        ) : null}
                      </div>
                    ))}
                  </div>
                ) : message.codeBlock ? (
                  <CodeBlock code={message.content || ""} truncated={true} />
                ) : message.list ? (
                  <div
                    className="prose prose-sm max-w-none pl-4 text-[#3F3F3F] list-spacing"
                    dangerouslySetInnerHTML={{
                      __html: formatListContent(message.content || ""),
                    }}
                  />
                ) : message.content?.includes("•") ? (
                  formatBulletPoints(message.content)
                ) : message.content?.includes("**") ? (
                  renderTextWithMarkdown(message.content)
                ) : (
                  <p className="text-sm whitespace-pre-wrap leading-relaxed text-[#3F3F3F]">{message.content}</p>
                )}

                {/* Only show feedback buttons if hideActions is not true */}
                {!message.hideActions && (
                  <div className="flex mt-4 space-x-2 justify-start relative">
                    <Button
                      variant="ghost"
                      size="icon"
                      className={`h-6 w-6 rounded-full thumb-button ${
                        message.feedback === "positive"
                          ? "bg-green-100 text-green-600 animate-pulse-once"
                          : "text-gray-400"
                      }`}
                      onClick={() => handleFeedback(message.id, "positive")}
                    >
                      <ThumbsUp size={14} className="thumb-icon" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className={`h-6 w-6 rounded-full thumb-button ${
                        message.feedback === "negative" ? "bg-red-100 text-red-600 animate-pulse-once" : "text-gray-400"
                      }`}
                      onClick={() => handleFeedback(message.id, "negative")}
                    >
                      <ThumbsDown size={14} className="thumb-icon" />
                    </Button>

                    {/* Feedback confirmation message */}
                    {feedbackMessages[message.id] && (
                      <div className="absolute left-16 top-0 bg-gray-800 text-white text-xs py-1 px-2 rounded animate-fade-in-out">
                        Thanks for your feedback!
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
