const SITE_ORIGIN = "https://comedevillard.github.io";
const GITHUB_OWNER = "ComeDevillard";
const GITHUB_REPO = "ordination-matthieu-devillard";
const GITHUB_BRANCH = "main";
const GITHUB_PATH = "content.json";

const corsHeaders = {
  "Access-Control-Allow-Origin": SITE_ORIGIN,
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Max-Age": "86400",
  "Vary": "Origin",
};

function jsonResponse(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8" },
  });
}

function encodeBase64(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

Deno.serve(async (request: Request) => {
  const origin = request.headers.get("origin");
  if (origin && origin !== SITE_ORIGIN) return new Response("Origin not allowed", { status: 403 });
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return jsonResponse(405, { error: "Méthode non autorisée." });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const githubToken = Deno.env.get("GITHUB_TOKEN");
  const allowedEmails = (Deno.env.get("ADMIN_EMAILS") || "")
    .split(",").map((email) => email.trim().toLowerCase()).filter(Boolean);
  if (!supabaseUrl || !supabaseAnonKey || !githubToken || allowedEmails.length === 0) {
    return jsonResponse(503, { error: "La fonction Supabase n’est pas encore configurée." });
  }

  const authorization = request.headers.get("authorization") || "";
  if (!authorization.startsWith("Bearer ")) return jsonResponse(401, { error: "Connecte-toi pour enregistrer." });

  try {
    const userResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: { apikey: supabaseAnonKey, Authorization: authorization },
    });
    if (!userResponse.ok) return jsonResponse(401, { error: "Session Supabase invalide. Reconnecte-toi." });
    const user = await userResponse.json();
    const email = String(user.email || "").trim().toLowerCase();
    if (!email || !allowedEmails.includes(email)) {
      return jsonResponse(403, { error: "Ce compte n’est pas autorisé à modifier le site." });
    }

    const requestText = await request.text();
    if (new TextEncoder().encode(requestText).length > 50000) {
      return jsonResponse(413, { error: "Le contenu envoyé est trop volumineux." });
    }
    const payload = JSON.parse(requestText);
    const content = payload?.content;
    const expectedSha = payload?.expectedSha;
    if (!content || typeof content !== "object" || Array.isArray(content)) {
      return jsonResponse(400, { error: "Le contenu est invalide." });
    }
    for (const [key, value] of Object.entries(content)) {
      if (!/^[A-Za-z][A-Za-z0-9]*$/.test(key) || typeof value !== "string" || value.length > 10000) {
        return jsonResponse(400, { error: "Un champ du contenu est invalide." });
      }
      if (key.endsWith("Url")) {
        try {
          const url = new URL(value);
          if (url.protocol !== "https:") throw new Error();
        } catch {
          return jsonResponse(400, { error: `L’adresse « ${key} » doit être une URL HTTPS valide.` });
        }
      }
    }

    const githubUrl = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${GITHUB_PATH}`;
    const githubHeaders = {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${githubToken}`,
      "X-GitHub-Api-Version": "2022-11-28",
    };
    const currentResponse = await fetch(`${githubUrl}?ref=${GITHUB_BRANCH}`, { headers: githubHeaders });
    if (!currentResponse.ok) return jsonResponse(502, { error: `Lecture GitHub impossible (HTTP ${currentResponse.status}).` });
    const currentFile = await currentResponse.json();
    if (expectedSha && expectedSha !== currentFile.sha) {
      return jsonResponse(409, { error: "Le contenu a changé depuis son chargement. Recharge-le avant de réessayer." });
    }

    const bytes = new TextEncoder().encode(JSON.stringify(content, null, 2) + "\n");
    const saveResponse = await fetch(githubUrl, {
      method: "PUT",
      headers: { ...githubHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({
        message: "Mettre à jour les textes du site",
        content: encodeBase64(bytes),
        sha: currentFile.sha,
        branch: GITHUB_BRANCH,
      }),
    });
    const saveResult = await saveResponse.json().catch(() => ({}));
    if (!saveResponse.ok) {
      return jsonResponse(502, { error: `Écriture GitHub impossible (HTTP ${saveResponse.status}).` });
    }
    return jsonResponse(200, {
      ok: true,
      sha: saveResult.content?.sha || currentFile.sha,
      commit: saveResult.commit?.sha || null,
    });
  } catch {
    return jsonResponse(400, { error: "La requête n’a pas pu être traitée." });
  }
});
