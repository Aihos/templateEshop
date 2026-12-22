import { AbstractNotificationProviderService, MedusaError } from "@medusajs/framework/utils"
import { ProviderSendNotificationDTO, ProviderSendNotificationResultsDTO, Logger as MedusaLogger } from "@medusajs/framework/types"
import { Resend } from "resend"

type InjectedDependencies = {
  logger: MedusaLogger
}

interface ResendOptions {
  apiKey: string
  from_email?: string
}

/**
 * Types des templates d'emails pour Medusa
 */
enum Templates {
  ORDER_CONFIRMATION = "order_confirmation",
  ORDER_SHIPPED = "order_shipped",
  PASSWORD_RESET = "password_reset",
  WELCOME_EMAIL = "welcome_email",
}

interface TemplateData {
  subject?: string
  content: string
}

/**
 * Service pour envoyer des notifications email via Resend
 * Source : https://docs.medusajs.com/resources/integrations/guides/resend
 */
class ResendNotificationProviderService extends AbstractNotificationProviderService {
  static identifier = "notification-resend"

  /**
   * Valide les options du module avant initialisation
   */
  static validateOptions(options: any): void {
    if (!options.apiKey) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Option `apiKey` is required."
      )
    }
  }

  private options: ResendOptions
  private resend: Resend
  private fromEmail: string
  private logger: MedusaLogger
  private htmlTemplates: Record<string, TemplateData> = {}

  constructor({ logger }: InjectedDependencies, options: ResendOptions) {
    super()
    // Initialiser le client Resend avec la clé API (selon la doc officielle)
    this.options = options
    this.resend = new Resend(options.apiKey)
    this.fromEmail = options.from_email || "onboarding@resend.dev"
    this.logger = logger

    this.logger.info("Resend notification provider initialized successfully")
  }

  /**
   * Récupérer le contenu HTML du template (ou template par défaut)
   */
  private getTemplate(templateName: Templates): TemplateData | null {
    // Vérifier si un template personnalisé est configuré pour ce type
    const customTemplate = this.htmlTemplates[templateName]

    if (customTemplate) {
      return customTemplate
    }

    // Template par défaut selon le type d'email
    const defaultTemplates: Record<Templates, TemplateData> = {
      [Templates.ORDER_CONFIRMATION]: {
        subject: "Merci pour votre commande!",
        content: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <div style="background-color: #f8f9fa; padding: 20px; text-align: center;">
    <h1>🎉 Merci pour votre commande !</h1>
  </div>
  <div style="padding: 30px;">
    <p>Nous vous remercions d'avoir effectué cet achat.</p>
    <p>Votre numéro de commande sera disponible dans quelques minutes.</p>
    <div style="margin: 20px 0; padding: 15px; background-color: #e9f5db; border-radius: 8px;">
      <strong>Bon shopping !</strong>
    </div>
  </div>
</body>
</html>`
      },
      [Templates.ORDER_SHIPPED]: {
        subject: "Votre commande est en route!",
        content: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <h1>📦 Votre commande est en route !</h1>
  <p>Nous avons expédié votre commande.</p>
</body>
</html>`
      },
      [Templates.PASSWORD_RESET]: {
        subject: "Réinitialisation du mot de passe",
        content: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <h1>Réinitialisation du mot de passe</h1>
  <p>Cliquez sur le lien pour réinitialiser votre mot de passe.</p>
</body>
</html>`
      },
      [Templates.WELCOME_EMAIL]: {
        subject: "Bienvenue!",
        content: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <h1>Bienvenue !</h1>
  <p>Merci de vous être inscrit.</p>
</body>
</html>`
      },
    }

    return defaultTemplates[templateName] || null
  }

  /**
   * Récupérer les options du module
   */
  getOptions(): any {
    return this.options
  }

  /**
   * Envoi une notification email via Resend
   * Override de la méthode send pour Adapter aux données du DTO Medusa
   */
  async send(
    notification: ProviderSendNotificationDTO
  ): Promise<ProviderSendNotificationResultsDTO> {
    const template = this.getTemplate(notification.template as Templates)

    if (!template) {
      this.logger.error(`Couldn't find an email template for ${notification.template}`)
      return {} as ProviderSendNotificationResultsDTO
    }

    try {
      await this.resend.emails.send({
        from: this.fromEmail,
        to: Array.isArray(notification.to) ? notification.to : [notification.to],
        subject: notification.template || template?.subject || "Medusa Notification",
        html: template.content || "",
      })

      return Promise.resolve({ success: true, id: notification.to })
    } catch (error: any) {
      this.logger.error(`Failed to send email via Resend: ${error.message}`)
      throw new Error(`Resend error: ${error.message}`)
    }
  }
}

export default ResendNotificationProviderService
