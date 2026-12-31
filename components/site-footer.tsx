import { cacheLife } from "next/cache";
import { LogoMark } from "./logo";
import { SITE_NAME } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border">
      <div className="container-page flex items-center gap-3 py-8 text-sm text-muted">
        <LogoMark className="h-3 w-auto" />
        <Copyright />
      </div>
    </footer>
  );
}

/** The current time can't be prerendered directly, so the year is cached. */
async function Copyright() {
  "use cache";
  cacheLife("days");
  return (
    <p>
      © {new Date().getFullYear()} {SITE_NAME}. All rights reserved.
    </p>
  );
}
