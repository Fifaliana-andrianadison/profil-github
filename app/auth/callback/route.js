import { NextResponse } from "next/server";
import { githubRequest, sealSession } from "../../../lib/github-session";

function baseUrl(request) {
  const origin = process.env.BASE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : new URL(request.url).origin);
  return origin.trim().replace(/\/+$/, "");
}

function returnTo(request) {
  return request.cookies.get("rt")?.value === "/profil" ? "/profil" : "/";
}

export async function GET(request) {
  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const savedState = request.cookies.get("st")?.value;
  if (!code || !state || state !== savedState) {
    return NextResponse.json({ error: "État OAuth invalide" }, { status: 400 });
  }

  const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: process.env.GITHUB_CLIENT_ID,
      client_secret: process.env.GITHUB_CLIENT_SECRET,
      code,
    }),
  });
  const tokenData = await tokenResponse.json();
  if (!tokenData.access_token) {
    return NextResponse.json({ error: "Échec de l'authentification GitHub" }, { status: 400 });
  }

  const meResponse = await githubRequest(tokenData.access_token, "/user");
  const me = await meResponse.json();
  const base = baseUrl(request);
  const target = returnTo(request);
  const destination = target === "/" ? base : `${base}${target}`;
  const response = NextResponse.redirect(destination);
  response.cookies.set("sid", sealSession({ token: tokenData.access_token, login: me.login }), {
    httpOnly: true,
    sameSite: "lax",
    secure: base.startsWith("https"),
    maxAge: 8 * 3600,
    path: "/",
  });
  response.cookies.delete("st");
  response.cookies.delete("rt");
  return response;
}
