"use client"

import { useState } from "react"
import { Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"

interface AddEventModalProps {
  isOpen: boolean
  onClose: () => void
  onAddEvent: (eventName: string, eventType: string) => void
}

const predefinedEvents = [
  {
    id: "ingested",
    name: "Ingested",
    description: "Track when a referral is first received and enters your system for processing.",
  },
  {
    id: "in-scope",
    name: "In Scope",
    description: "Track when a referral meets the criteria to be worked within your configured flow.",
  },
  {
    id: "patient-matched",
    name: "Patient Matched",
    description: "Track when a referral meets the criteria to be worked within your configured flow.",
  },
]

export default function AddEventModal({ isOpen, onClose, onAddEvent }: AddEventModalProps) {
  const [activeTab, setActiveTab] = useState<"predefined" | "custom">("predefined")
  const [selectedEvent, setSelectedEvent] = useState<string>("")
  const [searchQuery, setSearchQuery] = useState("")

  const handleAddEvent = () => {
    if (selectedEvent) {
      const event = predefinedEvents.find((e) => e.id === selectedEvent)
      if (event) {
        onAddEvent(event.name, event.id)
        onClose()
        setSelectedEvent("")
        setSearchQuery("")
      }
    }
  }

  const filteredEvents = predefinedEvents.filter(
    (event) =>
      event.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.description.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Add event</DialogTitle>
          <p className="text-sm text-gray-600 mt-2">
            Select from predefined events or create your own custom event to track important steps in your workflow.
          </p>
        </DialogHeader>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 mt-4">
          <button
            onClick={() => setActiveTab("predefined")}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === "predefined"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            Predefined events
          </button>
          <button
            onClick={() => setActiveTab("custom")}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === "custom"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            Create custom event
          </button>
        </div>

        {/* Content */}
        <div className="mt-6">
          {activeTab === "predefined" ? (
            <div className="space-y-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                <Input
                  placeholder="Search events..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Event options */}
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {filteredEvents.map((event) => (
                  <label
                    key={event.id}
                    className="flex items-start space-x-3 p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50"
                  >
                    <input
                      type="radio"
                      name="event"
                      value={event.id}
                      checked={selectedEvent === event.id}
                      onChange={(e) => setSelectedEvent(e.target.value)}
                      className="mt-1 text-blue-600"
                    />
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{event.name}</h4>
                      <p className="text-sm text-gray-600 mt-1">{event.description}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">Custom event creation coming soon...</div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end space-x-3 mt-6 pt-4 border-t border-gray-200">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleAddEvent} disabled={!selectedEvent} className="bg-blue-600 hover:bg-blue-700">
            Add event
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
