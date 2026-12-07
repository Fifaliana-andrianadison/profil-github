import { NextResponse } from "next/server";
import { githubRequest, unsealSession } from "../../../lib/github-session";

async function putFile(token, repo, path, content, message) {
  const url = `/repos/${repo}/contents/${path}`;
  const current = await githubRequest(token, url);
  const sha = current.ok ? (await current.json()).sha : undefined;
  const response = await githubRequest(token, url, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      content: Buffer.from(content).toString("base64"),
      sha,
    }),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Erreur GitHub");
  }
}

export async function POST(request) {
  const session = unsealSession(request.cookies.get("sid")?.value);
  if (!session) return NextResponse.json({ error: "Non connecté" }, { status: 401 });

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corps JSON invalide" }, { status: 400 });
  }
  const { config, markdown } = body || {};
  if (typeof markdown !== "string" || !markdown.trim() || markdown.length > 100000) {
    return NextResponse.json({ error: "README invalide" }, { status: 400 });
  }

  try {
    const repo = `${session.login}/${session.login}`;
    const repoResponse = await githubRequest(session.token, `/repos/${repo}`);
    if (!repoResponse.ok) {
      const createResponse = await githubRequest(session.token, "/user/repos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: session.login,
          description: "Mon profil GitHub",
          private: false,
          auto_init: true,
        }),
      });
      if (!createResponse.ok) {
        const error = await createResponse.json();
        throw new Error(error.message || "Création du dépôt impossible");
      }
    }
    await putFile(session.token, repo, "README.md", markdown, "Mise à jour du profil via Profile Studio");
    await putFile(
      session.token,
      repo,
      ".profile-studio.json",
      JSON.stringify(config ?? {}, null, 2),
      "Sauvegarde de la configuration Profile Studio",
    );
    return NextResponse.json({ ok: true, url: `https://github.com/${session.login}` });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 502 });
  }
}
