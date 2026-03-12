"use client"

import type { WorkflowNode } from "@/types/workflow"
import { NodeComponent } from "./node-component"
import { useRef } from "react"

interface WorkflowCanvasProps {
  nodes: WorkflowNode[]
  onNodeClick: (node: WorkflowNode) => void
  selectedNodeId?: string
  isProcessing?: boolean
  nodeEvents?: Record<string, string>
}

export function WorkflowCanvas({
  nodes,
  onNodeClick,
  selectedNodeId,
  isProcessing = false,
  nodeEvents = {},
}: WorkflowCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  // Split nodes into three rows
  const firstRowNodes = nodes.slice(0, 5)
  const secondRowNodes = nodes.slice(5, 10)
  const thirdRowNodes = nodes.slice(10, 13)

  return (
    <div className="w-full h-full relative bg-gray-50 overflow-auto">
      {/* Dotted Grid Background */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `radial-gradient(circle, #d1d5db 1px, transparent 1px)`,
          backgroundSize: "20px 20px",
          opacity: 0.4,
        }}
      />

      {/* Gray overlay during processing */}
      {isProcessing && (
        <div className="absolute inset-0 bg-gray-500 bg-opacity-30 z-10" style={{ pointerEvents: "none" }} />
      )}

      {/* PERFECTLY CENTERED CONTAINER */}
      <div className="absolute inset-0 flex items-center justify-center p-8">
        <div className="flex flex-col items-start space-y-10" style={{ minWidth: "1200px" }}>
          {/* First row */}
          <div className="flex items-center space-x-4">
            {/* First node */}
            <div className="relative">
              <NodeComponent
                node={firstRowNodes[0]}
                onClick={() => onNodeClick(firstRowNodes[0])}
                isSelected={selectedNodeId === firstRowNodes[0].id}
                eventName={nodeEvents[firstRowNodes[0].id]}
              />
            </div>

            {/* Arrow 1 */}
            <div className="flex-shrink-0 w-8 h-0.5 bg-gray-400 relative">
              <div
                className="absolute"
                style={{
                  right: "-4px",
                  top: "-3px",
                  width: 0,
                  height: 0,
                  borderLeft: "8px solid #9CA3AF",
                  borderTop: "4px solid transparent",
                  borderBottom: "4px solid transparent",
                }}
              />
            </div>

            {/* Second node */}
            <div className="relative">
              <NodeComponent
                node={firstRowNodes[1]}
                onClick={() => onNodeClick(firstRowNodes[1])}
                isSelected={selectedNodeId === firstRowNodes[1].id}
                eventName={nodeEvents[firstRowNodes[1].id]}
              />
            </div>

            {/* Arrow 2 */}
            <div className="flex-shrink-0 w-8 h-0.5 bg-gray-400 relative">
              <div
                className="absolute"
                style={{
                  right: "-4px",
                  top: "-3px",
                  width: 0,
                  height: 0,
                  borderLeft: "8px solid #9CA3AF",
                  borderTop: "4px solid transparent",
                  borderBottom: "4px solid transparent",
                }}
              />
            </div>

            {/* Third node */}
            <div className="relative">
              <NodeComponent
                node={firstRowNodes[2]}
                onClick={() => onNodeClick(firstRowNodes[2])}
                isSelected={selectedNodeId === firstRowNodes[2].id}
                eventName={nodeEvents[firstRowNodes[2].id]}
              />
            </div>

            {/* Arrow 3 */}
            <div className="flex-shrink-0 w-8 h-0.5 bg-gray-400 relative">
              <div
                className="absolute"
                style={{
                  right: "-4px",
                  top: "-3px",
                  width: 0,
                  height: 0,
                  borderLeft: "8px solid #9CA3AF",
                  borderTop: "4px solid transparent",
                  borderBottom: "4px solid transparent",
                }}
              />
            </div>

            {/* Fourth node */}
            <div className="relative">
              <NodeComponent
                node={firstRowNodes[3]}
                onClick={() => onNodeClick(firstRowNodes[3])}
                isSelected={selectedNodeId === firstRowNodes[3].id}
                eventName={nodeEvents[firstRowNodes[3].id]}
              />
            </div>

            {/* Arrow 4 */}
            <div className="flex-shrink-0 w-8 h-0.5 bg-gray-400 relative">
              <div
                className="absolute"
                style={{
                  right: "-4px",
                  top: "-3px",
                  width: 0,
                  height: 0,
                  borderLeft: "8px solid #9CA3AF",
                  borderTop: "4px solid transparent",
                  borderBottom: "4px solid transparent",
                }}
              />
            </div>

            {/* Fifth node */}
            <div className="relative">
              <NodeComponent
                node={firstRowNodes[4]}
                onClick={() => onNodeClick(firstRowNodes[4])}
                isSelected={selectedNodeId === firstRowNodes[4].id}
                eventName={nodeEvents[firstRowNodes[4].id]}
              />
            </div>
          </div>

          {/* Second row */}
          <div className="flex items-center space-x-4">
            {/* Sixth node */}
            <div className="relative">
              <NodeComponent
                node={secondRowNodes[0]}
                onClick={() => onNodeClick(secondRowNodes[0])}
                isSelected={selectedNodeId === secondRowNodes[0].id}
                eventName={nodeEvents[secondRowNodes[0].id]}
              />
            </div>

            {/* Arrow 6 */}
            <div className="flex-shrink-0 w-8 h-0.5 bg-gray-400 relative">
              <div
                className="absolute"
                style={{
                  right: "-4px",
                  top: "-3px",
                  width: 0,
                  height: 0,
                  borderLeft: "8px solid #9CA3AF",
                  borderTop: "4px solid transparent",
                  borderBottom: "4px solid transparent",
                }}
              />
            </div>

            {/* Seventh node */}
            <div className="relative">
              <NodeComponent
                node={secondRowNodes[1]}
                onClick={() => onNodeClick(secondRowNodes[1])}
                isSelected={selectedNodeId === secondRowNodes[1].id}
                eventName={nodeEvents[secondRowNodes[1].id]}
              />
            </div>

            {/* Arrow 7 */}
            <div className="flex-shrink-0 w-8 h-0.5 bg-gray-400 relative">
              <div
                className="absolute"
                style={{
                  right: "-4px",
                  top: "-3px",
                  width: 0,
                  height: 0,
                  borderLeft: "8px solid #9CA3AF",
                  borderTop: "4px solid transparent",
                  borderBottom: "4px solid transparent",
                }}
              />
            </div>

            {/* Eighth node */}
            <div className="relative">
              <NodeComponent
                node={secondRowNodes[2]}
                onClick={() => onNodeClick(secondRowNodes[2])}
                isSelected={selectedNodeId === secondRowNodes[2].id}
                eventName={nodeEvents[secondRowNodes[2].id]}
              />
            </div>

            {/* Arrow 8 */}
            <div className="flex-shrink-0 w-8 h-0.5 bg-gray-400 relative">
              <div
                className="absolute"
                style={{
                  right: "-4px",
                  top: "-3px",
                  width: 0,
                  height: 0,
                  borderLeft: "8px solid #9CA3AF",
                  borderTop: "4px solid transparent",
                  borderBottom: "4px solid transparent",
                }}
              />
            </div>

            {/* Ninth node */}
            <div className="relative">
              <NodeComponent
                node={secondRowNodes[3]}
                onClick={() => onNodeClick(secondRowNodes[3])}
                isSelected={selectedNodeId === secondRowNodes[3].id}
                eventName={nodeEvents[secondRowNodes[3].id]}
              />
            </div>

            {/* Arrow 9 */}
            <div className="flex-shrink-0 w-8 h-0.5 bg-gray-400 relative">
              <div
                className="absolute"
                style={{
                  right: "-4px",
                  top: "-3px",
                  width: 0,
                  height: 0,
                  borderLeft: "8px solid #9CA3AF",
                  borderTop: "4px solid transparent",
                  borderBottom: "4px solid transparent",
                }}
              />
            </div>

            {/* Tenth node */}
            <div className="relative">
              <NodeComponent
                node={secondRowNodes[4]}
                onClick={() => onNodeClick(secondRowNodes[4])}
                isSelected={selectedNodeId === secondRowNodes[4].id}
                eventName={nodeEvents[secondRowNodes[4].id]}
              />
            </div>
          </div>

          {/* Third row - LEFT ALIGNED with other rows */}
          <div className="flex items-center space-x-4">
            {/* Eleventh node */}
            <div className="relative">
              <NodeComponent
                node={thirdRowNodes[0]}
                onClick={() => onNodeClick(thirdRowNodes[0])}
                isSelected={selectedNodeId === thirdRowNodes[0].id}
                eventName={nodeEvents[thirdRowNodes[0].id]}
              />
            </div>

            {/* Arrow 11 */}
            <div className="flex-shrink-0 w-8 h-0.5 bg-gray-400 relative">
              <div
                className="absolute"
                style={{
                  right: "-4px",
                  top: "-3px",
                  width: 0,
                  height: 0,
                  borderLeft: "8px solid #9CA3AF",
                  borderTop: "4px solid transparent",
                  borderBottom: "4px solid transparent",
                }}
              />
            </div>

            {/* Twelfth node */}
            <div className="relative">
              <NodeComponent
                node={thirdRowNodes[1]}
                onClick={() => onNodeClick(thirdRowNodes[1])}
                isSelected={selectedNodeId === thirdRowNodes[1].id}
                eventName={nodeEvents[thirdRowNodes[1].id]}
              />
            </div>

            {/* Arrow 12 */}
            <div className="flex-shrink-0 w-8 h-0.5 bg-gray-400 relative">
              <div
                className="absolute"
                style={{
                  right: "-4px",
                  top: "-3px",
                  width: 0,
                  height: 0,
                  borderLeft: "8px solid #9CA3AF",
                  borderTop: "4px solid transparent",
                  borderBottom: "4px solid transparent",
                }}
              />
            </div>

            {/* Thirteenth node */}
            <div className="relative">
              <NodeComponent
                node={thirdRowNodes[2]}
                onClick={() => onNodeClick(thirdRowNodes[2])}
                isSelected={selectedNodeId === thirdRowNodes[2].id}
                eventName={nodeEvents[thirdRowNodes[2].id]}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
