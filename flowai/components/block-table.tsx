"use client"

import { Button } from "@/components/ui/button"
import { CheckCircle, User } from "lucide-react"

interface BlockItem {
  name: string
  status: string
  id: string // Add unique identifier
}

interface BlockTableProps {
  blocks: BlockItem[]
  variant: "submission" | "history"
  hideHeader?: boolean
  customTitle?: string
  onApplyAll?: () => void
  onStop?: () => void
  onUndo?: () => void
  isProcessing?: boolean
  processingBlockId?: string
  completedBlocks?: string[]
}

const V0Loader = ({ size = 16, className = "" }: { size?: number; className?: string }) => (
  <div className="flex items-center justify-center" style={{ width: size, height: size }}>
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
  </div>
)

const SolidCircleIcon = ({ className }: { className?: string }) => (
  <div className="flex items-center justify-center" style={{ width: 16, height: 16 }}>
    <svg width="16" height="16" viewBox="0 0 16 16" className={className}>
      <circle cx="8" cy="8" r="8" fill="#ededed" />
    </svg>
  </div>
)

const CheckCircleIcon = ({ className }: { className?: string }) => (
  <div className="flex items-center justify-center" style={{ width: 16, height: 16 }}>
    <CheckCircle size={16} className={className} />
  </div>
)

const getBlockIcon = (
  block: BlockItem,
  completedBlocks: string[],
  processingBlockId: string | undefined,
  isProcessing: boolean,
) => {
  if (completedBlocks.includes(block.id)) {
    return <CheckCircleIcon className="text-green-600" />
  }

  if (processingBlockId === block.id) {
    return <V0Loader size={16} className="text-gray-600" />
  }

  // Use colored icons, but gray them out if processing and not current block
  const shouldGrayOut = isProcessing && !completedBlocks.includes(block.id) && processingBlockId !== block.id
  return getColoredBlockIcon(block.name, shouldGrayOut)
}

const getColoredBlockIcon = (blockName: string, shouldGrayOut = false) => {
  const grayStyle = shouldGrayOut ? { filter: "grayscale(100%) brightness(1.5)" } : {}

  switch (blockName) {
    case "GetMedications":
      return (
        <div className="bg-purple-500 w-4 h-4 rounded flex items-center justify-center" style={grayStyle}>
          <User size={10} className="text-white" />
        </div>
      )
    case "GetLabs":
      return (
        <div className="bg-blue-500 w-4 h-4 rounded flex items-center justify-center" style={grayStyle}>
          <span className="text-white text-[8px] font-bold">F</span>
        </div>
      )
    case "PatientValidation":
      return (
        <div className="bg-green-500 w-4 h-4 rounded flex items-center justify-center" style={grayStyle}>
          <CheckCircle size={10} className="text-white" />
        </div>
      )
    default:
      return <SolidCircleIcon />
  }
}

