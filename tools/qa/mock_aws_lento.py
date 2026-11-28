"""Simula Cognito + API do jogo, servindo build-web na mesma origem. Só para QA local."""
import json, sys, time
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.parse import urlparse, parse_qs, urlencode
from functools import partial

BASE = "http://127.0.0.1:8771"
estado = {"version": "v1", "files": {"perfil.txt": "remoto\n"}, "puts": 0, "logouts": 0,
          "country": "", "log": [], "profile_puts": 0, "feedbacks": 0,
          "ultimo_feedback": None}


class H(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

    def _json(self, code, obj):
        b = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(b)))
        self.end_headers(); self.wfile.write(b)

    def _redir(self, url):
        self.send_response(302); self.send_header("Location", url); self.end_headers()

    def _corpo(self):
        n = int(self.headers.get("Content-Length") or 0)
        return self.rfile.read(n).decode() if n else ""

    def do_GET(self):
        u = urlparse(self.path); q = parse_qs(u.query)
        estado["log"].append("GET " + u.path)
        if u.path == "/config.json":
            return self._json(200, {"apiUrl": BASE + "/api", "cognitoDomain": BASE + "/cog",
                                    "clientId": "cliente", "redirectUri": BASE + "/",
                                    "wikiUrl": BASE + "/wiki"})
        if u.path in ("/cog/oauth2/authorize", "/cog/signup", "/cog/forgotPassword"):
            return self._redir(q["redirect_uri"][0] + "?" + urlencode({"code": "abc", "state": q["state"][0]}))
        if u.path == "/cog/logout":
            estado["logouts"] += 1
            return self._redir(q["logout_uri"][0])
        if u.path == "/api/saves":
            time.sleep(1.5)   # memory card demorando: a tela de entrada fica travada
            return self._json(200, {"files": estado["files"], "version": estado["version"]})
        if u.path == "/api/profile":
            return self._json(200, {"nick": "testador", "country": estado["country"], "top5": []})
        if u.path == "/api/admin":
            return self._json(200, {"allowed": False})
        if u.path == "/api/ranking":
            return self._json(200, {"ranking": {"facil": [], "normal": [], "dificil": []}})
        if u.path == "/mock/estado":
            return self._json(200, {k: v for k, v in estado.items() if k != "log"})
        if u.path == "/mock/bump":   # outro dispositivo salvou
            estado["version"] = estado["version"] + "x"
            return self._json(200, {"version": estado["version"]})
        return super().do_GET()

    def do_POST(self):
        u = urlparse(self.path); corpo = self._corpo()
        if u.path == "/api/feedback":
            estado["feedbacks"] += 1
            estado["ultimo_feedback"] = json.loads(corpo or "{}")
            time.sleep(1.5)
            return self._json(200, {"emailed": True})
        if u.path == "/cog/oauth2/token":
            return self._json(200, {"access_token": "tok", "id_token": "id", "refresh_token": "ref",
                                    "expires_in": 3600, "token_type": "Bearer"})
        self._json(404, {})

    def do_PUT(self):
        u = urlparse(self.path); d = json.loads(self._corpo() or "{}")
        if self.headers.get("Authorization") != "Bearer tok":
            return self._json(401, {"erro": "sem token"})
        if u.path == "/api/saves":
            if d.get("version") != estado["version"]:
                return self._json(409, {"erro": "Cartão alterado em outro dispositivo."})
            estado["files"] = d["files"]; estado["puts"] += 1
            estado["version"] = f"v{estado['puts'] + 1}"
            return self._json(200, {"version": estado["version"]})
        if u.path == "/api/profile":
            estado["profile_puts"] += 1
            time.sleep(1.5)   # rede lenta: o botão precisa mostrar que está salvando
            estado["country"] = d.get("country")
            return self._json(200, {"nick": "testador", "country": estado["country"]})
        self._json(404, {})


ThreadingHTTPServer(("127.0.0.1", 8771), partial(H, directory=sys.argv[1])).serve_forever()
