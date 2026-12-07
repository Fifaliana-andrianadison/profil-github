import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";

function baseUrl(request) {
  const origin = process.env.BASE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : new URL(request.url).origin);
  return origin.trim().replace(/\/+$/, "");
}

function returnTo(request) {
  const value = new URL(request.url).searchParams.get("returnTo");
  return value === "/profil" || value === "/profil/" ? "/profil" : "/";
}

export async function GET(request) {
  const id = process.env.GITHUB_CLIENT_ID;
  const state = randomUUID();
  const base = baseUrl(request);
  const url = new URL("https://github.com/login/oauth/authorize");
  url.searchParams.set("client_id", id || "");
  url.searchParams.set("scope", "public_repo");
  url.searchParams.set("state", state);
  url.searchParams.set("redirect_uri", `${base}/auth/callback`);

  const response = NextResponse.redirect(url);
  response.cookies.set("st", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: base.startsWith("https"),
    maxAge: 600,
    path: "/",
  });
  response.cookies.set("rt", returnTo(request), {
    httpOnly: true,
    sameSite: "lax",
    secure: base.startsWith("https"),
    maxAge: 600,
    path: "/",
  });
  return response;
}