export function BlockTable({
  blocks,
  variant,
  hideHeader = false,
  customTitle,
  onApplyAll,
  onStop,
  onUndo,
  isProcessing = false,
  processingBlockId,
  completedBlocks = [],
}: BlockTableProps) {
  const isSubmission = variant === "submission"
  const isCompleted = completedBlocks.length === blocks.length && completedBlocks.length > 0

  const getBlockStatus = (block: BlockItem) => {
    if (completedBlocks.includes(block.id)) {
      // Special case for GetMedications - show "Added" instead of "Updated"
      if (block.name === "GetMedications") {
        return "Added"
      }
      return "Updated"
    }

    if (processingBlockId === block.id) {
      return "Updating..."
    }

    if (isSubmission && isProcessing && !completedBlocks.includes(block.id) && processingBlockId !== block.id) {
      return "Queued"
    }

    // Show initial status (Add/Update) when not processing
    if (isSubmission && !isProcessing && block.status) {
      return block.status
    }

    return block.status
  }

  const getHeaderTitle = () => {
    if (isCompleted) {
      return "Updated blocks"
    }
    return customTitle || (isSubmission ? "Blocks pending update" : "Updated blocks")
  }

  const getHeaderButton = () => {
    if (isCompleted) {
      return (
        <Button
          variant="outline"
          size="sm"
          className="h-6 text-xs text-gray-500 hover:text-gray-700 hover:bg-gray-100 px-2 py-0 bg-white border border-gray-300 ml-1"
          onClick={onUndo}
        >
          Undo
        </Button>
      )
    }

    if (isProcessing) {
      return (
        <Button
          variant="outline"
          size="sm"
          className="h-6 text-xs text-gray-500 hover:text-gray-700 hover:bg-gray-100 px-2 py-0 bg-white border border-gray-300 ml-1"
          onClick={onStop}
        >
          Stop
        </Button>
      )
    }

    if (isSubmission) {
      return (
        <Button
          variant="default"
          size="sm"
          className="h-6 text-xs text-white hover:text-white hover:bg-blue-700 px-2 py-0 bg-blue-600 border border-blue-600 ml-1"
          onClick={onApplyAll}
        >
          Apply all
        </Button>
      )
    }

    return (
      <Button
        variant="outline"
        size="sm"
        className="h-6 text-xs text-gray-500 hover:text-gray-700 hover:bg-gray-100 px-2 py-0 bg-white border border-gray-300 ml-1"
      >
        Restore version
      </Button>
    )
  }

  return (
    <>
      <div className="border border-[#e0e0e0] rounded-md overflow-hidden mb-4">
        {!hideHeader && (
          <div className="flex justify-between items-center px-3 py-3 bg-[#FAFAFA] text-xs text-[#3F3F3F] border-b border-[#e0e0e0]">
            <span className="font-medium text-[#3F3F3F]" style={{ fontSize: "calc(0.75rem + 2px)" }}>
              {getHeaderTitle()}
            </span>
            {getHeaderButton()}
          </div>
        )}
        <div className="p-3">
          {blocks.map((block, index) => (
            <div
              key={block.id}
              className="flex items-center mb-2 last:mb-0"
              style={{ minHeight: "24px", height: "24px" }}
            >
              <div className="flex-shrink-0 w-4 h-4 rounded-full flex items-center justify-center">
                {getBlockIcon(block, completedBlocks, processingBlockId, isProcessing)}
              </div>
              <span
                className={`text-[14px] font-normal font-sans hover:underline cursor-pointer ml-2 ${
                  processingBlockId === block.id ? "shimmer-text" : ""
                } ${
                  // Keep block name #3f3f3f when completed, only gray out during processing if not current
                  processingBlockId === block.id
                    ? "text-[#3f3f3f]"
                    : isProcessing && !completedBlocks.includes(block.id)
                      ? "text-[#a6a6a6]"
                      : "text-[#3f3f3f]"
                }`}
              >
                {block.name}
              </span>
              <div className="ml-auto" style={{ minHeight: "20px", display: "flex", alignItems: "center" }}>
                {getBlockStatus(block) && (
                  <span
                    className={`text-[14px] ${
                      // Always use #a6a6a6 for Add/Update status, and for processing/completed states
                      (block.status === "Add" || block.status === "Update") && !isProcessing && !isCompleted
                        ? "text-[#a6a6a6]"
                        : isProcessing || isCompleted
                          ? "text-[#a6a6a6]"
                          : "text-[#3f3f3f]"
                    }`}
                    style={{ lineHeight: "20px", height: "20px", display: "flex", alignItems: "center" }}
                  >
                    {getBlockStatus(block)}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <style jsx>{`
        @keyframes shimmer-text {
          0% {
            background-position: -200px 0;
          }
          100% {
            background-position: calc(200px + 100%) 0;
          }
        }
        
        .shimmer-text {
          background: linear-gradient(
            90deg,
            #ffffff 0%,
            #0061FF 50%,
            #ffffff 100%
          );
          background-size: 200px 100%;
          background-clip: text;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: shimmer-text 1.5s infinite;
        }
      `}</style>
    </>
  )
}
