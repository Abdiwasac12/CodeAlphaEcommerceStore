import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const encodedKey = new TextEncoder().encode(process.env.SESSION_SECRET);

// Routes that require an authenticated user.
const protectedPrefixesRegex = /^\/(account|checkout)(\/|$)/;
// Routes that require an authenticated ADMIN.
const adminPrefixRegex = /^\/admin(\/|$)/;
// Routes that authenticated users should be redirected away from.
const authRoutes = new Set(["/login", "/register"]);

type Session = { valid: boolean; role?: string };

async function readSession(token: string | undefined): Promise<Session> {
  if (!token) return { valid: false };
  try {
    const { payload } = await jwtVerify(token, encodedKey, {
      algorithms: ["HS256"],
    });
    return { valid: true, role: payload.role as string | undefined };
  } catch {
    return { valid: false };
  }
}

export default async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get("session")?.value;
  const session = await readSession(token);
  const authed = session.valid;

  // Admin area: must be signed in AND have the ADMIN role (optimistic check —
  // the real authorization happens in the admin layout / server actions).
  if (adminPrefixRegex.test(pathname)) {
    if (!authed) {
      const url = new URL("/login", req.nextUrl);
      url.searchParams.set("redirect", pathname);
      return NextResponse.redirect(url);
    }
    if (session.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", req.nextUrl));
    }
    return NextResponse.next();
  }

  if (protectedPrefixesRegex.test(pathname) && !authed) {
    const url = new URL("/login", req.nextUrl);
    url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
  }

  if (authRoutes.has(pathname) && authed) {
    return NextResponse.redirect(new URL("/account", req.nextUrl));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.png$).*)"],
};
