const SUPABASE_URL = 'https://pdpurimpxtnbxtqfbeuu.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_gsQ6ejP-KOTYElJO-1RAIg_e1B1wCwr';

window.ArcadeLeaderboard = {
  async fetchTop10(gameId, fallbackList) {
    try {
      const url = `${SUPABASE_URL}/rest/v1/arcade_scores?game_id=eq.${encodeURIComponent(gameId)}&select=id,player_name,score,stage&order=score.desc&limit=10`;
      const res = await fetch(url, {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`
        }
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const rows = await res.json();
      if (!Array.isArray(rows) || rows.length === 0) return fallbackList;

      return rows.map(r => ({
        id: String(r.id),
        name: r.player_name,
        score: r.score,
        stage: r.stage,
        world: r.stage
      }));
    } catch (err) {
      console.warn('Using fallback leaderboard:', err);
      return fallbackList;
    }
  },

  async saveScore(gameId, fullName, score, stageLabel) {
    const cleanName = (fullName || '').trim().slice(0, 26) || 'Akeyless Hero';
    const res = await fetch(`${SUPABASE_URL}/rest/v1/arcade_scores`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation'
      },
      body: JSON.stringify({
        game_id: gameId,
        player_name: cleanName,
        score: Math.floor(score),
        stage: String(stageLabel)
      })
    });
    if (!res.ok) throw new Error(`Save failed: HTTP ${res.status}`);
    const inserted = await res.json();
    return inserted && inserted[0] ? String(inserted[0].id) : null;
  }
};