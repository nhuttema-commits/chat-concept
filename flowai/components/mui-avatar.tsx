import type React from "react"
interface MuiAvatarProps {
  children: React.ReactNode
  className?: string
  backgroundColor?: string
}

export function MuiAvatar({ children, className = "", backgroundColor = "bg-[#002766]" }: MuiAvatarProps) {
  return (
    <div
      className={`h-8 w-8 rounded-full ${backgroundColor} flex items-center justify-center text-white font-medium text-sm shadow-[0px_2px_1px_-1px_rgba(0,0,0,0.098),0px_1px_1px_0px_rgba(0,0,0,0.069),0px_1px_3px_0px_rgba(0,0,0,0.059)] ${className}`}
    >
      {children}
    </div>
  )
}
