# 🎄 Cahier des Charges & Suivi — « PÔLE NORD 1996 : L'Usine Éteinte »

> **Titre du jeu** : **PÔLE NORD 1996 : L'Usine Éteinte**
> **Repo GitHub** : `https://github.com/Nitrovinzleo/pole-nord-1996.git` *(ne rien initialiser/pousser tant que le moodboard et le script/déroulé complet ne sont pas finalisés ; ensuite, découper le projet proprement par parties/modules)*
> Document vivant mis à jour au fil de nos échanges. Toutes tes consignes et décisions y sont consignées.

---

## 1. Concept Général

- **Genre** : Escape game narratif & exploration RPG 2D en vue de dessus.
- **Format / Durée** : Aventure longue multi-zones (30 à 60 minutes) avec **sauvegarde de progression**.
- **Histoire / Prémisse** :
  - Tu es téléporté dans **l'Usine du Père Noël**, qui ne fonctionne plus.
  - À cause de l'explosion de la population mondiale, les lutins ont été **surexploités jusqu'au burn-out et à la dépression profonde**.
  - Ils sont devenus des **« légumes »** (au sens figuré : vidés de toute vie, apathiques, catatoniques — *pas* des légumes alimentaires).
- **Objectif final & Règle de réveil** :
  - **Chronomètre avant Noël** : Un compte à rebours d'une journée avant Noël (`24h` en temps de jeu / chrono affiché en permanence) met la pression sur toute la partie.
  - **Lutins malades jusqu'au dénouement** : Tous les lutins de l'usine restent apathiques / en état de « légumes » pendant toute l'enquête, jusqu'à ce que Nicolas **trouve la vraie solution finale tout seul** (en Salle 8). À ce moment-là, tous les lutins sont **reboostés d'un coup en énergie pour Noël**, l'usine redémarre et le portail de sortie se réactive.
- **Ton & Ambiance** : **Satire & humour noir** — décalage entre la féerie de Noël et l'enfer corporate / burn-out, drôle et un peu grinçant.
- **Méthode de travail** : Co-création étape par étape — on commence par le **moodboard**, puis on crée **toutes les salles ensemble une par une**.

---

## 2. Direction Artistique & Moteur Graphique

- **Référence visuelle (EXIGENCE FERME)** :
  - Les **8 salles** doivent impérativement être rendues avec de **vrais décors pixel-art illustrés haute qualité** au niveau exact de `docs/moodboard/ref-decors-salles.jpg` (zéro rendu géométrique simpliste en rectangles plats).
  - Architecture graphique : **fonds de salles illustrés haute résolution pixel-art (`assets/rooms/room1.png` → `room8.png`)** + couche de collisions/zones interactives en grille 16×16 + **sprites et portraits détourés haute qualité (`assets/sprites/`)** posés par-dessus.
  - **Zéro référence ni thème Pokémon** dans l'histoire ou les personnages — uniquement la grammaire RPG rétro (vue top-down, boîtes de dialogue double bordure, curseur `▶`).
