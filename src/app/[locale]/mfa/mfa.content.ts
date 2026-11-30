import { type Dictionary, insert, t } from "intlayer";

const mfaContent = {
  key: "mfa",
  content: {
    title: t({ fr: "Confirmez votre identité", en: "Confirm your identity" }),
    recoveryTitle: t({ fr: "Saisissez un code de récupération", en: "Enter a recovery code" }),
    hintAppOnly: t({
      fr: "Saisissez le code à six chiffres affiché dans votre application d’authentification.",
      en: "Enter the six-digit code shown in your authenticator app.",
    }),
    hintAppOrEmail: t({
      fr: "Saisissez le code à six chiffres envoyé à l’adresse courriel de votre compte, ou le code affiché dans votre application d’authentification.",
      en: "Enter the six-digit code sent to your account email, or the code shown in your authenticator app.",
    }),
    hintEmailOnly: t({
      fr: "Saisissez le code à six chiffres envoyé à l’adresse courriel de votre compte. S’il expire, demandez un nouveau code.",
      en: "Enter the six-digit code sent to your account email. If it expires, request a new one.",
    }),
    hintRecovery: t({
      fr: "Utilisez l’un des codes de récupération sauvegardés lors de l’activation de la vérification en deux étapes. Chaque code est à usage unique.",
      en: "Use one of the recovery codes saved when you turned on two-step verification. Each code can be used once.",
    }),
    sendEmailCode: t({ fr: "Envoyer un code par courriel", en: "Send a code by email" }),
    resendIn: t({
      fr: insert("Renvoyer un code ({{seconds}}s)"),
      en: insert("Resend code ({{seconds}}s)"),
    }),
    resend: t({ fr: "Renvoyer un code", en: "Resend code" }),
    useRecovery: t({ fr: "Utiliser un code de récupération", en: "Use a recovery code" }),
    useVerification: t({ fr: "Utiliser un code de vérification", en: "Use a verification code" }),
    recoveryPlaceholder: t({ fr: "Code de récupération", en: "Recovery code" }),
    validate: t({ fr: "Valider et se connecter", en: "Verify and sign in" }),
    backToLogin: t({ fr: "Retour à la connexion", en: "Back to sign in" }),
    digit: t({ fr: "Chiffre", en: "Digit" }),
    errors: {
      invalidCode: t({ fr: "Code incorrect ou expiré.", en: "Incorrect or expired code." }),
      sessionExpired: t({
        fr: "La tentative de connexion a expiré. Reconnectez-vous.",
        en: "The sign-in attempt expired. Please sign in again.",
      }),
      tooManyRequests: t({
        fr: insert("Trop de tentatives. Réessayez dans {{seconds}} s."),
        en: insert("Too many attempts. Try again in {{seconds}} s."),
      }),
      unknown: t({ fr: "Une erreur est survenue. Réessayez.", en: "Something went wrong. Please try again." }),
    },
  },
} satisfies Dictionary;

export default mfaContent;
