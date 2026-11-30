#!/usr/bin/env node
// Obtém (uma vez) o SPOTIFY_REFRESH_TOKEN para /api/spotify.
//
// 1. https://developer.spotify.com/dashboard → Create app (Web API).
//    Redirect URI: http://127.0.0.1:8888/callback
//    (a Spotify já não aceita "localhost" — usar o endereço de loopback.)
// 2. Em modo de desenvolvimento a conta dona da app tem de ter Premium e a
//    conta que vai autorizar tem de estar em "User Management" (máx. 5 utilizadores).
// 3. SPOTIFY_CLIENT_ID=… SPOTIFY_CLIENT_SECRET=… node scripts/spotify-refresh-token.mjs
// 4. Abrir o link, autorizar, copiar o refresh token para .env.local / Vercel.
//
// Nada é guardado em disco; o token só aparece neste terminal.
import { createServer } from "node:http";
import { randomBytes } from "node:crypto";

const clientId = process.env.SPOTIFY_CLIENT_ID;
const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
const port = Number(process.env.PORT || 8888);
const redirectUri = `http://127.0.0.1:${port}/callback`;
const scopes = ["user-read-currently-playing", "user-read-recently-played"];

if (!clientId || !clientSecret) {
  console.error("Defina SPOTIFY_CLIENT_ID e SPOTIFY_CLIENT_SECRET no ambiente.");
  process.exit(1);
}

const state = randomBytes(16).toString("hex");
const authorizeUrl = new URL("https://accounts.spotify.com/authorize");
authorizeUrl.search = new URLSearchParams({
  response_type: "code",
  client_id: clientId,
  scope: scopes.join(" "),
  redirect_uri: redirectUri,
  state,
}).toString();

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", redirectUri);
  if (url.pathname !== "/callback") {
    res.writeHead(404).end();
    return;
  }
  const done = (status, message) => {
    res.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" }).end(message);
    server.close();
  };

  if (url.searchParams.get("state") !== state) return done(400, "state inválido");
  const error = url.searchParams.get("error");
  if (error) return done(400, `Autorização recusada: ${error}`);

  const response = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code: url.searchParams.get("code") ?? "",
      redirect_uri: redirectUri,
    }),
  });
  const data = await response.json();
  if (!response.ok || !data.refresh_token) {
    console.error("Falhou:", response.status, data);
    return done(500, "Falhou — ver o terminal.");
  }
  console.log("\nSPOTIFY_REFRESH_TOKEN=" + data.refresh_token + "\n");
  console.log("Scopes concedidos:", data.scope);
  done(200, "Pronto. Pode fechar esta janela e voltar ao terminal.");
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Redirect URI registado na app: ${redirectUri}`);
  console.log("\nAbra este link e autorize:\n\n" + authorizeUrl.toString() + "\n");
});
