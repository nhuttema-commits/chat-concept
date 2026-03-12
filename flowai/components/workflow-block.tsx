"use client"

interface WorkflowBlockProps {
  id: string
  type: string
  title: string
  subtitle: string
  description: string
  position: { x: number; y: number }
  color: string
  isSelected: boolean
  onClick: () => void
}

export default function WorkflowBlock({
  id,
  type,
  title,
  subtitle,
  description,
  position,
  color,
  isSelected,
  onClick,
}: WorkflowBlockProps) {
  const getIcon = () => {
    switch (type) {
      case "START":
        return "▶"
      case "API":
        return "👤"
      case "WAIT":
        return "⏰"
      case "FHIR":
        return "📄"
      case "CONDITIONAL":
        return "◆"
      default:
        return "⚙"
    }
  }

  return (
    <div
      className={`absolute bg-white rounded-lg shadow-sm border cursor-pointer transition-all duration-200 hover:shadow-md ${
        isSelected ? "border-blue-500 border-2" : "border-gray-200"
      }`}
      style={{
        left: position.x,
        top: position.y,
        width: "220px",
        minHeight: "100px",
      }}
      onClick={onClick}
    >
      {/* Content */}
      <div className="p-4">
        {/* Header with icon and type */}
        <div className="flex items-center space-x-3 mb-2">
          <div className={`${color} w-8 h-8 rounded flex items-center justify-center text-white text-sm`}>
            {getIcon()}
          </div>
          <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">{type}</span>
        </div>

        {/* Title */}
        <h3 className="font-semibold text-base text-gray-900 mb-1">{subtitle}</h3>

        {/* Description */}
        <p className="text-sm text-gray-600">{description}</p>
      </div>
    </div>
  )
}
