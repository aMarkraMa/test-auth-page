import { type Dictionary, t } from "intlayer";

const dashboardContent = {
  key: "dashboard",
  content: {
    title: t({ fr: "Connexion réussie", en: "Signed in successfully" }),
    name: t({ fr: "Nom", en: "Name" }),
    email: t({ fr: "Adresse courriel", en: "Email address" }),
  },
} satisfies Dictionary;

export default dashboardContent;
