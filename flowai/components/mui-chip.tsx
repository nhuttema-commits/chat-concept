"use client"

interface MuiChipProps {
  label: string
  variant?: "filled" | "outlined"
  color?: "primary" | "secondary" | "default"
  size?: "small" | "medium"
  className?: string
  onClick?: () => void
  canvas?: boolean // New prop for canvas-specific styling
}

export function MuiChip({
  label,
  variant = "outlined",
  color = "primary",
  size = "small",
  className = "",
  onClick,
  canvas = false,
}: MuiChipProps) {
  const baseClasses = "inline-flex items-center justify-center font-medium transition-colors cursor-pointer"

  // All chips now use the same styling as canvas chips
  const sizeClasses = {
    small: "px-1 py-1 text-[11px] h-[21px]", // Same as canvas chips
    medium: "px-2 py-1.5 text-sm h-8",
  }

  // Updated border radius to 6px and border color to #99C0FF
  const colorClasses = {
    primary: {
      filled: "bg-blue-600 text-white hover:bg-blue-700 rounded-md",
      outlined: "border border-[#99C0FF] text-blue-600 hover:bg-blue-50 bg-white rounded-md",
    },
    secondary: {
      filled: "bg-gray-600 text-white hover:bg-gray-700 rounded-md",
      outlined: "border border-gray-600 text-gray-600 hover:bg-gray-50 bg-white rounded-md",
    },
    default: {
      filled: "bg-gray-200 text-gray-800 hover:bg-gray-300 rounded-md",
      outlined: "border border-gray-300 text-gray-700 hover:bg-gray-50 bg-white rounded-md",
    },
  }

  const classes = `${baseClasses} ${sizeClasses[size]} ${colorClasses[color][variant]} ${className}`

  return (
    <span className={classes} onClick={onClick}>
      {label}
    </span>
  )
}