- **Moodboard** : Validé sur la direction globale, avec **personnalisation du personnage principal** d'après l'image de référence fournie (`docs/moodboard/ref-heros-nicolas.jpg`) — voir `MOODBOARD.md` et `docs/moodboard/`.
  - **Apparence exacte du héros (Nicolas)** : jeune garçon aux cheveux bruns en bataille, grands yeux expressifs, manteau de Père Noël rouge **trop grand pour lui** à larges bordures de fourrure blanche (col, manches, bas), écharpe/col vert, grosse ceinture marron à boucle carrée dorée, bonnet de Père Noël rouge à pompon blanc, pantalon bleu et bottes bleu ciel.
  - **Apparence exacte des Lutins** (`docs/moodboard/ref-lutins.jpg`) : peau vert-gris sauge, large tête ovale à grandes oreilles pointues, bonnet rayé rouge et blanc recourbé, chemise blanche et salopette bordeaux à bretelles. Déclinés en **état « légume » / burn-out** (cernes noirs, paupières tombantes, regard vide, bonnet avachi) et **état reboosté** (grands yeux pétillants, grand sourire).
  - **Apparence exacte du Chef des Lutins (Edgar)** (`docs/moodboard/ref-chef-lutins.jpg`) : peau vert-gris sauge, grandes oreilles pointues, haut bonnet conique pointu rayé rouge et blanc à pompon blanc, grosses lunettes rondes noires, petite barbiche blanche en spirale au menton, chemise blanche et salopette rouge.
  - **Apparence exacte de Monsieur Noël** (`docs/moodboard/ref-monsieur-noel.jpg`) : énorme barbe blanche bombée, gigantesques moustaches pointues en ailes d'oiseau, gros nez rond, petits yeux doux, bonnet rouge penché à bordure crème.
  - **Apparence exacte de Randolf** (`docs/moodboard/ref-randolf-1.jpg` & `ref-randolf-2.jpg`) : immense museau blanc à deux grosses narines ovales, front caramel étroit à petits yeux rapprochés et touffe brune, gigantesques bois marron garnis d'ampoules de guirlande multicolores lumineuses, sacoche verte et écharpe rouge.
  - **Apparence exacte de Rufus** (`docs/moodboard/ref-rufus.jpg`) : petit ours polaire blanc-lavande avec petite touffe sur la tête, gros nez rose brillant, grand sourire et énorme nœud de ruban rose vif autour du cou.
  - `05-heros-nicolas-sheet.jpg` (planche dédiée du héros fidèle à la référence)
  - `06-lutins-sheet.jpg` (planche dédiée des lutins fidèle à la référence — état « légume » & reboosté)
  - `07-chef-lutins-sheet.png` (planche dédiée du Chef des Lutins fidèle à la référence)
  - `08-autres-pnj-sheet.png` (planche dédiée : Monsieur Noël, Solange Folichon, Père Noël victorien, Randolf, Tim-Tim, Rufus)
  - `09-mockup-final-unifie.png` (maquette finale unifiée en jeu réunissant tous les personnages canoniques, HUD Chrono et dialogue QCM)

---

## 3. Univers & Personnages

