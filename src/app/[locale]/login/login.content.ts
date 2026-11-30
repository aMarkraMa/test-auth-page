import { type Dictionary, insert, t } from "intlayer";

const loginContent = {
  key: "login",
  content: {
    titleSignIn: t({ fr: "Ravi de vous revoir sur Stolos !", en: "Welcome back to Stolos!" }),
    titleSignUp: t({ fr: "Bienvenue sur Stolos !", en: "Welcome to Stolos!" }),
    signInSubtitle: t({ fr: "Connectez-vous à votre compte", en: "Sign in to your account" }),
    signUpSubtitle: t({ fr: "Créez votre compte", en: "Create your account" }),
    signInTab: t({ fr: "Connexion", en: "Sign in" }),
    signUpTab: t({ fr: "Inscription", en: "Sign up" }),
    email: t({ fr: "Adresse courriel", en: "Email address" }),
    password: t({ fr: "Mot de passe", en: "Password" }),
    confirmPassword: t({ fr: "Confirmez le mot de passe", en: "Confirm password" }),
    showPassword: t({ fr: "Afficher le mot de passe", en: "Show password" }),
    hidePassword: t({ fr: "Masquer le mot de passe", en: "Hide password" }),
    forgotPassword: t({ fr: "Mot de passe oublié ?", en: "Forgot password?" }),
    signInButton: t({ fr: "Se connecter", en: "Sign in" }),
    signUpButton: t({ fr: "Créer mon compte", en: "Create my account" }),
    terms: t({ fr: "Conditions d'utilisation", en: "Terms of use" }),
    privacy: t({ fr: "Politique de confidentialité", en: "Privacy policy" }),
    errors: {
      invalidEmail: t({ fr: "Saisissez une adresse courriel valide.", en: "Enter a valid email address." }),
      passwordRequired: t({ fr: "Saisissez votre mot de passe.", en: "Enter your password." }),
      passwordTooShort: t({
        fr: "Le mot de passe doit contenir au moins 8 caractères.",
        en: "The password must be at least 8 characters long.",
      }),
      passwordMismatch: t({ fr: "Les mots de passe ne correspondent pas.", en: "The passwords do not match." }),
      invalidCredentials: t({
        fr: "Adresse courriel ou mot de passe incorrect.",
        en: "Incorrect email address or password.",
      }),
      userExists: t({
        fr: "Un compte existe déjà avec cette adresse courriel.",
        en: "An account already exists with this email address.",
      }),
      tooManyRequests: t({
        fr: insert("Trop de tentatives. Réessayez dans {{seconds}} s."),
        en: insert("Too many attempts. Try again in {{seconds}} s."),
      }),
      unknown: t({ fr: "Une erreur est survenue. Réessayez.", en: "Something went wrong. Please try again." }),
    },
  },
} satisfies Dictionary;

export default loginContent;
