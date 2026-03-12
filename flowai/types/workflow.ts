export interface WorkflowNode {
  id: string
  type: string
  title: string
  description: string
  position: { x: number; y: number }
  outputs: Record<string, string>
  config?: Record<string, any>
}
