interface MentionPillProps {
  text: string
  className?: string
  isInput?: boolean
}

export default function MentionPill({ text, className = "", isInput = false }: MentionPillProps) {
  // Use even less padding for input mentions
  const paddingClasses = isInput ? "px-0.5 py-0.5" : "px-1 py-0.5"

  return (
    <span
      className={`inline-flex items-center rounded-md bg-white ${paddingClasses} text-sm font-medium text-[#3F3F3F] border border-[#e0e0e0] ${className}`}
      style={{
        display: "inline-block",
        verticalAlign: "baseline",
        marginRight: isInput ? "2px" : "0",
        lineHeight: "1",
        position: "relative",
        top: "0px",
      }}
    >
      {text}
    </span>
  )
}
