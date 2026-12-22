# 📧 Exemples d'utilisation de Resend avec Medusa

## 🎯 Configuration actuelle

Votre service Resend est configuré et prêt à l'emploi !

---

## 1️⃣ Utiliser le service directement (Dans un workflow)

### Étape 1 : Créer un workflow

```typescript
// src/workflows/send-order-confirmation.ts
import { createWorkflow, when } from "@medusajs/framework/workflows-sdk"
import { useQueryGraphStep } from "@modulith-system/core-flows"
import { Modules } from "@medusajs/framework/utils"

export const sendOrderConfirmationWorkflow = createWorkflow(
  "send-order-confirmation",
  ({ orderId }: { orderId: string }) => {
    const orderData = useQueryGraphStep({
      entity: "order",
      fields: ["id", "display_id", "email", "total", "items.*"],
      filters: { id: orderId },
    })

    const notification = when({ orderData }, (data) => !!data.orderData[0].email)
      .then(() => {
        return Modules.NOTIFICATION.createNotifications([{
          to: orderData[0].email!,
          channel: "email",
          template: "order-placed",
          data: { order: orderData[0] },
        }])
      })

    return new WorkflowResponse({ notification })
  }
)
```

### Étape 2 : Créer un subscriber

```typescript
// src/subscribers/order-placed.ts
import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { sendOrderConfirmationWorkflow } from "../workflows/send-order-confirmation"

export default async function orderPlacedHandler({
  event: { data },
  container,
}: SubscriberArgs<{ id: string }>) {
  await sendOrderConfirmationWorkflow(container).run({
    input: { id: data.id },
  })
}

export const config: SubscriberConfig = {
  event: "order.placed",
}
```

---

## 2️⃣ Utiliser le service dans un handler personnalisé

```typescript
// src/handlers/send-custom-email.ts
import { Resend } from "resend"
import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

export async function sendCustomEmail(req: MedusaRequest): Promise<MedusaResponse> {
  const resend = new Resend({ apiKey: process.env.RESEND_API_KEY! })

  await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL || "noreply@votre-domaine.com",
    to: req.body.recipient,
    subject: req.body.subject,
    html: req.body.htmlContent,
  })

  return res.json({ success: true })
}
```

---

## 3️⃣ Envoyer un email via le container Medusa

```typescript
// src/services/notification.service.ts
import { Modules } from "@medusajs/framework/utils"

export class NotificationService {
  async sendEmail(emailData: {
    to: string[]
    channel: string
    template: string
    data: any
  }) {
    const notificationModule = await container.resolve(Modules.NOTIFICATION)
    return await notificationModule.createNotifications([emailData])
  }
}
```

---

## 4️⃣ Créer un template HTML personnalisé

### Dans `.env` :

```bash
# Template pour confirmation de commande
ORDER_CONFIRMATION_TEMPLATE='''
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <div style="background-color: #f8f9fa; padding: 20px; text-align: center;">
    <h1>🎉 Merci pour votre commande !</h1>
  </div>
  
  <div style="padding: 30px;">
    <p>Merci {{customerName}}</p>
    <p>Nos équipes vont traiter votre commande #{{orderId}}.</p>
    
    <div style="margin: 20px 0; padding: 15px; background-color: #e9f5db; border-radius: 8px;">
      <strong>Total : {{order.total}}</strong>
    </div>
    
    <p>Vous recevrez un email de suivi une fois que votre commande sera expédiée.</p>
    
    <a href="{{orderTrackingUrl}}" style="display: inline-block; 
       background-color: #007bff; color: white; padding: 12px 24px; 
       text-decoration: none; border-radius: 6px;">
      Suivre ma commande
    </a>
  </div>
  
  <div style="text-align: center; font-size: 12px; color: #888; padding: 20px;">
    Vous avez reçu ce message automatique. Merci de ne pas répondre directement à cet email.
  </div>
</div>
'''
```

### Dans le service (`src/modules/resend/service.ts`) :

Décommentez cette section pour utiliser les templates :

```typescript
async send(data: any): Promise<void> {
  const { to, subject, template, data: templateData } = data
  
  // Vérifier si un template est configuré
  if (this.options.html_templates?.[template]) {
    const templateConfig = this.options.html_templates[template]
    
    let html = templateConfig.content
    
    // Remplacer les variables du template
    Object.entries(templateData || {}).forEach(([key, value]) => {
      html = html.replace(new RegExp(`{{${key}}}`, "g"), String(value))
    })
    
    await this.resendClient.emails.send({
      from: this.options.from,
      to: Array.isArray(to) ? to : [to],
      subject: subject || templateConfig.subject || "",
      html,
    })
  }
}
```

---

## 5️⃣ Utiliser dans une API Route personnalisée

```typescript
// src/api/routes/custom-emails.ts
import { Modules } from "@medusajs/framework/utils"
import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

export async function POST(
  req: MedusaRequest,
  res: MedusaResponse
): Promise<void> {
  const emailData = req.body
  
  const notificationModule = res.locals.scope.resolve(Modules.NOTIFICATION)
  await notificationModule.createNotifications([emailData])
  
  res.status(200).json({ success: true })
}
```

---

## 📧 Templates disponibles à créer

Pour ajouter des templates dans votre `.env` :

| Template | Description | Variables recommandées |
|----------|-------------|----------------------|
| `order-placed` | Confirmation de commande | `customerName`, `orderId`, `order.total`, `items.*` |
| `shipment-created` | Notification d'expédition | `trackingNumber`, `shippingUrl`, `order.id` |
| `password-reset` | Réinitialisation mot de passe | `resetToken`, `expiryHours` |
| `user-invite` | Invitation utilisateur | `inviterName`, `workspaceUrl`, `role` |
| `coupon-created` | Génération coupon | `code`, `discountValue`, `validUntil` |

---

## ✅ Checklist

- [ ] Service créé et exporté correctement
- [ ] Module enregistré dans `medusa-config.ts`
- [ ] Variables `.env` définies
- [ ] Templates HTML créés (optionnel)
- [ ] Premier workflow/subscriber créé
- [ ] Test avec une commande réelle

---

*Basé sur la documentation officielle Medusa - Exemples mis à jour pour v2.x*
