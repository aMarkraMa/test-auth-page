import { type Dictionary, insert, t } from "intlayer";

const forgotPasswordContent = {
  key: "forgot-password",
  content: {
    title: t({ fr: "Mot de passe oublié ?", en: "Forgot password?" }),
    subtitle: t({
      fr: "Saisissez l’adresse courriel de votre compte. Nous vous enverrons un lien pour réinitialiser votre mot de passe.",
      en: "Enter the email address for your account. We’ll send you a link to reset your password.",
    }),
    email: t({ fr: "Adresse courriel", en: "Email address" }),
    submit: t({ fr: "Envoyer le lien", en: "Send link" }),
    backToSignIn: t({ fr: "Retour à la connexion", en: "Back to sign in" }),
    sentTitle: t({ fr: "Vérifiez votre boîte courriel", en: "Check your email" }),
    sentBody: t({
      fr: "Si un compte est associé à cette adresse, vous recevrez un lien pour réinitialiser votre mot de passe. Pensez à vérifier vos courriers indésirables.",
      en: "If an account is linked to this address, you’ll receive a link to reset your password. Remember to check your junk mail.",
    }),
    resend: t({ fr: "Renvoyer le lien", en: "Resend link" }),
    resendIn: t({
      fr: insert("Renvoyer le lien ({{seconds}} s)"),
      en: insert("Resend link ({{seconds}} s)"),
    }),
    errors: {
      invalidEmail: t({ fr: "Saisissez une adresse courriel valide.", en: "Enter a valid email address." }),
      tooManyRequests: t({
        fr: insert("Trop de tentatives. Réessayez dans {{seconds}} s."),
        en: insert("Too many attempts. Try again in {{seconds}} s."),
      }),
      unknown: t({ fr: "Une erreur est survenue. Réessayez.", en: "Something went wrong. Please try again." }),
    },
  },
} satisfies Dictionary;

export default forgotPasswordContent;
