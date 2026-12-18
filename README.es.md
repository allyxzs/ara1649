<p align="center"><img src="assets/demo.gif" alt="ARA 1649 demo" width="720"></p>

<p align="center"><img src="assets/logo.svg" alt="ARA 1649 logo" width="120"></p>

# ARA 1649 — Laboratorio de Cinemática Robótica

**Brazo de dos eslabones, cinemática directa e inversa — geometría para tocar, sin conexión.**

[English](README.md) · [Português](README.pt-BR.md) · [Español](README.es.md)

![CI](https://github.com/allyxzs/ara1649/actions/workflows/ci.yml/badge.svg)

## Qué hace

ARA 1649 modela un brazo robótico planar de dos eslabones: cinemática directa (codo y muñeca desde los ángulos), límites de alcance, área del anillo de trabajo, avisos de límite articular y cinemática inversa con soluciones codo arriba y codo abajo para un objetivo.

- Brazo robótico con anillos de alcance; arrastra los deslizadores articulares
- Cinemática inversa: objetivo alcanzable y ambas soluciones de codo
- Interfaz trilingüe EN (por defecto) / PT / ES con preferencia guardada
- CLI + API JSON local, demo sin conexión determinística, cero dependencias

## Interfaz

![ARA 1649](assets/print.png)

## Gráfico generado por el propio código

![chart](assets/grafico.svg)

## Ejecutar localmente

Sin dependencias externas. Solo biblioteca estándar.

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

## Entrada de ejemplo

Datos ficticios y fijos (fecha de referencia 2026-12-18), totalmente sin conexión. Ver [`exemplo/`](exemplo/)

## API local

| Method | Route | Description |
|---|---|---|
| GET | `/api/health` | `{"ok":true,"agente":"ara1649","porta":16490}` |
| GET | `/api/demo` | brazo de la demo determinística |
| POST | `/api/kinematics` | resuelve `{"l1":30,"l2":25,"theta1_deg":40,"theta2_deg":-55,"target":{"x":38,"y":18}}` |

## Pruebas

```bash
make test
make check   # pruebas + diff del gráfico byte a byte + demo + ejemplo
```

## Privacidad

Funciona solo en `127.0.0.1`, sin conexión, sin telemetría, sin CDN y sin nube. Tus datos nunca salen de tu máquina. La interfaz es trilingüe (EN por defecto, PT, ES) con la preferencia guardada en `localStorage`.

## Límites honestos

Solo geometría planar de dos eslabones: sin dinámica, par, colisiones, límites de cable ni comportamiento real de servos. Ángulos/longitudes son tuyos para medir; no sustituye la ingeniería robótica, el análisis de seguridad ni el manual del robot.

## Licencia

MIT © 2026 allyxzs. See [LICENSE](LICENSE).
