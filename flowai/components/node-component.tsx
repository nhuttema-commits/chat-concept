"use client"

import type { WorkflowNode } from "@/types/workflow"
import { Play, User, Clock, Database, GitBranch, BarChart3 } from "lucide-react"
import { forwardRef } from "react"

interface NodeComponentProps {
  node: WorkflowNode
  onClick: () => void
  isSelected: boolean
  eventName?: string
}

const getNodeIcon = (type: string) => {
  switch (type) {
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

const getNodeColor = (type: string) => {
  switch (type) {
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

export const NodeComponent = forwardRef<HTMLDivElement, NodeComponentProps>(
  ({ node, onClick, isSelected, eventName }, ref) => {
    return (
      <div
        ref={ref}
        className={`cursor-pointer transition-all duration-200 ${isSelected ? "ring-2 ring-blue-400 ring-offset-2" : ""}`}
        onClick={onClick}
        data-node-id={node.id}
      >
        <div
          className="p-4 rounded-xl border border-gray-200 bg-white shadow-sm hover:shadow-md transition-all duration-200 relative"
          style={{ width: "260px" }}
        >
          {/* Event tag - positioned in upper right with hover animation only on the tag */}
          {eventName && (
            <div className="absolute top-3 right-3 overflow-hidden group">
              <div className="border rounded flex items-center border-slate-200 bg-blue-50 py-0.5 transition-all duration-300 ease-in-out group-hover:px-1.5 px-1 cursor-pointer">
                <BarChart3 className="w-3 h-3 flex-shrink-0 text-gray-700" />
                <span className="text-xs font-medium text-gray-700 whitespace-nowrap transition-all duration-300 ease-in-out overflow-hidden group-hover:opacity-100 group-hover:max-w-[100px] group-hover:ml-1 opacity-0 max-w-0 ml-0">
                  {eventName}
                </span>
              </div>
            </div>
          )}

          <div className="flex items-center space-x-3 mb-1">
            <div className={`p-1.5 rounded-lg ${getNodeColor(node.type)}`}>{getNodeIcon(node.type)}</div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-medium uppercase tracking-wide mb-0 text-[rgba(115,115,115,1)]">
                {node.type.toUpperCase()}
              </div>
              <h3 className="font-semibold text-sm truncate text-[rgba(63,63,63,1)]">{node.title}</h3>
            </div>
          </div>

          {/* Description - always show 2 lines */}
          <p className="text-xs leading-relaxed line-clamp-2" style={{ color: "#737373" }}>
            {node.description}
          </p>
        </div>
      </div>
    )
  },
)

NodeComponent.displayName = "NodeComponent"
