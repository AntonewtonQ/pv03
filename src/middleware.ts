import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  // Tudo exceto /api, /_next, /_vercel, ficheiros com extensão e as imagens
  // OG/Twitter geradas (servidas diretamente em /{locale}/…/opengraph-image).
  matcher:
    "/((?!api|trpc|_next|_vercel|.*opengraph-image.*|.*twitter-image.*|.*\\..*).*)",
};
