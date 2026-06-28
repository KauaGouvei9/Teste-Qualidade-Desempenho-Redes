import random
import re
import statistics
import subprocess
from pathlib import Path

from flask import Flask, jsonify, render_template, request


BASE_DIR = Path(__file__).resolve().parent

app = Flask(
    __name__,
    template_folder=str(BASE_DIR / "templates"),
    static_folder=str(BASE_DIR / "static"),
)


def executar_ping(host="8.8.8.8", quantidade=4, timeout_ms=1500):
    comando = ["ping", "-n", str(quantidade), "-w", str(timeout_ms), host]

    try:
        processo = subprocess.run(
            comando,
            capture_output=True,
            text=True,
            timeout=8,
            encoding="utf-8",
            errors="ignore",
        )
    except Exception as erro:
        return {
            "ok": False,
            "erro": f"Nao foi possivel executar o ping: {erro}",
            "ping": 0,
            "jitter": 0,
            "perda": 100,
        }

    saida = processo.stdout + processo.stderr
    tempos = [int(valor) for valor in re.findall(r"(?:tempo|time)[=<]\s*(\d+)\s*ms", saida, re.I)]
    perdas = re.findall(r"(\d+)\s*%", saida)

    if not tempos:
        return {
            "ok": False,
            "erro": "Nenhuma resposta de ping foi recebida.",
            "ping": 0,
            "jitter": 0,
            "perda": 100,
        }

    ping_medio = round(statistics.mean(tempos), 1)
    if len(tempos) > 1:
        variacoes = [abs(tempos[i] - tempos[i - 1]) for i in range(1, len(tempos))]
        jitter = round(statistics.mean(variacoes), 1)
    else:
        jitter = 0

    perda = int(perdas[-1]) if perdas else round(((quantidade - len(tempos)) / quantidade) * 100)

    return {
        "ok": True,
        "erro": "",
        "ping": ping_medio,
        "jitter": jitter,
        "perda": perda,
    }


def aplicar_simulacao(metricas, atraso_extra, jitter_extra, perda_extra):
    ping = metricas["ping"] + atraso_extra
    jitter = metricas["jitter"] + jitter_extra + random.randint(0, 4)
    perda = min(100, metricas["perda"] + perda_extra)

    return {
        **metricas,
        "ping": round(ping, 1),
        "jitter": round(jitter, 1),
        "perda": round(perda, 1),
    }


def classificar_rede(ping, jitter, perda):
    if perda >= 15 or ping >= 180 or jitter >= 50:
        return "RUIM"
    if perda >= 5 or ping >= 100 or jitter >= 25:
        return "MEDIA"
    return "BOA"


def interpretar_aplicacoes(ping, jitter, perda):
    if ping < 60 and jitter < 10 and perda < 2:
        jogos = "Excelente"
    elif ping < 120 and jitter < 25 and perda < 5:
        jogos = "Aceitavel"
    else:
        jogos = "Ruim"

    if perda < 3 and ping < 150:
        streaming = "Estavel"
    elif perda < 8:
        streaming = "Pode travar"
    else:
        streaming = "Ruim"

    if jitter < 15 and perda < 3 and ping < 120:
        videochamada = "Boa"
    elif jitter < 35 and perda < 8:
        videochamada = "Instavel"
    else:
        videochamada = "Ruim"

    if perda < 10 and ping < 250:
        navegacao = "Normal"
    else:
        navegacao = "Lenta"

    if perda < 20:
        email = "Sem impacto"
    else:
        email = "Pode falhar"

    return {
        "Jogos online": jogos,
        "Streaming": streaming,
        "Videochamada": videochamada,
        "Navegacao": navegacao,
        "Email": email,
    }


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/dados")
def dados():
    host = request.args.get("host", "8.8.8.8").strip() or "8.8.8.8"
    atraso_extra = int(request.args.get("atraso", 0))
    jitter_extra = int(request.args.get("jitter", 0))
    perda_extra = int(request.args.get("perda", 0))

    metricas = executar_ping(host=host)
    metricas = aplicar_simulacao(metricas, atraso_extra, jitter_extra, perda_extra)

    status = classificar_rede(metricas["ping"], metricas["jitter"], metricas["perda"])

    return jsonify(
        {
            "host": host,
            "ping": metricas["ping"],
            "jitter": metricas["jitter"],
            "perda": metricas["perda"],
            "status": status,
            "erro": metricas["erro"],
            "aplicacoes": interpretar_aplicacoes(
                metricas["ping"], metricas["jitter"], metricas["perda"]
            ),
        }
    )


if __name__ == "__main__":
    app.run(debug=True)
