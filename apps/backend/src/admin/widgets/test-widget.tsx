import { defineWidgetConfig } from "@medusajs/admin-sdk"
import { Container, Heading } from "@medusajs/ui"

const TestWidget = () => {
  return (
    <Container className="p-4">
      <Heading level="h2">Mon bloc personnalisé</Heading>
    </Container>
  )
}

export const config = defineWidgetConfig({
  zone: "order.list",
})

export default TestWidget