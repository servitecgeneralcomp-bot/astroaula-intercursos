(() => {
  function uid(prefix = 'id') {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  function getInitials(name = '') {
    const parts = String(name).trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '??';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function formatPublicName(fullName = '', privacyMode = 'visible') {
    const clean = String(fullName).trim();
    if (!clean) return 'Participante';
    if (privacyMode !== 'initials_surname') return clean;
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length === 1) return parts[0];
    const lastInitial = parts[parts.length - 1][0].toUpperCase();
    return `${parts[0]} ${lastInitial}.`;
  }

  function getActiveTournament(state) {
    return (
      state.tournaments.find((t) => t.id === state.activeTournamentId) ||
      state.tournaments[0]
    );
  }

  function createTournament(state, { name, groupLabelSingular, groupLabelPlural, initialGroups = [] }) {
    const id = uid('torneo');
    const palette = ['#2563eb', '#0d9488', '#d97706', '#7c3aed', '#dc2626', '#0284c7'];
    const groups = initialGroups.map((gName, idx) => ({
      id: uid('grp'),
      name: gName.trim(),
      pool: idx < Math.ceil(initialGroups.length / 2) ? 'Serie A' : 'Serie B',
      color: palette[idx % palette.length],
      bonusPoints: 0,
      fairPlayNote: 'Participación registrada'
    }));

    const tournament = {
      id,
      name: name.trim(),
      groupLabelSingular: groupLabelSingular || 'Curso',
      groupLabelPlural: groupLabelPlural || 'Cursos',
      status: 'Activo',
      rules: { win: 3, draw: 1, loss: 1 },
      groups,
      participants: [],
      matches: [],
      brackets: [],
      grades: [],
      messages: []
    };

    state.tournaments.push(tournament);
    state.activeTournamentId = id;
    window.AstroStorage.enqueueSync(state, 'CREATE_TOURNAMENT', { tournamentId: id });
    window.AstroStorage.saveState(state);
    return tournament;
  }

  function addGroup(tournament, state, { name, pool, color }) {
    const group = {
      id: uid('grp'),
      name: name.trim(),
      pool: (pool || 'General').trim() || 'General',
      color: color || '#2563eb',
      bonusPoints: 0,
      fairPlayNote: 'Nuevo grupo incorporado'
    };
    tournament.groups.push(group);
    window.AstroStorage.enqueueSync(state, 'ADD_GROUP', { tournamentId: tournament.id, groupId: group.id });
    window.AstroStorage.saveState(state);
    return group;
  }

  function addParticipant(tournament, state, { groupId, displayName, role, status, avatarPreset, avatarUrl }) {
    const participant = {
      id: uid('part'),
      groupId,
      displayName: displayName.trim(),
      role: role || 'Jugador',
      status: status || 'activo',
      avatarPreset: avatarPreset || 'initials',
      avatarUrl: (avatarUrl || '').trim(),
      pointsContributed: 0
    };
    tournament.participants.push(participant);
    window.AstroStorage.enqueueSync(state, 'ADD_PARTICIPANT', { tournamentId: tournament.id, participantId: participant.id });
    window.AstroStorage.saveState(state);
    return participant;
  }

  function updateParticipant(tournament, state, participantId, updates) {
    const p = (tournament.participants || []).find((item) => item.id === participantId);
    if (!p) return null;
    if (typeof updates.displayName === 'string' && updates.displayName.trim()) {
      p.displayName = updates.displayName.trim();
    }
    if (typeof updates.groupId === 'string' && updates.groupId) {
      p.groupId = updates.groupId;
    }
    if (typeof updates.role === 'string' && updates.role) {
      p.role = updates.role;
    }
    if (typeof updates.status === 'string' && updates.status) {
      p.status = updates.status;
    }
    if (typeof updates.avatarPreset === 'string' && updates.avatarPreset) {
      p.avatarPreset = updates.avatarPreset;
    }
    if (typeof updates.avatarUrl === 'string') {
      p.avatarUrl = updates.avatarUrl.trim();
    }
    window.AstroStorage.enqueueSync(state, 'UPDATE_PARTICIPANT', { tournamentId: tournament.id, participantId });
    window.AstroStorage.saveState(state);
    return p;
  }

  function deleteParticipant(tournament, state, participantId) {
    const before = tournament.participants.length;
    tournament.participants = tournament.participants.filter((item) => item.id !== participantId);
    if (tournament.participants.length !== before) {
      window.AstroStorage.enqueueSync(state, 'DELETE_PARTICIPANT', { tournamentId: tournament.id, participantId });
      window.AstroStorage.saveState(state);
      return true;
    }
    return false;
  }

  function bulkImportParticipants(tournament, state, rawText) {
    const lines = String(rawText || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    let imported = 0;
    const validPresets = new Set(window.AstroStorage.AVATAR_PRESETS.map((p) => p.id));

    lines.forEach((line) => {
      const cols = line.split(',').map((c) => c.trim());
      const name = cols[0];
      if (!name) return;

      const groupHint = (cols[1] || '').toLowerCase();
      let matchedGroup = tournament.groups.find((g) => g.name.toLowerCase() === groupHint);
      if (!matchedGroup && groupHint) {
        matchedGroup = addGroup(tournament, state, { name: cols[1], pool: 'General', color: '#0d9488' });
      }
      if (!matchedGroup && tournament.groups.length > 0) {
        matchedGroup = tournament.groups[0];
      }
      if (!matchedGroup) return;

      const role = cols[2] || 'Jugador';
      const presetCandidate = (cols[3] || 'initials').toLowerCase();
      const avatarPreset = validPresets.has(presetCandidate) ? presetCandidate : 'initials';

      addParticipant(tournament, state, {
        groupId: matchedGroup.id,
        displayName: name,
        role,
        status: 'activo',
        avatarPreset,
        avatarUrl: ''
      });
      imported += 1;
    });

    return imported;
  }

  function recordMatch(tournament, state, payload) {
    const match = {
      id: uid('match'),
      discipline: payload.discipline.trim(),
      format: payload.format || 'duelo',
      groupAId: payload.groupAId,
      groupBId: payload.format === 'duelo' ? payload.groupBId : null,
      scoreA: Number(payload.scoreA) || 0,
      scoreB: payload.format === 'duelo' ? (Number(payload.scoreB) || 0) : 0,
      fairPlayBonus: Number(payload.fairPlayBonus) || 0,
      notes: (payload.notes || '').trim(),
      createdAt: new Date().toISOString(),
      synced: false
    };

    tournament.matches.unshift(match);
    window.AstroStorage.enqueueSync(state, 'RECORD_MATCH', { tournamentId: tournament.id, matchId: match.id });
    window.AstroStorage.saveState(state);
    return match;
  }

  function buildPairsFromGroupIds(groupIds) {
    const pairs = [];
    for (let i = 0; i < groupIds.length; i += 2) {
      const a = groupIds[i] || null;
      const b = groupIds[i + 1] || null;
      pairs.push({
        id: uid('slot'),
        groupAId: a,
        groupBId: b,
        winnerId: a && !b ? a : null
      });
    }
    return pairs;
  }

  function getRoundLabel(roundNumber, pairCount) {
    if (pairCount === 1) return `Ronda ${roundNumber} · Gran Final`;
    if (pairCount === 2) return `Ronda ${roundNumber} · Semifinales`;
    if (pairCount === 4) return `Ronda ${roundNumber} · Cuartos de Final`;
    return `Ronda ${roundNumber}`;
  }

  function generateBracket(tournament, state, disciplineName) {
    const shuffledIds = [...tournament.groups]
      .sort(() => Math.random() - 0.5)
      .map((g) => g.id);

    const pairs = buildPairsFromGroupIds(shuffledIds);
    const bracket = {
      id: uid('brk'),
      discipline: (disciplineName || 'Competencia General').trim(),
      rounds: [
        {
          roundNumber: 1,
          label: getRoundLabel(1, pairs.length),
          pairs
        }
      ]
    };

    if (!Array.isArray(tournament.brackets)) tournament.brackets = [];
    tournament.brackets.unshift(bracket);
    window.AstroStorage.enqueueSync(state, 'GENERATE_BRACKET', { tournamentId: tournament.id, bracketId: bracket.id });
    window.AstroStorage.saveState(state);
    return bracket;
  }

  function upsertBracketMatch(tournament, state, slot, payload) {
    const existing = slot.matchId
      ? (tournament.matches || []).find((m) => m.id === slot.matchId)
      : null;

    if (existing) {
      existing.discipline = payload.discipline;
      existing.format = 'duelo';
      existing.groupAId = payload.groupAId;
      existing.groupBId = payload.groupBId;
      existing.scoreA = 1;
      existing.scoreB = 0;
      existing.notes = payload.notes;
      window.AstroStorage.enqueueSync(state, 'UPDATE_BRACKET_MATCH', {
        tournamentId: tournament.id,
        matchId: existing.id
      });
      window.AstroStorage.saveState(state);
      return existing;
    }

    const match = recordMatch(tournament, state, payload);
    slot.matchId = match.id;
    window.AstroStorage.saveState(state);
    return match;
  }

  function setBracketWinner(tournament, state, bracketId, roundNumber, slotId, winnerGroupId) {
    const bracket = (tournament.brackets || []).find((b) => b.id === bracketId);
    if (!bracket) return;
    const round = (bracket.rounds || []).find((r) => r.roundNumber === Number(roundNumber));
    if (!round) return;
    const slot = round.pairs.find((s) => s.id === slotId);
    if (!slot || !winnerGroupId) return;
    if (winnerGroupId !== slot.groupAId && winnerGroupId !== slot.groupBId) return;
    if (slot.winnerId === winnerGroupId && slot.matchId) return;

    const loserGroupId = slot.groupAId === winnerGroupId ? slot.groupBId : slot.groupAId;
    slot.winnerId = winnerGroupId;

    if (!loserGroupId) {
      if (slot.matchId) {
        tournament.matches = tournament.matches.filter((m) => m.id !== slot.matchId);
        slot.matchId = null;
      }
      window.AstroStorage.saveState(state);
      return;
    }

    upsertBracketMatch(tournament, state, slot, {
      discipline: `${bracket.discipline} (${round.label})`,
      format: 'duelo',
      groupAId: winnerGroupId,
      groupBId: loserGroupId,
      scoreA: 1,
      scoreB: 0,
      fairPlayBonus: 0,
      notes: 'Avance de llave directa'
    });
  }

  function advanceBracketRound(tournament, state, bracketId) {
    const bracket = (tournament.brackets || []).find((b) => b.id === bracketId);
    if (!bracket || !Array.isArray(bracket.rounds) || bracket.rounds.length === 0) return null;

    const currentRound = bracket.rounds[bracket.rounds.length - 1];
    if (currentRound.pairs.length <= 1) return null;

    const allDecided = currentRound.pairs.every((p) => Boolean(p.winnerId));
    if (!allDecided) return null;

    const winnerIds = currentRound.pairs.map((p) => p.winnerId);
    const nextNumber = currentRound.roundNumber + 1;
    const nextPairs = buildPairsFromGroupIds(winnerIds);

    const nextRound = {
      roundNumber: nextNumber,
      label: getRoundLabel(nextNumber, nextPairs.length),
      pairs: nextPairs
    };

    bracket.rounds.push(nextRound);
    window.AstroStorage.enqueueSync(state, 'ADVANCE_BRACKET_ROUND', {
      tournamentId: tournament.id,
      bracketId: bracket.id,
      roundNumber: nextNumber
    });
    window.AstroStorage.saveState(state);
    return nextRound;
  }

  function addGrade(tournament, state, payload) {
    const scale = Number(payload.scale);
    const score = Number(payload.score);
    const subject = String(payload.subject || '').trim();
    if (!payload.participantId || !subject || !Number.isFinite(scale) || scale <= 0) return null;
    if (!Number.isFinite(score) || score < 0 || score > scale) return null;
    const participant = (tournament.participants || []).find((p) => p.id === payload.participantId);
    if (!participant) return null;

    const grade = {
      id: uid('nota'),
      participantId: participant.id,
      subject,
      score,
      scale,
      note: String(payload.note || '').trim(),
      createdAt: new Date().toISOString()
    };
    if (!Array.isArray(tournament.grades)) tournament.grades = [];
    tournament.grades.unshift(grade);
    window.AstroStorage.saveState(state);
    return grade;
  }

  function deleteGrade(tournament, state, gradeId) {
    const before = (tournament.grades || []).length;
    tournament.grades = (tournament.grades || []).filter((item) => item.id !== gradeId);
    if (tournament.grades.length === before) return false;
    window.AstroStorage.saveState(state);
    return true;
  }

  function addMessage(tournament, state, payload) {
    const body = String(payload.body || '').trim();
    if (!body) return null;
    const visibility = payload.visibility === 'mesa' ? 'mesa' : 'tablero';
    const message = {
      id: uid('msg'),
      body,
      visibility,
      createdAt: new Date().toISOString()
    };
    if (!Array.isArray(tournament.messages)) tournament.messages = [];
    tournament.messages.unshift(message);
    window.AstroStorage.saveState(state);
    return message;
  }

  function deleteMessage(tournament, state, messageId) {
    const before = (tournament.messages || []).length;
    tournament.messages = (tournament.messages || []).filter((item) => item.id !== messageId);
    if (tournament.messages.length === before) return false;
    window.AstroStorage.saveState(state);
    return true;
  }

  function computeStandings(tournament) {
    const { win = 3, draw = 1, loss = 1 } = tournament.rules || {};
    const table = new Map();

    tournament.groups.forEach((g) => {
      table.set(g.id, {
        groupId: g.id,
        name: g.name,
        pool: g.pool || 'General',
        color: g.color,
        points: Number(g.bonusPoints) || 0,
        wins: 0,
        draws: 0,
        losses: 0,
        played: 0,
        fairPlayNote: g.fairPlayNote || ''
      });
    });

    const directByDiscipline = new Map();

    tournament.matches.forEach((m) => {
      const a = table.get(m.groupAId);
      if (!a) return;

      if (m.format === 'puntaje_directo') {
        const key = m.discipline || 'Prueba';
        if (!directByDiscipline.has(key)) directByDiscipline.set(key, []);
        directByDiscipline.get(key).push(m);
        return;
      }

      const b = table.get(m.groupBId);
      const bonus = Number(m.fairPlayBonus) || 0;
      a.played += 1;
      if (b) b.played += 1;

      if (m.scoreA > m.scoreB) {
        a.points += win + bonus;
        a.wins += 1;
        if (b) {
          b.points += loss;
          b.losses += 1;
        }
      } else if (m.scoreB > m.scoreA) {
        if (b) {
          b.points += win + bonus;
          b.wins += 1;
        }
        a.points += loss;
        a.losses += 1;
      } else {
        a.points += draw + bonus;
        a.draws += 1;
        if (b) {
          b.points += draw + bonus;
          b.draws += 1;
        }
      }
    });

    directByDiscipline.forEach((matches) => {
      const bestScore = new Map();
      matches.forEach((m) => {
        const row = table.get(m.groupAId);
        if (!row) return;
        row.played += 1;
        row.points += Number(m.fairPlayBonus) || 0;
        const score = Number(m.scoreA) || 0;
        const previous = bestScore.get(m.groupAId);
        if (previous === undefined || score > previous) bestScore.set(m.groupAId, score);
      });

      const entries = Array.from(bestScore.entries());
      if (!entries.length) return;
      const top = Math.max(...entries.map(([, score]) => score));
      const leaders = entries.filter(([, score]) => score === top);

      entries.forEach(([groupId, score]) => {
        const row = table.get(groupId);
        if (!row) return;
        if (score !== top) {
          row.points += loss;
          row.losses += 1;
          return;
        }
        if (leaders.length === 1) {
          row.points += win;
          row.wins += 1;
        } else {
          row.points += draw;
          row.draws += 1;
        }
      });
    });

    return Array.from(table.values()).sort((x, y) => {
      if (y.points !== x.points) return y.points - x.points;
      if (y.wins !== x.wins) return y.wins - x.wins;
      return x.name.localeCompare(y.name);
    });
  }

  window.AstroIntercursos = {
    getInitials,
    formatPublicName,
    getActiveTournament,
    createTournament,
    addGroup,
    addParticipant,
    updateParticipant,
    deleteParticipant,
    bulkImportParticipants,
    recordMatch,
    generateBracket,
    setBracketWinner,
    advanceBracketRound,
    addGrade,
    deleteGrade,
    addMessage,
    deleteMessage,
    computeStandings
  };
})();
