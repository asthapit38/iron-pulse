import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import type { Role } from "@/lib/permissions";

const EXEMPT_PATHS = new Set(["/login", "/signup", "/setup"]);
const EXEMPT_PREFIXES = ["/invite/"];

function isExempt(pathname: string) {
  return EXEMPT_PATHS.has(pathname) || EXEMPT_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (isExempt(pathname)) return NextResponse.next();

  const session = await auth.api.getSession({ headers: request.headers });
  const role = session?.user.role as Role | undefined;
  if (role !== "owner") return NextResponse.next();

  const existingGymProfile = await db.query.gymProfile.findFirst();
  const gymSetupComplete = !!existingGymProfile;

  if (!gymSetupComplete && pathname !== "/setup/gym") {
    return NextResponse.redirect(new URL("/setup/gym", request.url));
  }

  if (gymSetupComplete && pathname === "/setup/gym") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api).*)"],
};
