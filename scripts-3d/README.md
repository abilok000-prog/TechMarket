# 3D модельдердің бастапқы коды (Sculta)

`сас/models/*.glb` файлдары осы `.sculta` скрипттерінен жасалған.
Қозғалтқыш: [Sculta](https://github.com/wrong-nebula/sculta) — pure-Rust headless 3D engine (GPL-3.0).
Sculta коды бұл репозиторийге **қосылмаған**, тек нәтиже `.glb` файлдары бар.

## Қайта жинау

```bash
# Sculta орнату (WASM, кросс-платформа)
npx -y sculta-3d eval --strict --out ../сас/models/phone.glb phone.sculta
```

Барлығын бірден:

```bash
for f in phone camera tv watch headset; do
  npx -y sculta-3d eval --strict --out "../сас/models/$f.glb" "$f.sculta"
done
```

4 көріністі алдын ала қарау суретін қосу үшін `--render out.png` жалауын қосыңыз.

## Қай модель қай тауарға тиесілі

| Скрипт | Модель | Тауар (id) |
|---|---|---|
| `phone.sculta` | `phone.glb` | iPhone 17 Pro (1) |
| `camera.sculta` | `camera.glb` | Sony Alpha A7 V (7) |
| `tv.sculta` | `tv.glb` | Samsung QLED 65" Q90D (11) |
| `headset.sculta` | `headset.glb` | Apple Vision Pro 2 (14) |
| `watch.sculta` | `watch.glb` | Apple Watch Ultra 3 (16) |

Модельдер — нақты өнімдердің **стилизацияланған ұқсатуы**, өндірушінің CAD деректері емес.
Өлшемдері шамамен нақты (мм), бірақ дәл көшірме емес.

## Сайттағы көрермен

- `сас/viewer.js` — Three.js + OrbitControls модулі
- `сас/vendor/three/` — Three.js r169 жергілікті көшірмесі (MIT), интернетсіз жұмыс істейді
- Карточкадағы `◈ 3D` түймесі `openViewer3D(id)` шақырады
