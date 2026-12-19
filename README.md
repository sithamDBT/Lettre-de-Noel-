# Une lettre de Noël

Ouvre `index.html` dans Safari ou Chrome et clique sur **OK**. La musique démarre aussitôt. Les trois premières secondes de noir sont voulues. Un rechargement ramène à l'invitation. Tout le site fonctionne hors ligne avec ses ressources locales.

## Explorer la scène en 3D

Après l'allumage de la troisième bougie, le chandelier fait un tour complet. La caméra s'approche des flammes puis recule pour laisser place à l'enveloppe. Toute la séquence se déroule automatiquement.

- **Tourner le chandelier** — Dès la première flamme, fais glisser le doigt ou la souris horizontalement pour tourner, et verticalement pour incliner. Les flèches gauche et droite permettent aussi de tourner.
- **Zoomer** — Pince avec deux doigts, utilise la molette ou les touches `+` et `−`. Relâche quelques instants pour retrouver le cadrage automatique. Les touches `0` et `Échap` accélèrent le retour.
- **Retourner la lettre** — Une fois la signature terminée, balaie le papier horizontalement pour découvrir le flocon doré au verso. Un clic sur le verso ou un autre balayage ramène au message. Les flèches gauche et droite et la touche `Entrée` permettent de changer de face au clavier.

## Personnaliser la surprise

Ouvre **`js/config.js`** dans un éditeur de texte et modifie les quatre premières valeurs. Enregistre le fichier en UTF-8 et recharge la page.

| Champ | Effet |
|---|---|
| `recipientName` | Laisse la valeur vide ou indique un prénom. Avec « Léa », le titre devient « Joyeux Noël Léa, ». |
| `letterTitle` | Titre de la lettre. Utilise `{nom}` pour placer le prénom à un autre endroit. |
| `letterContent` | Texte entre deux accents graves. Remplace notamment **[Mon message personnel]**. Une ligne vide crée un nouveau paragraphe. |
| `signature` | Nom manuscrit en bas à droite. |
| `writingSpeed` | Vitesse moyenne, en caractères par seconde, avant les pauses de ponctuation. |

Pour des messages longs, fais défiler le texte **sur le papier**. La lettre reste en place après la signature.

## Temps et ambiance

Les repères de `time` sont en secondes depuis le clic. Garde les repères dans l'ordre et laisse `paperFade` plus court que l'intervalle entre `transform` et `open`.

| Repère | Valeur | Action |
|---|---:|---|
| `center`, `right`, `left` | 3, 6, 9 | Allumage de chaque mèche |
| `ignition`, `reveal` | 0,9 et 3,2 | Durées de croissance de la flamme et de propagation de sa lumière |
| `transform` | 24 | Départ des caractères et fondu de la musique |
| `paperFade` | 1,9 | Durée de la matérialisation du papier en fin de transformation |
| `open` | 34 | Décollage du sceau et dépliage |
| `writing` | 45 | Premier trait de plume |

- Remplace `assets/audio/music.mp3` par un autre MP3 ou modifie `audio.src`. Le morceau fourni dure environ 86,4 secondes. Avec `audio.loop` à `true`, la piste entière reprend si la personne continue à lire. Mets `false` pour une seule lecture.
- `volume` et `letterVolume` vont de 0 à 1. `fadeIn` et `fadeDown` sont des durées en secondes. Sur un site hébergé, les fondus utilisent Web Audio. En ouverture locale du dossier, le lecteur natif évite les restrictions d'accès aux fichiers. Certains téléphones gèrent eux-mêmes le volume. Un carillon prend le relais si le MP3 est illisible et que Web Audio est disponible.
- `ascii.height` règle la taille. `ascii.density` règle la finesse des glyphes. Une valeur plus élevée augmente le nombre de particules. `colors` utilise des teintes hexadécimales à six chiffres. Le sceau en relief est dessiné dans `assets/textures/sceau.svg`.
- `camera.orbit` active le tour complet. `camera.closeUp` règle le grossissement maximal souhaité, limité en portrait pour garder les trois bougies dans le cadre. Mets `1` pour supprimer le zoom automatique. `camera.sway` règle le balancement indépendant des bougies. Mets `camera.controls` à `false` pour désactiver la manipulation du chandelier.
- `snow.density` règle le nombre de flocons entre 0 et 3. À 0, la neige disparaît. `snow.speed` règle leur vitesse de chute. À 1, ils tombent doucement et ralentissent à l'ouverture de la lettre.
- Si la réduction des animations est activée dans le système, le chandelier et les flocons restent fixes. Des fondus remplacent la dispersion et le dépliage. La lettre est lisible en entier à 45 secondes et change de face sans rotation.

## Conserver ou partager le site

- **Dossier complet** — Garde `index.html`, `js`, `css` et `assets` ensemble. Aucune installation ni compilation n'est nécessaire.
- **Un seul fichier** — Pour recréer la copie autonome après modification, exécute `node exporter.mjs` depuis le dossier `noel` avec Node.js. Le fichier `Une lettre de Noël.html` voisin du dossier sera remplacé. L'export inclut le MP3 et les licences des polices. Il est indépendant des modifications ultérieures du dossier.
- **GitHub Pages** — Place le contenu du dossier à la racine d'un dépôt et sélectionne sa branche et la racine dans les réglages Pages. Le site est statique et tous les chemins sont relatifs. Si tu publies, le texte et la musique seront accessibles aux visiteurs dès le chargement. Réserve la version personnelle à son destinataire et choisis un enregistrement que tu peux diffuser si tu veux rendre la page publique.

Les polices Cormorant Garamond, Parisienne et Caveat proviennent de Fontsource. Les licences SIL Open Font License sont jointes dans `assets/fonts`. Le MP3 de *Carol of the Bells* est celui fourni pour cette surprise. L'enregistrement d'écran a servi de référence visuelle et ne fait pas partie du site.
