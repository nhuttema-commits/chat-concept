import type { WorkflowNode } from "@/types/workflow"

export const workflowNodes: WorkflowNode[] = [
  // First row
  {
    id: "start",
    type: "start",
    title: "Start",
    description: "Imaging Order with contrast enhancement. Requires patient preparation and scheduling.",
    position: { x: 0, y: 0 }, // Position handled by flex layout
    outputs: {
      orderId: "string",
      timestamp: "datetime",
      patientId: "string",
    },
  },
  {
    id: "get-patient",
    type: "api",
    title: "Get patient",
    description: "Get Notable patient record with complete medical history and insurance verification details.",
    position: { x: 0, y: 0 }, // Position handled by flex layout
    outputs: {
      patientData: "object",
      patientName: "string",
      patientAge: "number",
      medicalHistory: "array",
    },
  },
  {
    id: "wait",
    type: "wait",
    title: "Wait until ready",
    description:
      "Wait Until Ready for patient arrival. Sends automated reminders and checks for preparation compliance.",
    position: { x: 0, y: 0 }, // Position handled by flex layout
    outputs: {
      status: "string",
      waitTime: "number",
    },
  },
  {
    id: "fhir-appointments",
    type: "fhir",
    title: "Get insurance",
    description:
      "Get Insurance details from FHIR server. Validates coverage for procedure and estimates patient responsibility.",
    position: { x: 0, y: 0 }, // Position handled by flex layout
    outputs: {
      appointments: "array",
      appointmentCount: "number",
      nextAvailable: "datetime",
    },
  },
  {
    id: "has-contrast",
    type: "conditional",
    title: "Has contrast",
    description:
      "Conditionally determine next step based on contrast requirements and patient allergies or contraindications.",
    position: { x: 0, y: 0 }, // Position handled by flex layout
    outputs: {
      true: "boolean",
      false: "boolean",
    },
  },

  // Second row
  {
    id: "notify-patient",
    type: "api",
    title: "Notify patient",
    description:
      "Send automated notification to patient with preparation instructions and appointment details via SMS and email.",
    position: { x: 0, y: 0 },
    outputs: {
      notificationId: "string",
      deliveryStatus: "string",
    },
  },
  {
    id: "schedule-tech",
    type: "fhir",
    title: "Schedule tech",
    description:
      "Assign appropriate technician based on procedure type, availability, and specialization requirements.",
    position: { x: 0, y: 0 },
    outputs: {
      techId: "string",
      scheduledTime: "datetime",
    },
  },
  {
    id: "prep-room",
    type: "wait",
    title: "Prepare room",
    description:
      "Ensure imaging room is prepared with necessary equipment and supplies for the specific procedure type.",
    position: { x: 0, y: 0 },
    outputs: {
      roomId: "string",
      readyStatus: "boolean",
    },
  },
  {
    id: "check-in",
    type: "api",
    title: "Check in",
    description: "Process patient arrival, verify identity, and collect any outstanding information or consent forms.",
    position: { x: 0, y: 0 },
    outputs: {
      checkInTime: "datetime",
      formStatus: "string",
    },
  },
  {
    id: "perform-scan",
    type: "conditional",
    title: "Perform scan",
    description:
      "Execute imaging procedure following protocol guidelines and capture required sequences based on order.",
    position: { x: 0, y: 0 },
    outputs: {
      scanId: "string",
      completionStatus: "string",
    },
  },

  // Third row
  {
    id: "review-images",
    type: "api",
    title: "Review images",
    description:
      "Radiologist reviews captured images for quality and diagnostic value. Ensures all required sequences are complete.",
    position: { x: 0, y: 0 },
    outputs: {
      reviewStatus: "string",
      qualityScore: "number",
    },
  },
  {
    id: "generate-report",
    type: "fhir",
    title: "Generate report",
    description:
      "Create comprehensive diagnostic report with findings, recommendations, and follow-up instructions for referring physician.",
    position: { x: 0, y: 0 },
    outputs: {
      reportId: "string",
      findings: "array",
    },
  },
  {
    id: "send-results",
    type: "api",
    title: "Export data",
    description:
      "Deliver final report and images to referring physician and patient portal with appropriate security measures.",
    position: { x: 0, y: 0 },
    outputs: {
      deliveryConfirmation: "string",
      accessLink: "string",
    },
  },
]
