import { NextResponse } from "next/server";
import {
  PREVIEW_COOKIE,
  codesMatch,
  normalizeCode,
  previewCode,
  previewToken,
} from "@/lib/preview-access";

export async function POST(request: Request) {
  let body: { code?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Enter the access code to continue." },
      { status: 400 },
    );
  }

  const code = typeof body.code === "string" ? normalizeCode(body.code) : "";
  if (!code) {
    return NextResponse.json(
      { ok: false, error: "Enter the access code to continue." },
      { status: 400 },
    );
  }
  if (!codesMatch(code, previewCode())) {
    return NextResponse.json(
      { ok: false, error: "That access code is not recognized. Check it and try again." },
      { status: 401 },
    );
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(PREVIEW_COOKIE, await previewToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return response;
}
