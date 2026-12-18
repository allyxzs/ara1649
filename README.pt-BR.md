<p align="center"><img src="assets/demo.gif" alt="ARA 1649 demo" width="720"></p>

<p align="center"><img src="assets/logo.svg" alt="ARA 1649 logo" width="120"></p>

# ARA 1649 — Laboratório de Cinemática Robótica

**Braço de dois elos, cinemática direta e inversa — geometria para cutucar, offline.**

[English](README.md) · [Português](README.pt-BR.md) · [Español](README.es.md)

![CI](https://github.com/allyxzs/ara1649/actions/workflows/ci.yml/badge.svg)

## O que faz

O ARA 1649 modela um braço robótico planar de dois elos: cinemática direta (cotovelo e pulso a partir dos ângulos), limites de alcance, área do anel de trabalho, avisos de limite de junta e cinemática inversa com soluções cotovelo para cima e para baixo para um alvo.

- Braço robótico com anéis de alcance; arraste os sliders das juntas
- Cinemática inversa: alvo alcançável e as duas soluções de cotovelo
- Interface trilíngue EN (padrão) / PT / ES com preferência salva
- CLI + API JSON local, demo offline determinística, zero dependências

## Interface

![ARA 1649](assets/print.png)

## Gráfico gerado pelo próprio código

![chart](assets/grafico.svg)

## Rodar localmente

Sem dependências externas. Só biblioteca padrão.

```bash
./bin/ara1649 demo
./bin/ara1649 analyze exemplo/braco.json
./bin/ara1649 grafico assets/grafico.svg
./bin/ara1649 serve   # http://127.0.0.1:16490
make check
```

## Demo determinística

```text
ARA 1649 — Robotics Kinematics Lab (demo, 2026-12-18)
links 30 + 25 cm · theta1 40° theta2 -55°
elbow (22.98, 19.28) · wrist (47.13, 12.81) · reach 55.00 cm
target (38, 18): reachable · elbow-down theta1 -10.58° theta2 80.68°
```

## Entrada de exemplo

Dados fictícios e fixos (data de referência 2026-12-18), totalmente offline. Veja [`exemplo/`](exemplo/)

## API local

| Method | Route | Description |
|---|---|---|
| GET | `/api/health` | `{"ok":true,"agente":"ara1649","porta":16490}` |
| GET | `/api/demo` | braço da demo determinística |
| POST | `/api/kinematics` | resolve `{"l1":30,"l2":25,"theta1_deg":40,"theta2_deg":-55,"target":{"x":38,"y":18}}` |

## Testes

```bash
make test
make check   # testes + diff do gráfico byte a byte + demo + exemplo
```

## Privacidade

Roda só em `127.0.0.1`, offline, sem telemetria, sem CDN e sem nuvem. Seus dados nunca saem da sua máquina. A interface é trilíngue (EN padrão, PT, ES) com a preferência salva em `localStorage`.

## Limites honestos

Só geometria planar de dois elos: sem dinâmica, torque, colisões, limites de cabo ou comportamento real de servos. Ângulos/comprimentos são seus para medir; não substitui engenharia robótica, análise de segurança nem o manual do robô.

## Licença

MIT © 2026 allyxzs. See [LICENSE](LICENSE).
