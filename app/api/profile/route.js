import { NextResponse } from "next/server";
import { githubRequest, unsealSession } from "../../../lib/github-session";

export async function GET(request) {
  const session = unsealSession(request.cookies.get("sid")?.value);
  if (!session) return NextResponse.json({ error: "Non connecté" }, { status: 401 });
  const response = await githubRequest(
    session.token,
    `/repos/${session.login}/${session.login}/contents/.profile-studio.json`,
  );
  if (!response.ok) return NextResponse.json({ config: null });
  const file = await response.json();
  try {
    const config = JSON.parse(Buffer.from(file.content, "base64").toString("utf8"));
    return NextResponse.json({ config });
  } catch {
    return NextResponse.json({ config: null });
  }
}
