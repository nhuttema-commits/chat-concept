"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { ChevronDown } from "lucide-react"

interface ScrollToBottomProps {
  containerRef: React.RefObject<HTMLDivElement>
  threshold?: number
}

export function ScrollToBottom({ containerRef, threshold = 100 }: ScrollToBottomProps) {
  const [isVisible, setIsVisible] = useState(false)
  const [isFading, setIsFading] = useState(false)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container
      const distanceFromBottom = scrollHeight - scrollTop - clientHeight

      // If we're at the bottom and the button is visible, start fade out
      if (distanceFromBottom <= threshold && isVisible) {
        setIsFading(true)
        // Hide button after animation completes
        setTimeout(() => {
          setIsVisible(false)
          setIsFading(false)
        }, 300) // Match this with the CSS animation duration
      } else {
        // Show button when user has scrolled up more than the threshold
        setIsVisible(distanceFromBottom > threshold)
      }
    }

    // Initial check
    handleScroll()

    container.addEventListener("scroll", handleScroll)

    // Also check when window resizes or content changes
    const resizeObserver = new ResizeObserver(() => {
      handleScroll()
    })

    resizeObserver.observe(container)

    return () => {
      container.removeEventListener("scroll", handleScroll)
      resizeObserver.disconnect()
    }
  }, [containerRef, threshold, isVisible])

  const scrollToBottom = () => {
    if (containerRef.current) {
      containerRef.current.scrollTo({
        top: containerRef.current.scrollHeight,
        behavior: "smooth",
      })
    }
  }

  if (!isVisible) return null

  return (
    <Button
      onClick={scrollToBottom}
      className={`flex items-center gap-2 bg-white border shadow-md hover:bg-gray-50 text-gray-700 px-3 rounded-full ${
        isFading ? "animate-fade-out" : "animate-fade-in"
      }`}
      style={{
        paddingTop: "4px",
        paddingBottom: "4px",
        position: "relative",
        zIndex: 50,
      }}
    >
      <span className="text-sm">Scroll to latest</span>
      <ChevronDown size={16} />
    </Button>
  )
}
