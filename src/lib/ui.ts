/** One neon colour per seat. Order matters: player p0 gets the first, etc. */
export const PLAYER_COLORS = ['#ff2d55', '#00e5ff', '#c6ff00', '#ffb300', '#b388ff', '#ff6e40'];

export const colorOf = (playerId: string) => PLAYER_COLORS[Number(playerId.slice(1)) % PLAYER_COLORS.length];
