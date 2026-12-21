const gameplay = (() => {
  const roundTime = 60000;
  const bonusTime = 10000;

  function createRound(question) {
    const matches = new Map();
    question.answers.forEach((answer, index) => {
      for (const key of answer.keys) {
        if (!matches.has(key)) matches.set(key, index);
      }
    });
    return { question, matches, opened: new Set(), misses: 0, score: 0, reason: null };
  }

  function play(round, action, input = '') {
    if (round.reason) throw new Error('Раунд уже завершён.');
    if (action === 'skip' || action === 'timeout') {
      round.reason = action;
      return { outcome: action, points: 0 };
    }
    if (action !== 'answer' || typeof input !== 'string' || !input.trim() || input.length > 160) {
      throw new Error('Неверный ход.');
    }
    const key = input.normalize('NFC').toLowerCase().replace(/ё/g, 'е')
      .replace(/[^\p{L}\p{Nd}]+/gu, ' ').trim();
    const index = key ? round.matches.get(key) : undefined;
    if (index === undefined) {
      if (++round.misses === 3) round.reason = 'miss';
      return { outcome: 'miss', points: 0 };
    }
    const { text: label, points } = round.question.answers[index];
    if (round.opened.has(index)) return { outcome: 'repeat', label, points: 0 };
    round.opened.add(index);
    round.score += points;
    if (round.opened.size === round.question.answers.length) {
      round.reason = 'solved';
      round.score *= 2;
    }
    return { outcome: 'hit', label, points };
  }

  return { roundTime, bonusTime, createRound, play };
})();
