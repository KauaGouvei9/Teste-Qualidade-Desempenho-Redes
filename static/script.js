const historico = [];
const limiteHistorico = 22;

const elementos = {
    host: document.getElementById("host"),
    atraso: document.getElementById("atraso"),
    jitter: document.getElementById("jitter"),
    perda: document.getElementById("perda"),
    valorAtraso: document.getElementById("valor-atraso"),
    valorJitter: document.getElementById("valor-jitter"),
    valorPerda: document.getElementById("valor-perda"),
    ping: document.getElementById("ping"),
    jitterAtual: document.getElementById("jitter-atual"),
    perdaAtual: document.getElementById("perda-atual"),
    status: document.getElementById("status"),
    aplicacoes: document.getElementById("aplicacoes"),
    erro: document.getElementById("erro"),
    grafico: document.getElementById("grafico"),
};

function atualizarLabels() {
    elementos.valorAtraso.textContent = `${elementos.atraso.value} ms`;
    elementos.valorJitter.textContent = `${elementos.jitter.value} ms`;
    elementos.valorPerda.textContent = `${elementos.perda.value}%`;
}

function ajustarCanvas() {
    const canvas = elementos.grafico;
    const retangulo = canvas.getBoundingClientRect();
    canvas.width = Math.max(700, Math.floor(retangulo.width));
    canvas.height = Math.max(300, Math.floor(retangulo.height));
}

function desenharLinha(ctx, pontos, cor, margem, largura, altura, maximo) {
    if (pontos.length < 2) {
        return;
    }

    ctx.strokeStyle = cor;
    ctx.fillStyle = cor;
    ctx.lineWidth = 3;
    ctx.beginPath();

    pontos.forEach((valor, index) => {
        const x = margem.esquerda + ((largura - margem.esquerda - margem.direita) / (limiteHistorico - 1)) * index;
        const y = altura - margem.baixo - (valor / maximo) * (altura - margem.topo - margem.baixo);

        if (index === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });

    ctx.stroke();

    pontos.forEach((valor, index) => {
        const x = margem.esquerda + ((largura - margem.esquerda - margem.direita) / (limiteHistorico - 1)) * index;
        const y = altura - margem.baixo - (valor / maximo) * (altura - margem.topo - margem.baixo);

        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fillStyle = "#f4f8fc";
        ctx.fill();
        ctx.strokeStyle = cor;
        ctx.lineWidth = 2;
        ctx.stroke();
    });
}

function desenharGrafico() {
    ajustarCanvas();

    const canvas = elementos.grafico;
    const ctx = canvas.getContext("2d");
    const largura = canvas.width;
    const altura = canvas.height;
    const margem = { topo: 24, direita: 14, baixo: 34, esquerda: 44 };
    const todosValores = historico.flatMap((item) => [item.ping, item.jitter, item.perda]);
    const maximo = Math.max(6, Math.ceil(Math.max(...todosValores, 1) + 2));

    ctx.clearRect(0, 0, largura, altura);
    ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
    ctx.fillRect(0, 0, largura, altura);

    ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
    ctx.lineWidth = 1;
    ctx.font = "12px Arial";
    ctx.fillStyle = "rgba(238, 246, 255, 0.86)";

    for (let i = 0; i <= 6; i++) {
        const valor = (maximo / 6) * i;
        const y = altura - margem.baixo - (valor / maximo) * (altura - margem.topo - margem.baixo);

        ctx.beginPath();
        ctx.moveTo(margem.esquerda, y);
        ctx.lineTo(largura - margem.direita, y);
        ctx.stroke();
        ctx.fillText(valor.toFixed(valor < 10 ? 1 : 0).replace(".0", ""), 8, y + 4);
    }

    for (let i = 0; i < limiteHistorico; i++) {
        const x = margem.esquerda + ((largura - margem.esquerda - margem.direita) / (limiteHistorico - 1)) * i;
        ctx.beginPath();
        ctx.moveTo(x, margem.topo);
        ctx.lineTo(x, altura - margem.baixo);
        ctx.stroke();
    }

    desenharLinha(ctx, historico.map((item) => item.ping), "#1f7ae5", margem, largura, altura, maximo);
    desenharLinha(ctx, historico.map((item) => item.jitter), "#eba900", margem, largura, altura, maximo);
    desenharLinha(ctx, historico.map((item) => item.perda), "#ef4444", margem, largura, altura, maximo);

    if (historico.length > 0) {
        ctx.fillStyle = "rgba(238, 246, 255, 0.86)";
        ctx.font = "12px Arial";
        ctx.fillText(historico[0].hora, margem.esquerda - 22, altura - 10);
        ctx.textAlign = "right";
        ctx.fillText(historico[historico.length - 1].hora, largura - margem.direita, altura - 10);
        ctx.textAlign = "left";
    }
}

function mostrarAplicacoes(aplicacoes) {
    elementos.aplicacoes.innerHTML = "";

    Object.entries(aplicacoes).forEach(([nome, resultado]) => {
        const card = document.createElement("article");
        card.innerHTML = `<span>${nome}</span><strong>${resultado}</strong>`;
        elementos.aplicacoes.appendChild(card);
    });
}

async function atualizarDados() {
    atualizarLabels();

    const parametros = new URLSearchParams({
        host: elementos.host.value,
        atraso: elementos.atraso.value,
        jitter: elementos.jitter.value,
        perda: elementos.perda.value,
    });

    try {
        const resposta = await fetch(`/dados?${parametros.toString()}`);
        const dados = await resposta.json();

        elementos.ping.textContent = `${dados.ping} ms`;
        elementos.jitterAtual.textContent = `${dados.jitter} ms`;
        elementos.perdaAtual.textContent = `${dados.perda}%`;
        elementos.status.textContent = dados.status;
        elementos.status.className = `status ${dados.status.toLowerCase()}`;
        elementos.erro.textContent = dados.erro || "";

        mostrarAplicacoes(dados.aplicacoes);

        historico.push({
            ping: Number(dados.ping),
            jitter: Number(dados.jitter),
            perda: Number(dados.perda),
            hora: new Date().toLocaleTimeString("pt-BR"),
        });

        if (historico.length > limiteHistorico) {
            historico.shift();
        }

        desenharGrafico();
    } catch (erro) {
        elementos.erro.textContent = "Nao foi possivel buscar os dados do servidor.";
    }
}

[elementos.atraso, elementos.jitter, elementos.perda].forEach((controle) => {
    controle.addEventListener("input", atualizarLabels);
});

window.addEventListener("resize", desenharGrafico);

atualizarLabels();
atualizarDados();
setInterval(atualizarDados, 3000);
