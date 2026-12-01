# 🎄 PÔLE NORD 1996 : L'Usine Éteinte

Escape game narratif et exploration RPG 2D top-down (style graphique **Pokémon Rouge & Bleu / Game Boy Color 1996**, zéro univers Pokémon) — satire corporate et humour noir inspirée de l'univers de ***L'Apprenti Père Noël et le flocon magique*** (2013).

## 📖 Pitch

Téléporté dans l'**Usine du Père Noël** à l'arrêt, **Nicolas** découvre que l'explosion démographique mondiale a poussé tous les lutins au burn-out total : ils sont devenus des « légumes » vidés de toute vie. Avec un **chronomètre avant Noël**, Nicolas doit enquêter à travers **8 salles interconnectées** (dialogues 100 % QCM) pour découvrir la vraie cause du mal, affronter le Conseil des Anciens et libérer le **Flocon Magique** afin de rebooster tous les lutins d'un coup pour Noël.

## 📂 Documentation & Design

- **[GAME_DESIGN.md](./GAME_DESIGN.md)** — Cahier des charges complet, déroulé détaillé des 8 salles, contrôles 100 % clavier, Menu Pause, options et découpage technique en 6 parties.
- **[MOODBOARD.md](./MOODBOARD.md)** — Direction artistique officielle, planches pixel-art des personnages et référence des décors illustrés.

## 🛠️ Stack Technique Prévue

- **Application exécutable Windows (`.exe`)** : Electron + Vite + React + TypeScript + Canvas 2D (`electron-builder`)
- **Rendu** : Décors pixel-art illustrés haute qualité + sprites et portraits détourés
- **Contrôles** : 100 % clavier remappable (`ZQSD` / Flèches, `Entrée` / `Espace`, `Échap`)
- **Audio** : Synthétiseur chiptune 8-bit 4 canaux (Web Audio API)
- **IA Hybride (optionnelle)** : Dialogues QCM complets hors-ligne + support optionnel Google Gemini API

## 🗺️ Feuille de Route (Découpage en 6 Parties)

- [x] **Design & Pré-production** : Moodboard, casting, déroulé détaillé des 8 salles, touches & menus
- [ ] **Assets finaux** : Décors illustrés haute qualité des 8 salles + planches finales des personnages
- [ ] **Partie 1** : Socle exécutable Electron + React + TypeScript + sauvegarde JSON locale
- [ ] **Partie 2** : Moteur Canvas 2D, décors illustrés & sprites pixel-art détourés
- [ ] **Partie 3** : Déplacements (marche + glissade sur glace), clavier remappable & audio chiptune 8-bit
- [ ] **Partie 4** : Interface RPG Gen 1 (Dialogues QCM, Menu Pause 6 entrées, Options, Puzzles, Chrono)
- [ ] **Partie 5** : Intégration complète des 8 salles & épilogue réveillé
- [ ] **Partie 6** : Tests de progression & packaging exécutable Windows (`.exe`)