- **Source d'inspiration des personnages** : Le film d'animation ***L'Apprenti Père Noël et le flocon magique*** (2013, Luc Vinciguerra).
- **Casting principal du film (adapté à l'usine en burn-out)** :
  - **Nicolas** : Le jeune apprenti devenu le nouveau Père Noël (dans le film, frappé par la « grande-personnelose » — ici, dépassé par la crise démographique de l'usine).
  - **Monsieur Noël** : L'ancien Père Noël / figure du Conseil des anciens.
  - **Le Père Noël victorien** : Membre strict et autoritaire du Conseil des anciens.
  - **Solange Folichon** : L'assistante dévouée du Père Noël (submergée par la paperasse et les réclamations).
  - **Edgar** : Le chef des lutins à lunettes qui dirige la fabrique de jouets (épuisé entre les objectifs impossibles et ses équipes catatoniques).
  - **Randolf** : Le renne du Père Noël aux bois lumineux.
  - **Tim-Tim** : Le jeune garçon inuit, ami de Nicolas.
  - **Rufus** : Le petit ours polaire.
  - **Monsieur Rassi, Contrario, Ronchon** (et la troupe des lutins anonymes devenus « légumes ») : Figures secondaires et lutins clés à réveiller dans les ateliers.
  - *(Les rôles précis et dialogues QCM de chaque personnage seront définis ensemble salle par salle.)*

---

## 4. Mécaniques de Gameplay, IA & Stack Technique Validée

- **Dialogues PNJ** : **Uniquement sous forme de QCM** (choix multiples dans la boîte de dialogue rétro, pas de saisie texte libre).
- **Dimension « Full IA » (Mode Hybride validé)** :
  - Dialogues QCM principaux, énigmes et progression écrits ensemble (100 % jouable hors-ligne / sans clé).
  - **API Gemini optionnelle** (clé configurable dans les paramètres du jeu) pour générer des **indices adaptatifs** si le joueur bloque et des **répliques bonus dynamiques** des lutins.
- **Stack Technique & Distribution (validée)** :
  - **Application exécutable desktop Windows (`.exe`)** via **Electron + Vite + React + TypeScript + Canvas 2D** (empaquetée avec `electron-builder`).
  - **Audio** : Musique & bruitages chiptune 8-bit générés via Web Audio API.
  - **Sauvegarde** : Fichiers JSON locaux gérés nativement (progression multi-zones, inventaire, état de réveil de chaque salle/lutin).
  - **Contrôles, Menu Pause & Paramètres** : **À définir ensemble** dans une étape dédiée après la conception des 8 salles (mapping des touches, options du menu Pause, inventaire, carnet, audio, clé Gemini, sauvegarde).
- **Méthode de construction (validée)** :
  1. Définir ensemble la liste exacte et l'architecture des salles.
  2. Rédiger le **design détaillé de toutes les salles une par une** dans ce document (`GAME_DESIGN.md`).
  3. Valider ensemble **les touches, le menu Pause, l'inventaire et les paramètres**.
  4. Développer ensuite le moteur exécutable et intégrer toutes les salles validées.

---

## 5. État du Cadrage

- [x] Titre du jeu & nom du repo : **PÔLE NORD 1996 : L'Usine Éteinte** (`pole-nord-1996`)
- [x] Moodboard, palettes Super Game Boy et design exact du héros **Nicolas** validés
- [x] Mode IA : **Hybride** (QCM écrits ensemble + API Gemini optionnelle)
- [x] Stack & Distribution : **Electron + React + TypeScript + Canvas 2D** compilé en `.exe` Windows
- [x] Méthode : Design complet de toutes les salles d'abord dans `GAME_DESIGN.md`, puis code complet
- [x] Liste exacte et architecture des salles validées (8 salles en parcours progressif avec retour arrière libre)
- [x] Design détaillé des 8 salles terminé (Salles 1 à 8)
- [x] Touches, Menu Pause, Paramètres et Chronomètre validés
- [x] Assets IA haute qualité générés et détourés (8 décors illustrés + 18 sprites + 12 portraits PNG transparents)
- [x] Développement complet des 6 parties + tests Vitest + exécutable Windows (`.exe`) + push découpé sur GitHub (`pole-nord-1996`)

---

## 6. Architecture & Méga-Carte Interconnectée façon Among Us (`84 × 72` tuiles)

**Structure validée (v2 — Méga-Carte Among Us)** : **Une seule immense usine interconnectée sans coupure** avec **caméra scrollable qui suit Nicolas**, **8 zones aux formes et tailles radicalement différentes** (Octogone, Aile panoramique en L, Aile verticale en T, Labyrinthe RH, Clinique arrondie, Hangar panoramique géant, Clairière polaire organique, Réacteur octogonal du Flocon) reliées par de **vrais couloirs avec portes blindées physiques** (Nord, Sud, Est, Ouest) + **Carte Blueprint interactive (touche `M`)** affichant la position en direct de Nicolas et l'état des portes !

```
[Salle 1 : Hall & Portail Gelé]
        │
        ▼
[Salle 2 : Chaîne de Montage / Atelier Jouets]
        │
        ▼
[Salle 3 : Salle de Pause & Dortoir des Lutins]
        │
        ▼
[Salle 4 : Bureaux RH & Archives des 8 Milliards de Lettres]
        │
        ▼
[Salle 5 : Salle de Décompression Corporate / Infirmerie]
        │
        ▼
[Salle 6 : Hangar des Traîneaux & Écurie de Randolf]
        │
        ▼
[Salle 7 : Quai Polaire Extérieur]
        │
        ▼
[Salle 8 : Salle du Conseil des Anciens & Cœur du Flocon Magique]
```

### Fiches détaillées salle par salle

#### Salle 1 — Le Hall d'Arrivée & le Portail Gelé ✅
- **Palette Super Game Boy** : Bleu glacial (`#F0F8FF` · `#A8D4F0` · `#4A7BA7` · `#101E2E`).
- **Contexte d'ouverture** : Nicolas est téléporté sur la dalle du Portail Gelé au centre du Hall. Le portail s'éteint sur un écran d'erreur (`POPULATION MONDIALE > QUOTA LUTINS`). Au-dessus, le **Chronomètre avant Noël** (compte à rebours d'une journée) s'enclenche.
- **Décors & points d'intérêt interactifs** :
  - **Dalle du Portail Gelé** (centre) : bloqué tant que la solution finale n'a pas été trouvée pour rebooster les lutins.
  - **Chronomètre géant avant Noël** (mur nord) : rappelle le temps restant avant la tournée.
  - **Compteur de population mondiale** : affiche `8 MILLIARDS D'ENFANTS` avec le **`8`** qui clignote.
  - **Tableau corporate** : `JOURS SANS BURN-OUT : 000` (chiffre **`0`**).
  - **Pointeuse murale grippée** : bloquée sur `04:00` — heure du premier shift (chiffre **`4`**).
  - **Note RH au sol** : donne la clé d'ordre des 4 chiffres du digicode (`Population → Jours sereins → Heure du shift → Dose de café du guichet`).
  - **Porte blindée Nord (vers Salle 2)** : digicode à 4 chiffres (`8049`).
- **PNJ présent** :
  - **Monsieur Rassi** (au guichet d'accueil) : premier lutin « légume » affalé devant son terminal.
  - **Dialogue QCM** : Si Nicolas lui parle de travail ou de productivité, Rassi gémit et se renferme ; si Nicolas choisit les options empathiques / absurdes sur la fatigue et le café froid, Rassi lâche involontairement le 4e chiffre (**`9`** — *« Neuf tasses de café froid… c'est tout ce qui me reste… laissez-moi végéter… »*).
- **Condition de sortie** : Saisir le code **`8049`** sur le digicode pour ouvrir la porte vers la **Salle 2 (Chaîne de Montage / Atelier Jouets)**.

---

#### Salle 2 — La Chaîne de Montage / Atelier Jouets ✅
- **Palette Super Game Boy** : Rouge délavé & gris industriel (`#F4EFEA` · `#C27B74` · `#7A3A3A` · `#1E1818`).
- **Ambiance** : Tapis roulants figés chargés de jouets en bois inachevés, caisses éventrées, engrenages arrêtés et affiches de productivité agressives.
- **PNJ présents** :
  - **Edgar** (Chef des lutins à lunettes) : survolté et dans le déni absolu, court entre les tapis en prétendant que « tout tourne parfaitement » et que ses équipes font de « simples micro-siestes optimisées ».
  - **Ronchon** + 3 lutins ouvriers en état de **« légumes »** affalés sur les établis.
- **Indice clé vers la solution finale (Diagnostic #1)** :
  - **Rapport de Production « Quotas 1996 »** (trouvé sur l'imprimante saturée) : prouve que les jouets sont devenus **sans âme** depuis l'imposition des quotas horaires inhumains (suppression du temps de création, cadence infernale).
- **Énigme principale** :
  - Collecter les **preuves dans l'atelier** (le Rapport de Production + un Jouet sans visage sur le tapis + le murmure QCM de Ronchon) puis réussir un **dialogue QCM stratégique en 3 étapes avec Edgar** pour fissurer son déni.
  - Déstabilisé, Edgar lâche le code de son **casier de chef** contenant la **Clé de la Salle de Pause / Dortoir**.
- **Condition de sortie** : Ouvrir le casier d'Edgar, récupérer la clé et déverrouiller la porte vers la **Salle 3 (Salle de Pause & Dortoir des Lutins)**.

---

#### Salle 3 — La Salle de Pause & Dortoir des Lutins ✅
- **Palette Super Game Boy** : Vert LCD Game Boy 1996 (`#E0F8D0` · `#88C070` · `#346856` · `#081820`).
- **Ambiance** : Lits superposés alignés, flaques de café froid, affiches corporate absurdes (« LE SOMMEIL EST UN CONCURRENT », « SOURIEZ OU RECOMPTONS VOS HEURES »), machine à café éventrée.
- **PNJ présents** :
  - **Contrario** : lutin-légume allongé sur un lit superposé qui, même vidé de son énergie, répond **systématiquement l'inverse de la vérité** dans ses dialogues QCM.
  - 3 lutins catatoniques affalés autour de la table et de la machine à café HS.
- **Indice clé vers la solution finale (Diagnostic #2)** :
  - **Vieille photo de l'époque de Monsieur Noël** (cachée derrière une affiche corporate) : montre les lutins rayonnants, travaillant à un rythme humain avec de vraies pauses et des rires.
- **Énigme principale** :
  - Décoder les **réponses inversées de Contrario en QCM** pour localiser les 3 pièces cachées dans le dortoir (**Filtre propre**, **Thermos d'eau chaude**, **Grain de café secret**).
  - Réparer et relancer la **machine à café** : le broyeur recrache le **Badge RH** coincé à l'intérieur.
- **Condition de sortie** : Passer le **Badge RH** sur le lecteur pour ouvrir la porte vers la **Salle 4 (Bureaux RH & Archives des 8 Milliards de Lettres)**.

---

#### Salle 4 — Les Bureaux RH & Archives des 8 Milliards de Lettres ✅
- **Palette Super Game Boy** : Gris administratif & bleu froid (`#F2F5F8` · `#B4C2D0` · `#52647A` · `#141A24`).
- **Ambiance** : Montagnes de sacs de lettres d'enfants empilés jusqu'au plafond, classeurs métalliques en rangées labyrinthiques, photocopieuse en bourrage papier, guichets RH déserts.
- **PNJ présent** :
  - **Solange Folichon** : retranchée derrière un fortin de classeurs et d'arrêts maladie, elle répond en jargon RH robotique (*« Votre demande de détresse émotionnelle a été classée en priorité P4 »*) jusqu'à ce que Nicolas choisisse les bonnes questions QCM pour lui faire lâcher les accès aux dossiers secrets.
- **Indice clé vers la solution finale (Diagnostic #3)** :
  - **Dossier médical secret** : révèle que les lutins n'ont aucune maladie physique — leur réserve de **magie de Noël** s'est vidée à force de produire à la chaîne sans **jamais voir la joie des enfants**.
- **Énigme principale** :
  - Fouiller les **4 classeurs d'archives** (trouver l'année du dépassement démographique + croiser 3 dossiers d'arrêts maladie de Monsieur Rassi, Ronchon et Contrario) + questionner Solange en QCM pour déduire le **mot de passe du PC RH**.
  - Saisir le mot de passe sur le terminal RH débloque le Dossier médical secret et ouvre le sas vers l'Infirmerie.
- **Condition de sortie** : Déverrouiller le sas depuis le PC RH pour accéder à la **Salle 5 (Salle de Décompression Corporate / Infirmerie)**.

---

#### Salle 5 — La Salle de Décompression Corporate / Infirmerie ✅
- **Palette Super Game Boy** : Clinique rétro / menthe pâle & rose délavé (`#F8FBF8` · `#B8DCC8` · `#A65E6E` · `#182022`).
- **Ambiance** : **Parodie d'un Centre Pokémon version corporate** — comptoir arrondi clinique, « Machine de Soin Corporate » en panne qui tente de soigner la dépression à coups de slogans motivants (*« Recharge de productivité : 0% ! Retour au poste ! »*) avec un faux jingle 8-bit raté, et 4 lutins-légumes allongés sur des brancards.
- **PNJ présents** :
  - 4 lutins patients catatoniques sur les brancards (chacun présente un symptôme distinct à examiner en QCM : regard vide, bonnet mou, tasse glacée, soupir infini).
- **Indice / Objet clé vers la solution finale (Diagnostic #4)** :
  - **Le « Thermomètre à Magie »** (récupéré sur le comptoir médical) : prouve que les lutins réagissent encore à **une seule fréquence — le rire authentique et l'éclat du Flocon Magique**.
- **Énigme principale** :
  - **Décoder l'ordonnance illisible du médecin de l'usine** (affichée sur le tableau médical) en associant les **4 symboles griffonnés aux 4 symptômes** observés sur les lutins patients pour déduire le code d'accès du sas vers le Hangar.
- **Condition de sortie** : Composer le code décodé sur le panneau du sas pour entrer dans la **Salle 6 (Hangar des Traîneaux & Écurie de Randolf)**.

---

#### Salle 6 — Le Hangar des Traîneaux & Écurie de Randolf ✅
- **Palette Super Game Boy** : Bleu nuit industriel & or électrique (`#F4F6FA` · `#7E98C4` · `#304068` · `#0E1220`).
- **Ambiance** : Grand hangar sombre, traîneau géant à l'arrêt sous une bâche, rangées de harnais et néons grésillants.
- **PNJ présent** :
  - **Randolf** (le renne aux bois lumineux) : branché de force sur un **vélo-générateur corporate** par la Direction pour alimenter l'éclairage du hangar. Nicolas doit d'abord le débrancher puis le rassurer dans un dialogue QCM (ses mimiques et grognements traduits en choix multiples).
- **Indice clé vers la solution finale (Diagnostic #5)** :
  - **L'Ancienne Carte de Vol de Monsieur Noël** (cachée sous le siège du traîneau, indiquée par Randolf une fois libéré) : prouve que **la magie du Flocon suffit à alléger la charge de toute la planète sans jamais épuiser les lutins**.
- **Énigme principale** :
  - En libérant Randolf du vélo-générateur, le secteur passe en panne de courant : Nicolas doit résoudre un **tableau électrique de fusibles ON/OFF** (5 interrupteurs couplés à équilibrer selon le schéma mural) pour alimenter le dégivrage et ouvrir la grande porte de garage.
- **Condition de sortie** : Rééquilibrer le tableau de fusibles pour dégeler la porte vers la **Salle 7 (Quai Polaire Extérieur)**.

---

#### Salle 7 — Le Quai Polaire Extérieur ✅
- **Palette Super Game Boy** : Blanc neige, indigo nocturne & aurore boréale (`#F4FAFF` · `#86C8E8` · `#2C4474` · `#0A1024`).
- **Ambiance** : Contraste total avec l'usine étouffante — bol d'air polaire sous la neige qui tombe en pixels, igloo, bonhomme de neige et aurores boréales animées.
- **PNJ présents** :
  - **Tim-Tim** (le jeune garçon inuit) et **Rufus** (le petit ours polaire) : jouent ensemble dans la neige et redonnent à Nicolas la fraîcheur de l'insouciance.
- **Objet clé vers la solution finale (Diagnostic #6)** :
  - **Boule à Neige « Éclat de Rire d'Enfant »** (confiée par Tim-Tim & Rufus après le dialogue QCM) : vibre **exactement sur la fréquence magique** détectée par le Thermomètre à Magie de la Salle 5.
- **Énigme principale** :
  - **Puzzle de glissade sur glace** (clin d'œil culte aux grottes de glace rétro : glisser d'obstacle en obstacle jusqu'à l'îlot central) pour récupérer la **Clé du Monte-Charge privé**, puis dialogue QCM avec Tim-Tim & Rufus.
- **Condition de sortie** : Insérer la clé dans le monte-charge extérieur pour monter directement à la **Salle 8 (Salle du Conseil des Anciens & Cœur du Flocon Magique)**.

---

#### Salle 8 — La Salle du Conseil des Anciens & le Cœur du Flocon Magique ✅
- **Palette Super Game Boy** : Cramoisi profond & or glacé (`#F8F4E8` · `#D6A856` · `#8A1C24` · `#1A080C`) — s'illumine en **Or chaleureux & Rouge Noël** après le dénouement.
- **Ambiance** : Bureau de Direction corporate grandiloquent (graphiques de KPI au mur, classeurs géants, grande table du Conseil) et au centre le **cylindre de verre blindé renfermant le Flocon Magique gelé**.
- **PNJ présents** :
  - **Le Père Noël victorien** : bloque l'accès au Flocon Magique et soumet Nicolas à un **QCM piège sur le « Règlement de Noël 1896 »**.
  - **Monsieur Noël** : écoute le débat, rongé par le doute, et bascule du côté de Nicolas face aux preuves et à la Boule à Neige.
- **Énigme finale en 2 actes** :
  1. **Confrontation QCM** : Retourner le « Règlement de Noël 1896 » contre le Père Noël victorien en utilisant les preuves des Salles 2 à 6, puis **secouer la Boule à Neige « Éclat de Rire d'Enfant »** au moment clé : le rire cristallin déstabilise le Père Noël victorien et réveille le sourire de Monsieur Noël, qui ouvre l'accès au cylindre.
  2. **Libération du Flocon** : Combiner la **Boule à Neige « Éclat de Rire »** et le **Thermomètre à Magie** devant la cloche de verre pour **briser le verre par résonance sonore**, puis sélectionner la **nouvelle règle de l'usine** sur le terminal de direction (fin des quotas inhumains, rythme humain, pauses et magie partagée).
- **Grand Déclencheur & Épilogue jouable** :
  - Une **onde de choc magique** traverse toute l'usine : **tous les lutins sont reboostés d'un coup en énergie pour Noël** !
  - Les palettes de toutes les salles s'illuminent, la musique 8-bit passe en **thème de Noël joyeux**, et Nicolas peut **retraverser librement les salles (8 → 1)** pour voir tous les lutins transformés (grands yeux pétillants, portraits souriants, dialogues joyeux : Edgar soulagé, Solange libérée, Contrario qui dit enfin la vérité, Randolf lumineux, Monsieur Rassi plein d'énergie) jusqu'au **Portail de Retour réactivé en Salle 1**.
  - Passage du Portail → **Écran de victoire & bilan** (temps restant sur le chrono avant Noël, score QCM, rang final).

---

## 7. Contrôles, Menu Pause, Paramètres & Sauvegarde ✅

### 7.1 Contrôles — 100 % Clavier (sans souris, remappables dans Options)
| Action | Touches par défaut | Rôle en jeu |
| :--- | :--- | :--- |
| **Haut / Bas / Gauche / Droite** | `Z / S / Q / D` et `↑ / ↓ / ← / →` | Déplacer Nicolas case par case, naviguer dans les QCM et menus |
| **Bouton A (Interagir / Valider)** | `Entrée` ou `Espace` | Parler aux PNJ, examiner un objet, valider un choix QCM / menu, faire défiler le texte |
| **Bouton B / START (Pause / Retour)** | `Échap` *(+ `Retour arrière` en sous-menu)* | Ouvrir/fermer le Menu Pause, revenir en arrière dans un sous-menu |

### 7.2 Menu Pause Rétro (6 entrées — panneau vertical à droite, façon Pokémon Rouge & Bleu)
1. **SAC** : Liste des objets ramassés (examiner, utiliser sur un décor/énigme).
2. **CARNET** : Récapitulatif des indices et preuves récoltées au fil des 8 salles.
3. **PLAN** : Carte schématique des 8 salles (position actuelle, salles débloquées/verrouillées, statut éteint vs reboosté).
4. **SAUVER** : Sauvegarde locale native en JSON sur le disque (avec message rétro de confirmation).
5. **OPTIONS** : Accès au menu Paramètres.
6. **QUITTER** : Retour à l'écran titre ou fermeture de l'application (avec confirmation).

### 7.3 Menu Paramètres (Options)
- **Audio** : Volume Musique 8-bit (`0–100%`), Volume Bruitages SFX (`0–100%`), bascule **Muet**.
- **Vitesse du texte** : `LENT` / `NORMAL` / `RAPIDE` (façon cartouche Game Boy).
- **Chronomètre avant Noël** : Compte à rebours réel (60 minutes avant la tournée de Noël) + bascule **Mode Détente** (désactive le Game Over si le chrono atteint `00:00`).
- **Remapping clavier** : Personnalisation de toutes les touches directionnelles, Bouton A et Bouton B/Pause (avec réinitialisation par défaut).

### 7.4 Intégration IA Hybride (Optionnelle)
- Le jeu est **100 % complet, jouable et solvable hors-ligne** grâce aux QCM et scripts conçus ensemble.
- Un module optionnel **Google Gemini API** (configurable via variable d'environnement `GEMINI_API_KEY` ou fichier de config local) peut enrichir les indices contextuels et répliques bonus des lutins sans jamais bloquer la partie.

---

## 8. Découpage Modulaire du Projet (`pole-nord-1996`)

Structure prévue du dépôt `https://github.com/Nitrovinzleo/pole-nord-1996.git`, découpée en **6 parties propres** :

```
pole-nord-1996/
├── docs/
│   ├── GAME_DESIGN.md               # Cahier des charges complet
│   ├── MOODBOARD.md                 # Moodboard officiel
│   └── moodboard/                   # Planches pixel-art & références
├── electron/                        # [Partie 1] App Desktop Windows (.exe)
│   ├── main.ts                      # Fenêtre Electron + cycle de vie
│   ├── preload.ts                   # Bridge IPC sécurisé
│   └── saveStore.ts                 # Sauvegarde JSON locale (userData)
├── src/
│   ├── engine/                      # [Partie 2 & 3] Moteur RPG Gen 1
│   │   ├── types.ts                 # Types salles, tuiles, PNJ, QCM, état jeu
│   │   ├── palettes.ts              # 8 palettes Super Game Boy (burn-out & illuminées)
│   │   ├── sprites.ts               # Sprites pixel-art (Nicolas, Lutins, Edgar, Solange, Randolf, Tim-Tim, Rufus, M. Noël, Victorien)
│   │   ├── renderer.ts              # Rendu Canvas 2D grille 16×16 + neige + effets onde magique
│   │   ├── movement.ts              # Marche case-par-case + glissade sur glace (Salle 7)
│   │   └── input.ts                 # Clavier 100 % remappable
│   ├── audio/                       # [Partie 3] Synthétiseur Chiptune 8-Bit
│   │   └── chiptune.ts              # Web Audio 4 canaux (thème burn-out vs Noël joyeux + SFX)
│   ├── data/                        # [Partie 5] Scénario & Contenu des 8 Salles
│   │   ├── items.ts                 # Objets d'inventaire & preuves du Carnet
│   │   └── rooms/
│   │       ├── room1_hall.ts        # Salle 1 : Hall & Portail Gelé (M. Rassi, code 8049)
│   │       ├── room2_atelier.ts     # Salle 2 : Atelier Jouets (Edgar, Ronchon, QCM)
│   │       ├── room3_dortoir.ts     # Salle 3 : Pause & Dortoir (Contrario inversé, café)
│   │       ├── room4_rh.ts          # Salle 4 : Bureaux RH (Solange, 4 classeurs, PC)
│   │       ├── room5_infirmerie.ts  # Salle 5 : Infirmerie Centre Pokémon détourné
│   │       ├── room6_hangar.ts      # Salle 6 : Hangar de Randolf & fusibles ON/OFF
│   │       ├── room7_quai.ts        # Salle 7 : Quai Polaire, glace, Tim-Tim & Rufus
│   │       └── room8_conseil.ts     # Salle 8 : Conseil, Flocon Magique & Épilogue
│   ├── ui/                          # [Partie 4] Interface Pokémon Gen 1
│   │   ├── TitleScreen.tsx          # Écran titre cartouche 1996 (Nouvelle partie / Continuer)
│   │   ├── HudBar.tsx               # Nom de salle + Chronomètre avant Noël
│   │   ├── DialogueBox.tsx          # Boîte de dialogue lettre-par-lettre + portrait + QCM ▶
│   │   ├── PauseMenu.tsx            # Menu 6 entrées (SAC, CARNET, PLAN, SAUVER, OPTIONS, QUITTER)
│   │   ├── PuzzleModal.tsx          # Digicode, Ordonnance, Tableau Fusibles ON/OFF, Terminal
│   │   └── EndingScreen.tsx         # Écran victoire & bilan final
│   ├── ai/                          # [Partie 4] Module Gemini optionnel
│   │   └── geminiHelper.ts          # Répliques bonus & indices adaptatifs (fallback hors-ligne)
│   └── App.tsx                      # Orchestration globale du jeu
├── tests/                           # [Partie 6] Vérification logique des 8 salles & énigmes
├── package.json                     # Scripts Vite + Electron + build Windows (.exe)
└── electron-builder.json            # Configuration empaquetage Windows .exe
```

### Plan de développement & commits par parties
1. **Partie 1 — Socle Electron + React + TypeScript + Sauvegarde locale**
2. **Partie 2 — Moteur Canvas 2D 16×16, Palettes Super Game Boy & Sprites Pixel-Art**
3. **Partie 3 — Déplacements (marche + glissade glace), Clavier remappable & Audio Chiptune 8-bit**
4. **Partie 4 — UI Pokémon Gen 1 (Dialogues QCM, Menu Pause 6 entrées, Options, Puzzles, Chrono)**
5. **Partie 5 — Implémentation complète des 8 Salles + Épilogue réveillé**
6. **Partie 6 — Tests de bout en bout, génération du `.exe` Windows et commits découpés sur GitHub**

---

## 9. Refonte v3 — Méga-Carte 2.5D Unifiée (Style Among Us) & 16 Modèles Détourés

Pour éliminer tout décalage entre portes et couloirs, tout objet coupé et toute rupture de style entre salles :
- **Source unique de vérité (`scripts/build_pro_world.py`)** : génère simultanément `public/assets/world_bg.png` (sols 32×32 uniformes, murs Nord 2 tuiles, cadres de portes alignés au pixel près avec les 8 couloirs), `public/assets/world_fg.png` (surplombs 2.5D des murs Sud, linteaux de portes et hauts de meubles/arbres/cylindre du Flocon dessinés *devant* Nicolas) et `src/data/generatedGrid.ts` (grille de collision `84×72` synchronisée 1:1).
- **16 modèles de mobilier détourés en PNG transparent (`public/assets/props/*.png`)** : portail gelé, établi d'atelier, lit superposé, meuble café qui fuit, classeur métallique, sacs de courrier, photocopieur bourré, bureau PC 1996, comptoir de soin 6 emplacements, lit d'infirmerie + perfusion, grand traîneau rouge & or, vélo-générateur, enclos de foin, igloo, sapin enneigé et cylindre du Flocon Magique — garantissant un style 100 % homogène dans toutes les zones.
- **Formes de salles variées** : Hall octogonal, Atelier en L panoramique, Dortoir en T, Bureaux RH en U avec annexe courrier, Infirmerie clinique, Hangar panoramique double baie, Quai Polaire organique avec lac gelé (énigme 4 coups vérifiée), Conseil octogonal carmin.
- **UX & Gameplay** : déplacement fluide continu quand la touche reste maintenue (`requestAnimationFrame` sans saccade OS), disparition automatique des interactions d'objets déjà ramassés (`isActive`), radar coin supérieur droit + Plan complet sur `M` / `Tab`.
- **Effets vivants & Épilogue illuminé (`v0.6.0`, `src/engine/worldEffects.ts`)** : animations temps réel sur les 8 zones (Portail gelé pulsant qui devient Portail doré tourbillonnant, tapis roulant d'Atelier qui redémarre avec cadeaux défilants, horloge murale vivante, café qui goutte puis fume une fois réparé, écran CRT + LED photocopieur, ECG cardiaque défilant & machine de soin à 6 pods, LEDs 5 fusibles + flux électrique, halo d'igloo & balise clé de glace, Flocon Magique pulsant, lanternes vacillantes, bulles d'humeur des lutins, guirlandes de Noël animées sur les 7 salles intérieures dans l'Épilogue et bandeau cinématique de changement de zone).
