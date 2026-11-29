import type { Capsule, CapsuleMedia } from "./types";

function portrait(title: string, from: string, to: string) {
  const safe = title.replace(/[&<>"']/g, (char) => {
    const map: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" };
    return map[char];
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${from}"/>
        <stop offset="1" stop-color="${to}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="600" fill="url(#g)"/>
    <circle cx="640" cy="120" r="46" fill="#f3ddb0" opacity="0.85"/>
    <path d="M0 430 C160 360 250 510 430 450 C590 400 660 490 800 430 L800 600 L0 600 Z" fill="#1a140e" opacity="0.38"/>
    <text x="46" y="530" fill="#f6efe4" font-family="Georgia" font-size="32">${safe}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function at(daysFromNow: number, hours: number, minutes = 0) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
}

function text(id: string, name: string, body: string): CapsuleMedia {
  return { id, kind: "text", name, text: body };
}

function photo(id: string, name: string, from: string, to: string): CapsuleMedia {
  return { id, kind: "image", name, dataUrl: portrait(name, from, to), mime: "image/svg+xml" };
}

export function seedCapsules(): Capsule[] {
  const now = Date.now();
  return [
    {
      id: "minute-vive",
      title: "Une minute, pas davantage",
      recipient: "Moi, dans un instant",
      message:
        "Si tu lis ceci, le sceau a tenu le temps promis. Rien d'énorme : juste la preuve que l'attente peut être courte, et quand même réelle. Note ce que tu étais en train de faire.",
      openAt: new Date(now + 70_000).toISOString(),
      createdAt: new Date(now - 3 * 60_000).toISOString(),
      isPublic: false,
      nostalgia: false,
      notified: false,
      media: [text("minute-note", "Pense-bête", "Respire. Le compte à rebours n'est pas une course.")],
    },
    {
      id: "demain-matin",
      title: "Demain, à la première lumière",
      recipient: "Moi, au réveil",
      message:
        "Ouvre cette lettre avant le café. Hier tu voulais te souvenir d'une chose simple : tu as le droit de commencer doucement. Garde la fenêtre un moment ouverte, même s'il fait froid.",
      openAt: at(1, 8),
      createdAt: at(-2, 21, 15),
      isPublic: false,
      nostalgia: true,
      notified: false,
      media: [text("demain-note", "Intention", "Une seule tâche importante. Le reste peut attendre le soir.")],
    },
    {
      id: "ete-2024",
      title: "Lumière de juin",
      recipient: "Moi, au retour de l'hiver",
      message:
        "La jetée sentait le sel et le métal chaud. On a parlé trop tard, les chaussures à la main, et le phare faisait semblant de ne pas nous voir. Je dépose ici la couleur exacte du ciel, parce que la mémoire la lave toujours un peu.\n\nQuand tu rouvriras ceci, ne cherche pas à revenir. Regarde seulement si tu reconnais encore cette lumière.",
      openAt: at(-480, 19, 40),
      createdAt: at(-500, 11),
      isPublic: true,
      nostalgia: true,
      notified: true,
      media: [
        photo("ete-photo", "Soir sur la jetée", "#1d3e68", "#c4894a"),
        text("ete-note", "Ce qu'on a écouté", "Une radio trop faible, un morceau de piano, le bruit des vagues entre les deux."),
      ],
    },
    {
      id: "chambre-radio",
      title: "La chambre et la radio",
      recipient: "Moi, qui range trop vite",
      message:
        "La pièce était trop petite pour tout ce qu'on y faisait tenir : les révisions, les dîners par terre, cette radio qui grésillait sur les mêmes trois fréquences. Je laisse la liste, pas pour la rejouer à l'identique, pour me rappeler le volume de l'époque.",
      openAt: at(-60, 22, 5),
      createdAt: at(-90, 18),
      isPublic: true,
      nostalgia: true,
      notified: true,
      media: [
        photo("chambre-photo", "Lampe basse", "#3a2418", "#d7b07a"),
        text(
          "chambre-liste",
          "Liste d'écoute",
          "1. Le morceau qu'on remettait au début\n2. Une voix parlée, presque un secret\n3. Le générique qu'on connaissait par cœur\n4. Le silence juste après",
        ),
      ],
    },
    {
      id: "passant",
      title: "Pour qui trouvera ceci",
      recipient: "Un passant",
      message:
        "Cette capsule n'était pas pour un visage précis. Si vous lisez ces lignes, quelqu'un a choisi de laisser une porte entrouverte. Le temps n'appartient à personne : prenez ce qui vous est utile, laissez le reste.",
      openAt: at(50, 12),
      createdAt: at(-1, 16),
      isPublic: true,
      nostalgia: false,
      notified: false,
      media: [text("passant-note", "Mode d'emploi", "Aucune réponse n'est attendue. Lire suffit.")],
    },
    {
      id: "deux-ans",
      title: "Lettre pour dans deux ans",
      recipient: "Moi, qui aura tenu",
      message:
        "Je ne sais pas encore ce qui aura changé. Je sais ce que je ne veux pas perdre : la curiosité, deux ou trois amitiés, et l'habitude de noter les soirées qui comptent.\n\nSi tu es fier, reste léger. Si tu es perdu, cette lettre ne te juge pas. Elle te reconnaît.",
      openAt: at(730, 18),
      createdAt: at(-4, 9, 30),
      isPublic: false,
      nostalgia: true,
      notified: false,
      media: [
        photo("horizon-photo", "Route du soir", "#142033", "#8d6b3a"),
        text("horizon-note", "Promesse tenue ou non", "Écrire encore, même mal, même court."),
      ],
    },
  ];
}
