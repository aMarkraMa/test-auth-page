import { type Dictionary, t } from "intlayer";

const resetPasswordContent = {
  key: "reset-password",
  content: {
    confirmTitle: t({ fr: "Réinitialisez votre mot de passe", en: "Reset your password" }),
    confirmButton: t({ fr: "Choisir un nouveau mot de passe", en: "Choose a new password" }),
    confirmBody: t({
      fr: "Nous avons reçu une demande de réinitialisation du mot de passe de votre compte Stolos. Ce lien expire dans une heure.",
      en: "We received a request to reset the password for your Stolos account. This link expires in one hour.",
    }),
    confirmDisclaimer: t({
      fr: "Si vous n’êtes pas à l’origine de cette demande, vous pouvez ignorer ce message : votre mot de passe reste inchangé.",
      en: "If you did not make this request, you can ignore this message: your password remains unchanged.",
    }),
    copyLinkLabel: t({
      fr: "Ou copiez ce lien dans votre navigateur :",
      en: "Or copy this link into your browser:",
    }),
    autoFooter: t({
      fr: "Ceci est un message automatique de",
      en: "This is an automated message from",
    }),
    autoFooterEnd: t({ fr: ". Merci de ne pas y répondre.", en: ". Please do not reply." }),
    title: t({ fr: "Créez un nouveau mot de passe", en: "Create a new password" }),
    subtitle: t({
      fr: "Choisissez un nouveau mot de passe pour votre compte.",
      en: "Choose a new password for your account.",
    }),
    password: t({ fr: "Nouveau mot de passe", en: "New password" }),
    confirmPassword: t({ fr: "Confirmez le mot de passe", en: "Confirm password" }),
    showPassword: t({ fr: "Afficher le mot de passe", en: "Show password" }),
    hidePassword: t({ fr: "Masquer le mot de passe", en: "Hide password" }),
    submit: t({ fr: "Enregistrer le mot de passe", en: "Save password" }),
    backToSignIn: t({ fr: "Retour à la connexion", en: "Back to sign in" }),
    successTitle: t({ fr: "Mot de passe mis à jour", en: "Password updated" }),
    successBody: t({
      fr: "Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.",
      en: "You can now sign in with your new password.",
    }),
    goToSignIn: t({ fr: "Se connecter", en: "Sign in" }),
    invalidTitle: t({ fr: "Ce lien n’est plus valide", en: "This link is no longer valid" }),
    requestNewLink: t({ fr: "Demander un nouveau lien", en: "Request a new link" }),
    errors: {
      passwordTooShort: t({
        fr: "Le mot de passe doit contenir au moins 8 caractères.",
        en: "The password must be at least 8 characters long.",
      }),
      passwordMismatch: t({ fr: "Les mots de passe ne correspondent pas.", en: "The passwords do not match." }),
      invalidToken: t({
        fr: "Ce lien est invalide, expiré ou déjà utilisé.",
        en: "This link is invalid, expired, or has already been used.",
      }),
      missingToken: t({
        fr: "Lien de réinitialisation manquant.",
        en: "Reset link is missing.",
      }),
      unknown: t({ fr: "Une erreur est survenue. Réessayez.", en: "Something went wrong. Please try again." }),
    },
  },
} satisfies Dictionary;

export default resetPasswordContent;
