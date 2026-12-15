// Lancer avec : node --test tests/punk.test.js
const test = require('node:test');
const assert = require('node:assert');
const P = require('../punk.js');

// Extrait du vrai format de rimes.json : mot -> [prononciation à l'envers, fréquence]
const rimes = { amour: ['Ruma', 862.2], toujours: ['RuZu', 2166.1], jour: ['RuZ', 2403.7], chat: ['aS', 5] };

test('adresse directe vers un fichier de Punk Records', () => {
  assert.deepStrictEqual(P.parseMediaParams(new URLSearchParams('type=PDF&media=a.pdf')), { type: 'PDF', filename: 'a.pdf' });
  assert.deepStrictEqual(P.parseMediaParams(new URLSearchParams('type=VIDÉOS&media=%20clip.mp4%20')), { type: 'VIDÉOS', filename: 'clip.mp4' });
  assert.strictEqual(P.parseMediaParams(new URLSearchParams('type=AUTRE&media=a')), null);
  assert.strictEqual(P.parseMediaParams(new URLSearchParams('type=PDF&media=')), null);
  assert.strictEqual(P.parseMediaParams(new URLSearchParams('')), null);
});

test('mots-clés : espaces retirés, vides et doublons écartés', () => {
  assert.deepStrictEqual(P.parseKeywords(' amour, Toujours ,, AMOUR '), ['amour', 'Toujours']);
  assert.deepStrictEqual(P.parseKeywords(''), []);
  assert.deepStrictEqual(P.parseKeywords(null), []);
});

test('clé de rime : deux sons finaux, insensible à la casse', () => {
  assert.strictEqual(P.rhymeKey(rimes, 'Amour'), 'Ru');
  assert.strictEqual(P.rhymeKey(rimes, ' jour '), 'Ru');
  assert.strictEqual(P.rhymeKey(rimes, 'inexistant'), null);
});

test('recherche par rime : trouve les fichiers dont un mot-clé rime', () => {
  const files = [
    { name: 'a.mp3', keywords: ['toujours', 'chat'] },
    { name: 'b.pdf', keywords: ['chat'] },
    { name: 'c.mp4', keywords: ['mot-composé'] }, // absent du dictionnaire : ignoré (limite connue)
    { name: 'd.pdf' },                              // pas de mots-clés
  ];
  assert.deepStrictEqual(P.findRhymes(rimes, 'amour', files), { status: 'ok', matches: [{ file: files[0], keyword: 'toujours' }] });
  assert.deepStrictEqual(P.findRhymes(rimes, 'zzz', files), { status: 'inconnu', matches: [] });
  assert.deepStrictEqual(P.findRhymes(rimes, 'chat', []), { status: 'ok', matches: [] });
});
