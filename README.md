# Análise e Simulação de Qualidade de Rede

Projeto acadêmico de Redes de Computadores usando Python, Flask, HTML, CSS e JavaScript.

# Participantes do Projeto

- Kauã Gouveia de Carvalho
- Fabricio de Freitas Rivas
- Giancarlo Pereira dos Santos
- Felipe Giron de Castro
- João Pedro de Assunção Rego

## O que o projeto faz

- Mede ping real da máquina usando o comando `ping` do sistema operacional.
- Calcula uma estimativa simples de jitter pela variação entre respostas do ping.
- Lê a perda de pacotes informada pelo próprio ping.
- Mostra um dashboard local com gráfico.
- Interpreta o impacto da rede em jogos, streaming, videochamada, navegação e email.
- Permite simular atraso, jitter e perda para demonstrar degradação da rede.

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

## Observação importante

A simulação não altera a rede real do computador. Ela soma valores artificiais às métricas medidas para demonstrar, de forma didática, como atraso, jitter e perda afetam aplicações diferentes.
