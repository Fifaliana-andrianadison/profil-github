import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

const getKey = () => {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET manquant");
  return createHash("sha256").update(secret).digest();
};

export function sealSession(data) {
  const key = getKey();
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const payload = Buffer.concat([
    cipher.update(JSON.stringify({ ...data, exp: Date.now() + 8 * 3600e3 }), "utf8"),
    cipher.final(),
  ]);
  return Buffer.concat([iv, cipher.getAuthTag(), payload]).toString("base64url");
}

export function unsealSession(value) {
  if (!value) return null;
  try {
    const key = getKey();
    const buffer = Buffer.from(value, "base64url");
    const decipher = createDecipheriv("aes-256-gcm", key, buffer.subarray(0, 12));
    decipher.setAuthTag(buffer.subarray(12, 28));
    const data = JSON.parse(Buffer.concat([
      decipher.update(buffer.subarray(28)),
      decipher.final(),
    ]).toString("utf8"));
    return data.exp > Date.now() ? data : null;
  } catch {
    return null;
  }
}

export async function githubRequest(token, path, options = {}) {
  return fetch("https://api.github.com" + path, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "profile-studio",
      ...options.headers,
    },
  });
}
