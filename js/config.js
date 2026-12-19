/* Tout le texte se modifie ici. Deux retours à la ligne séparent les paragraphes. */
window.NOEL = {
  recipientName: "",
  letterTitle: "Joyeux Noël, mon petit ours !",
  letterContent: `Chère Zoé,




Oui, je sais que t’aimes pas que je t’appelle comme ça. C’est d’ailleurs tout l’intérêt de cette lettre, je peux t’appeler comme je veux et tu peux absolument pas m’interrompre.

Je t’entends déjà derrière ton écran avec ton fameux « Ah ouais, tout ça ? »

À la base, je voulais t’envoyer un GIF pour te souhaiter joyeux Noël, puis, de fil en aiguille, je me suis retrouvé à coder un chandelier en 3D à une heure du matin. Je sais pas non plus à quel moment ça a dérapé.

Enfin bref…

Je sais que parfois je suis insupportable, mais faudrait aussi arrêter de rigoler quand je dis des conneries. Tu peux pas me dire « Putain, mais t’es vraiment trop con » en étant morte de rire et espérer que je comprenne qu’il faut que j’arrête. Moi, personnellement, je prends ça comme des encouragements.

Je reconnais quand même que mon humour est parfois limite, limite.

D’ailleurs, côté vocabulaire, je pense qu’aujourd’hui, tu pourrais rajouter sur ton CV « Mathis courant, lu, écrit, parlé », même si, pour l’écrit, je te souhaite beaucoup de courage.

Enfin bon, je vais pas parler de vocabulaire avec une personne qui utilise régulièrement ces deux émojis 🧌 🦧

Faudra quand même qu’un jour tu m’expliques dans quelles circonstances t’es tombée sur le premier et surtout à quel moment tu t’es dit « Putain, c’est exactement ce que je ressens. »

J’aime beaucoup nos conversations, nos parties de Fortnite, nos débilités respectives et, bien évidemment, nos fameuses soirées films.

D’ailleurs, j’ai une petite confession à te faire concernant ces dernières.

Des fois, le film, c’est juste un prétexte pour rester avec toi.

Tu pourrais me proposer de regarder un documentaire de 2 h 45 sur la fabrication des ronds-points en Dordogne que je te répondrais « Attends, je vais chercher à boire, lance pas sans moi. »

Parce que toi, t’aimes beaucoup les films, et moi, j’aime beaucoup la personne avec qui je les regarde.

Ouh là.

Ça devient dangereux, cette lettre commence à être mignonne.

Bon, tant qu’on y est, je vais en profiter pour faire le petit bilan annuel de ma situation sentimentale, celui que personne n’a demandé.

Ça fait maintenant un an que je suis à fond sur toi et, comme tu peux le constater, ça commence doucement à se calmer puisque je viens seulement de te développer un site internet pour Noël.

Je pense que je gère plutôt bien la situation dans l’ensemble.

Mais plus sérieusement, Zoé, au-delà du fait que je sois amoureux de toi, t’es vraiment une personne que j’adore avoir dans ma vie.

T’es devenue l’une des premières personnes à qui j’ai envie de raconter les trucs qui m’arrivent. Parfois, il m’arrive une connerie et, avant même d’avoir réglé le problème, je suis déjà en train de me dire « Putain, faut que je raconte ça à Zoé. »

J’aime énormément ta personnalité, ton humour et nos discussions, aussi bien les plus sérieuses que celles où, à nous deux, on atteint péniblement un quotient intellectuel à deux chiffres.

Et même si je passe une bonne partie de mon temps à t’emmerder, je tiens énormément à toi et je suis vraiment content de t’avoir rencontrée.

Voilà, c’étaient les quelques secondes de maturité auxquelles tu avais droit pour cette année.

Parlons maintenant de ton handicap.

J’aimerais quand même souligner la confiance que tu m’accordes. Tu te fais les ligaments croisés et tu te dis que, pour préserver l’autre genou, la meilleure solution serait de monter sur une trottinette avec Mathis.

Même moi, je serais descendu.

Mais sache que c’est toujours avec un immense plaisir que j’exerce mes fonctions de chauffeur privé auprès de ma handicapée préférée.

J’ai vraiment trop hâte de te revoir le 29 et de passer un Nouvel An de fou avec l’une de mes alcooliques préférées de France.

On commencera la soirée avec trois genoux fonctionnels à nous deux. J’aimerais bien qu’on la termine avec les trois.

En attendant, profite bien de Noël avec ta famille. J’espère que tu seras bien gâtée et que cette petite surprise t’aura au moins fait sourire.

Joyeux Noël, Zoé !

Ton chauffeur privé, ton partenaire de soirées films,

Mathis

P.-S. Je viens de passer des heures à faire tout ça en sachant pertinemment que je risque de recevoir un « Ah ouais, tout ça ? »`,
  signature: "Mathis",
  writingSpeed: 40, // caractères par seconde, hors pauses de ponctuation

  // Repères en secondes depuis le clic. Conserver l'ordre des scènes.
  time: {
    introFade: 1.65,
    center: 3, right: 6, left: 9,
    ignition: 0.9, reveal: 3.2,
    transform: 24, open: 34, writing: 45,
    paperFade: 1.9
  },
  audio: {
    src: "assets/audio/music.mp3",
    volume: 0.70, letterVolume: 0.55,
    fadeIn: 2.5, fadeDown: 5, loop: true
  },
  camera: {
    orbit: true,         // tour complet après le troisième allumage
    closeUp: 1.65,       // rapprochement de la caméra en cours de rotation
    controls: true,      // glisser, pincer, molette et flèches
    sway: 1              // balancement indépendant des trois bougies
  },
  snow: { density: 1, speed: 1 },
  ascii: {
    density: 1,           // 0.7 à 1.5, densité par axe
    height: 0.625,        // fraction de la hauteur disponible
    maxPixelRatio: 2.5,
    seed: 2412
  },
  colors: {
    gold: "#f3ca82", bronze: "#c38b54", wax: "#fff1d2",
    red: "#bd2a27", crystal: "#b1d5eb",
    flame: "#ffb43d", heart: "#fff8d9", blue: "#528afe",
    paper: "#f8edd3", ink: "#48281e", seal: "#8d182b"
  }
};
