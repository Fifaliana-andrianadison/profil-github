import { NextResponse } from "next/server";
import { githubRequest, unsealSession } from "../../../lib/github-session";

export async function GET(request) {
  const session = unsealSession(request.cookies.get("sid")?.value);
  if (!session) return NextResponse.json({ error: "Non connecté" }, { status: 401 });
  const response = await githubRequest(session.token, "/user");
  const user = await response.json();
  return NextResponse.json({ login: user.login, name: user.name, avatar: user.avatar_url });
}
