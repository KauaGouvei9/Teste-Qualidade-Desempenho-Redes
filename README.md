# Análise e Simulação de Qualidade de Rede

Projeto acadêmico de Redes de Computadores usando Python, Flask, HTML, CSS e JavaScript.

---

# Participantes do Projeto

- Kauã Gouveia de Carvalho
- Fabricio de Freitas Rivas
- Giancarlo Pereira dos Santos
- Felipe Giron de Castro
- João Pedro de Assunção Rego

---

## Demonstração

### Terminal GET


![Terminal](assets/terminal-GET.png)

---

### Vídeo de Demonstração

📹 [Assistir vídeo do projeto via youtube] https://youtu.be/up2q02V3A3Y 

---

## O que o projeto faz

- Mede ping real da máquina usando o comando `ping` do sistema operacional;
- Calcula uma estimativa simples de jitter pela variação entre respostas do ping;
- Lê a perda de pacotes informada pelo próprio ping;
- Mostra um dashboard local com gráfico;
- Interpreta o impacto da rede em:
  - Jogos;
  - Streaming;
  - Videochamada;
  - Navegação;
  - E-mail;
- Permite simular atraso, jitter e perda para demonstrar degradação da rede.

---

## Como executar

Instale as dependências:

```bash
pip install -r requirements.txt
```

Execute:

```bash
python app.py
```

Abra no navegador:

```text
http://127.0.0.1:5000
```

---

## Estrutura do Projeto

```plaintext
projeto/

app.py

templates/
└── index.html

static/
├── style.css
└── script.js

assets/
├── dashboard.png
└── demonstracao.mp4
```

---

## Tecnologias Utilizadas

### Backend
- Python
- Flask
- Socket
- Threading
- PythonPing

### Frontend
- HTML
- CSS
- JavaScript
- Chart.js

---

## Observação Importante

A simulação não altera a rede real do computador.

Ela soma valores artificiais às métricas medidas para demonstrar, de forma didática, como atraso, jitter e perda afetam aplicações diferentes.

---

## Licença

Este projeto utiliza a licença MIT.

Consulte o arquivo `LICENSE`.