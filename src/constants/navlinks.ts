// Usado pelo cabeçalho das páginas antigas (Now, Shop, Versions, Admin).
export const navLinks = [
  { href: "/", labelKey: "homelink" },
  { href: "/services", labelKey: "serviceslink" },
  { href: "/projects", labelKey: "projectslink" },
  { href: "/about", labelKey: "aboutlink" },
  { href: "/contact", labelKey: "contactlink" },
] as const;

export const socialLinks = [
  {
    href: "https://github.com/AntonewtonQ",
    label: "GitHub",
  },
  {
    href: "https://www.linkedin.com/in/antonewton-quima-95aaa3238/",
    label: "LinkedIn",
  },
  {
    href: "https://instagram.com/antonewton_",
    label: "Instagram",
  },
  {
    href: "https://www.facebook.com/newton.quima.9/",
    label: "Facebook",
  },
] as const;
