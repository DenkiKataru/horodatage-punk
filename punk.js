// Punk Records : logique pure (sans écran), testée dans tests/punk.test.js
(function (root) {
  const MEDIA_TYPES = ['PDF', 'SONS', 'VIDÉOS']; // les trois dossiers de Punk Records sur Kura

  // Paramètres d'adresse ?type=...&media=... -> { type, filename } ou null (type inconnu ou nom vide)
  function parseMediaParams(params) {
    const type = params.get('type');
    const filename = (params.get('media') || '').trim();
    return MEDIA_TYPES.includes(type) && filename ? { type, filename } : null;
  }

  // « amour, Toujours ,, amour » -> ['amour', 'Toujours'] (espaces retirés, vides et doublons écartés)
  function parseKeywords(text) {
    const seen = new Set();
    const out = [];
    for (const raw of String(text || '').split(',')) {
      const k = raw.trim();
      const id = k.toLowerCase();
      if (k && !seen.has(id)) { seen.add(id); out.push(k); }
    }
    return out;
  }

  // Clé de rime « suffisante » d'un mot : les deux sons finaux, ou null si le mot est absent du dictionnaire.
  // rimes[mot] = [prononciation écrite à l'envers, fréquence] : les deux premiers caractères = les deux sons finaux.
  function rhymeKey(rimes, word) {
    const entry = rimes[String(word || '').trim().toLowerCase()];
    return entry ? entry[0].slice(0, 2) : null;
  }

  // Parmi les fichiers [{ name, keywords, ... }], ceux dont un mot-clé rime avec `word`.
  // -> { status: 'inconnu', matches: [] } si `word` n'est pas dans le dictionnaire, sinon { status: 'ok', matches: [{ file, keyword }] }
  function findRhymes(rimes, word, files) {
    const key = rhymeKey(rimes, word);
    if (key === null) return { status: 'inconnu', matches: [] };
    const matches = [];
    for (const f of files) {
      for (const kw of f.keywords || []) {
        if (rhymeKey(rimes, kw) === key) matches.push({ file: f, keyword: kw });
      }
    }
    return { status: 'ok', matches };
  }

  const api = { MEDIA_TYPES, parseMediaParams, parseKeywords, rhymeKey, findRhymes };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PunkRecords = api;
})(typeof window !== 'undefined' ? window : globalThis);
