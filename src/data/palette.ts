/**
 * Representative placeholder colours taken from the real character palettes on
 * the Notion "Characters" page. Until the actual sprite sheets are cut (the
 * reference art is in docs/art/reference/), each character's placeholder box is
 * tinted with an identifying colour from their palette so the cast reads
 * distinctly and on-brand.
 */
export const CHARACTER_COLOR: Record<string, number> = {
  Larry: 0x386fa4, // denim blue (hero read)
  Sha: 0x2e8b57, // emerald accent
  Amma: 0xf0c091, // leopard base tan
  Tuk: 0x8c6a49, // wool/clothing brown
  Ko: 0x9c6b4a, // leopard mid tan (distinct from Amma)
  Korr: 0x5a3a1e, // leather brown (hunter)
  Sid: 0x8d7460, // sloth fur brown
};

/** Enemy placeholder colours from their palettes. */
export const ENEMY_COLOR = {
  saberTooth: 0xb5732a, // tawny coat
  mammoth: 0xa26a3a, // auburn fur mid
} as const;

/**
 * In-world sprite heights (px, 1920×1080 space). Proportional to each
 * character's role — children short, the big father tall — so they don't all
 * end up the same size.
 */
export const CHARACTER_HEIGHT: Record<string, number> = {
  Larry: 150,
  Sha: 120, // child
  Ko: 112, // child
  Amma: 165, // mother
  Tuk: 198, // big father
  Korr: 188, // tall hunter
  Sid: 150, // sloth
};

