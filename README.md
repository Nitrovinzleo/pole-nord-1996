# 🎄 PÔLE NORD 1996 : L'Usine Éteinte

Escape game narratif et exploration RPG 2D top-down (système graphique **Pokémon Rouge & Bleu / Game Boy Color 1996**, zéro univers Pokémon) — satire corporate et humour noir inspirée de l'univers de ***L'Apprenti Père Noël et le flocon magique*** (2013).

## 📖 Pitch

Téléporté dans l'**Usine du Père Noël** à l'arrêt, **Nicolas** découvre que l'explosion démographique mondiale a poussé tous les lutins au burn-out total : ils sont devenus des « légumes » vidés de toute vie. Avec un **chronomètre avant Noël**, Nicolas doit enquêter à travers **8 salles interconnectées** (dialogues 100 % QCM) pour découvrir la vraie cause du mal, affronter le Conseil des Anciens et libérer le **Flocon Magique** afin de rebooster tous les lutins d'un coup pour Noël.

## 🚀 Lancer ou Générer l'Exécutable Windows (`.exe`)

```bash
# Installer les dépendances
npm install

# Lancer les tests automatisés (validation des 8 salles, glace & fusibles)
npm test

# Lancer en mode développement (fenêtre desktop Electron)
npm run dev

# Compiler l'application exécutable autonome Windows (.exe portable)
npm run package:win
```

L'exécutable généré se trouve dans `release/Pole-Nord-1996-Portable.exe`.

## 🎮 Contrôles (100 % Clavier, remappables dans Options)

| Action | Touches par défaut |
| :--- | :--- |
| **Déplacer / Naviguer** | `Z Q S D` ou `↑ ↓ ← →` |
| **Interagir / Valider (Bouton A)** | `Entrée` ou `Espace` |
| **Menu Pause / Retour (Bouton B)** | `Échap` *(+ `Retour arrière`)* |

## 📂 Découpage Modulaire du Projet

- `docs/moodboard/` & [MOODBOARD.md](./MOODBOARD.md) — Planches IA haute qualité & références du film
- [GAME_DESIGN.md](./GAME_DESIGN.md) — Cahier des charges complet des 8 salles, touches & menus
- `electron/` — **Partie 1** : Application desktop Windows + sauvegarde JSON locale
- `public/assets/` — **Partie 2** : 8 décors illustrés haute qualité + 18 sprites & 12 portraits détourés
- `src/engine/` & `src/audio/` — **Parties 2 & 3** : Moteur Canvas 2D, glissade sur glace, clavier remappable & synthétiseur chiptune 8-bit 4 canaux
- `src/ui/` & `src/ai/` — **Partie 4** : Interface Gen 1 (Dialogues QCM, Menu Pause 6 entrées, Options, Puzzles, Chrono, aide Gemini optionnelle)
- `src/data/` — **Partie 5** : Objets, 6 preuves d'enquête et scripts complets des 8 salles + épilogue réveillé
- `tests/` — **Partie 6** : Suite Vitest vérifiant l'accessibilité BFS et la solvabilité de toutes les énigmes
