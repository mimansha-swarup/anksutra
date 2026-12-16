import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

/** Sends "/" and any path without a language to /en or /hi, using Accept-Language. */
export default createMiddleware(routing);

export const config = {
  matcher: ["/((?!api|_next|_vinext|.*\\..*).*)"],
};
