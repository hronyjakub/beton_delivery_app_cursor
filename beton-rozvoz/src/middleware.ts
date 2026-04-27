import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

const COOKIE = "session";

function secretKey() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 16) {
    return null;
  }
  return new TextEncoder().encode(s);
}

export async function middleware(req: NextRequest) {
  const key = secretKey();
  if (!key) {
    return NextResponse.json(
      { error: "Chybí SESSION_SECRET (min. 16 znaků)" },
      { status: 500 },
    );
  }

  const token = req.cookies.get(COOKIE)?.value;
  if (!token) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  try {
    await jwtVerify(token, key, { algorithms: ["HS256"] });
    return NextResponse.next();
  } catch {
    return NextResponse.redirect(new URL("/login", req.url));
  }
}

export const config = {
  matcher: ["/dashboard/:path*", "/orders/:path*", "/calendar/:path*", "/admin/:path*"],
};
