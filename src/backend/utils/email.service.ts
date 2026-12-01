import nodemailer from "nodemailer";

/**
 * Lazy transporter: se construye en el primer uso para garantizar
 * que process.env ya está cargado por Next.js en tiempo de ejecución.
 */
function getTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT, 10) : 587,
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER?.trim(),
      pass: process.env.SMTP_PASS?.replace(/\s+/g, ""),
    },
  } as nodemailer.TransportOptions);
}

function buildKodaEmailLayout({
  eyebrow,
  title,
  greeting,
  intro,
  code,
  expirationText,
  footerNote,
}: {
  eyebrow: string;
  title: string;
  greeting: string;
  intro: string;
  code: string;
  expirationText: string;
  footerNote: string;
}) {
  return `
    <!DOCTYPE html>
    <html lang="es">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>${title}</title>
      </head>
      <body style="margin:0;padding:0;background-color:#FAFAF9;color:#09090B;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;-webkit-font-smoothing:antialiased;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAFAF9;padding:40px 16px;">
          <tr>
            <td align="center">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:540px;background-color:#FFFFFF;border:1px solid rgba(9,9,11,0.10);border-radius:24px;overflow:hidden;">
                <tr>
                  <td style="padding:32px 32px 24px;border-bottom:1px solid rgba(9,9,11,0.08);">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td align="left">
                          <span style="display:inline-block;font-size:20px;font-weight:700;letter-spacing:-0.03em;color:#09090B;">KODA</span>
                        </td>
                        <td align="right">
                          <span style="display:inline-block;padding:6px 12px;border-radius:9999px;background-color:#FAFAF9;border:1px solid rgba(9,9,11,0.12);font-size:11px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:#C9963A;">
                            ${eyebrow}
                          </span>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <tr>
                  <td style="padding:36px 32px 32px;">
                    <h1 style="margin:0 0 12px;font-size:28px;font-weight:600;line-height:1.15;letter-spacing:-0.02em;color:#09090B;">
                      ${title}
                    </h1>
                    <p style="margin:0 0 12px;font-size:16px;line-height:1.6;color:#09090B;">
                      ${greeting}
                    </p>
                    <p style="margin:0 0 28px;font-size:15px;line-height:1.65;color:rgba(9,9,11,0.72);">
                      ${intro}
                    </p>

                    <div style="background-color:#FAFAF9;border:1px solid rgba(9,9,11,0.12);border-radius:18px;padding:24px;text-align:center;margin:0 0 24px;">
                      <p style="margin:0 0 8px;font-size:11px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:rgba(9,9,11,0.5);">
                        Código de verificación
                      </p>
                      <div style="font-size:34px;font-weight:700;letter-spacing:10px;color:#09090B;font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;">
                        ${code}
                      </div>
                    </div>

                    <p style="margin:0;font-size:14px;line-height:1.6;color:rgba(9,9,11,0.68);">
                      ${expirationText}
                    </p>
                  </td>
                </tr>

                <tr>
                  <td style="padding:20px 32px 28px;background-color:#FAFAF9;border-top:1px solid rgba(9,9,11,0.08);">
                    <p style="margin:0;font-size:13px;line-height:1.6;color:rgba(9,9,11,0.55);">
                      ${footerNote}
                    </p>
                    <p style="margin:12px 0 0;font-size:12px;color:rgba(9,9,11,0.4);">
                      KODA · Gestión minimalista para tu negocio
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;
}

export const emailService = {
  async sendVerificationCode(to: string, code: string, name?: string) {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.warn(
        "[EMAIL WARNING] SMTP credentials not configured. Falling back to console log."
      );
      console.log(
        `[EMAIL DEV MODE] Código de verificación para ${to}: ${code}`
      );
      return { success: true, message: "Simulated email sent locally" };
    }

    const safeName = name?.trim() ? `Hola, ${name.trim()}.` : "Hola.";

    try {
      await getTransporter().sendMail({
        from: `"KODA" <${process.env.SMTP_USER?.trim()}>`,
        to,
        subject: "Verifica tu correo en KODA",
        text: `${safeName} Tu código de verificación de KODA es: ${code}. Este código vence en 15 minutos.`,
        html: buildKodaEmailLayout({
          eyebrow: "Verificación de cuenta",
          title: "Confirma tu correo electrónico.",
          greeting: safeName,
          intro:
            "Gracias por registrar tu negocio en KODA. Ingresa este código en la pantalla de verificación para activar tu acceso:",
          code,
          expirationText:
            "Este código es válido por <strong>15 minutos</strong>. No lo compartas con nadie.",
          footerNote:
            "Si no creaste una cuenta en KODA, puedes ignorar este mensaje de forma segura.",
        }),
      });

      return { success: true };
    } catch (error) {
      console.error("[EMAIL_VERIFICATION_SEND_ERROR]", error);
      throw new Error("No se pudo enviar el correo de verificación.");
    }
  },

  async sendPasswordResetCode(to: string, code: string) {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.warn(
        "[EMAIL WARNING] SMTP credentials not fully configured in .env. Falling back to console log."
      );
      console.log(
        `[EMAIL DEV MODE] Enviando código de recuperación a: ${to} - Código: ${code}`
      );
      return { success: true, message: "Simulated email sent locally" };
    }

    try {
      await getTransporter().sendMail({
        from: `"KODA" <${process.env.SMTP_USER?.trim()}>`,
        to,
        subject: "Código de recuperación de contraseña · KODA",
        text: `Tu código de recuperación es: ${code}. Este código expirará en 1 hora.`,
        html: buildKodaEmailLayout({
          eyebrow: "Seguridad",
          title: "Recupera tu contraseña.",
          greeting: "Hola.",
          intro:
            "Has solicitado restablecer tu contraseña en KODA. Utiliza el siguiente código para continuar:",
          code,
          expirationText:
            "Este código es válido por <strong>1 hora</strong>.",
          footerNote:
            "Si no solicitaste este cambio, puedes ignorar este correo de forma segura.",
        }),
      });

      return { success: true };
    } catch (error) {
      console.error("[EMAIL_RESET_SEND_ERROR]", error);
      throw new Error("No se pudo enviar el correo electrónico.");
    }
  },
};
