(() => {
  const STORAGE_KEY = 'astroaula_intercursos_state_v4';

  const AVATAR_PRESETS = [
    { id: 'initials', label: 'Iniciales', symbol: 'AB', color: '#1e3a5f' },
    { id: 'star', label: 'Estrella', symbol: '★', color: '#d97706' },
    { id: 'bolt', label: 'Rayo', symbol: '⚡', color: '#2563eb' },
    { id: 'leaf', label: 'Brotes', symbol: '🌱', color: '#059669' },
    { id: 'trophy', label: 'Trofeo', symbol: '🏆', color: '#7c3aed' },
    { id: 'book', label: 'Saber', symbol: '📘', color: '#0d9488' }
  ];

  function createDemoState() {
    const tId = 'torneo-demo-2026';
    return {
      settings: {
        schoolName: 'I.E. Pública Horizonte Latino',
        privacyMode: 'initials_surname'
      },
      activeTournamentId: tId,
      syncQueue: [],
      tournaments: [
        {
          id: tId,
          name: 'Juegos y Retos Intercursos 2026',
          groupLabelSingular: 'Grado y Sección',
          groupLabelPlural: 'Grados y Secciones',
          status: 'Activo',
          rules: { win: 3, draw: 1, loss: 1 },
          groups: [
            { id: 'g-3a', name: '3er Grado A', pool: 'Serie A', color: '#2563eb', bonusPoints: 2, fairPlayNote: 'Excelente barra y orden en gradería' },
            { id: 'g-3b', name: '3er Grado B', pool: 'Serie A', color: '#0d9488', bonusPoints: 1, fairPlayNote: 'Alta participación en ajedrez y ortografía' },
            { id: 'g-4a', name: '4to Grado A', pool: 'Serie B', color: '#d97706', bonusPoints: 3, fairPlayNote: 'Puntualidad y juego limpio ejemplar' },
            { id: 'g-4b', name: '4to Grado B', pool: 'Serie B', color: '#7c3aed', bonusPoints: 1, fairPlayNote: 'Gran espíritu de equipo en relevos' }
          ],
          participants: [
            { id: 'p-1', groupId: 'g-3a', displayName: 'Camila Rojas', role: 'Capitán', status: 'activo', avatarPreset: 'star', avatarUrl: '', pointsContributed: 6 },
            { id: 'p-2', groupId: 'g-3a', displayName: 'Mateo Quispe', role: 'Jugador', status: 'activo', avatarPreset: 'bolt', avatarUrl: '', pointsContributed: 3 },
            { id: 'p-3', groupId: 'g-3b', displayName: 'Valentina Mendoza', role: 'Capitán', status: 'activo', avatarPreset: 'book', avatarUrl: '', pointsContributed: 4 },
            { id: 'p-4', groupId: 'g-4a', displayName: 'Sebastián Paredes', role: 'Capitán', status: 'activo', avatarPreset: 'trophy', avatarUrl: '', pointsContributed: 6 },
            { id: 'p-5', groupId: 'g-4a', displayName: 'Lucía Huamán', role: 'Jugador', status: 'activo', avatarPreset: 'leaf', avatarUrl: '', pointsContributed: 3 },
            { id: 'p-6', groupId: 'g-4b', displayName: 'Gabriel Silva', role: 'Jugador', status: 'activo', avatarPreset: 'initials', avatarUrl: '', pointsContributed: 4 }
          ],
          matches: [
            {
              id: 'm-1',
              discipline: 'Fútbol Sala',
              format: 'duelo',
              groupAId: 'g-4a',
              groupBId: 'g-3a',
              scoreA: 3,
              scoreB: 1,
              fairPlayBonus: 1,
              notes: 'Jornada inaugural',
              createdAt: '2026-12-04T10:00:00.000Z',
              synced: true
            },
            {
              id: 'm-2',
              discipline: 'Ajedrez Escolar',
              format: 'duelo',
              groupAId: 'g-3b',
              groupBId: 'g-4b',
              scoreA: 2,
              scoreB: 2,
              fairPlayBonus: 0,
              notes: 'Partidas simultáneas',
              createdAt: '2026-12-04T14:30:00.000Z',
              synced: true
            },
            {
              id: 'm-3',
              discipline: 'Ortografía y Reto Lector',
              format: 'puntaje_directo',
              groupAId: 'g-3a',
              groupBId: null,
              scoreA: 92,
              scoreB: 0,
              fairPlayBonus: 1,
              notes: 'Ronda clasificatoria',
              createdAt: '2026-12-05T09:15:00.000Z',
              synced: true
            }
          ],
          brackets: [
            {
              id: 'brk-demo-1',
              discipline: 'Fútbol Sala',
              rounds: [
                {
                  roundNumber: 1,
                  label: 'Ronda 1 · Semifinales',
                  pairs: [
                    { id: 'slot-1', groupAId: 'g-3a', groupBId: 'g-4a', winnerId: 'g-4a' },
                    { id: 'slot-2', groupAId: 'g-3b', groupBId: 'g-4b', winnerId: null }
                  ]
                }
              ]
            }
          ],
          grades: [
            { id: 'nota-1', participantId: 'p-1', subject: 'Ortografía', score: 18, scale: 20, note: 'Dictado de la jornada', createdAt: '2026-12-05T11:00:00.000Z' },
            { id: 'nota-2', participantId: 'p-4', subject: 'Ortografía', score: 16, scale: 20, note: '', createdAt: '2026-12-05T11:05:00.000Z' }
          ],
          messages: [
            { id: 'msg-1', body: 'La final de fútbol sala es a las 10:00 en la cancha principal.', visibility: 'tablero', createdAt: '2026-12-05T08:00:00.000Z' },
            { id: 'msg-2', body: 'Confirmar planillas de capitanes antes de las semifinales.', visibility: 'mesa', createdAt: '2026-12-05T08:10:00.000Z' }
          ]
        }
      ]
    };
  }

  function normalizeBracket(brk) {
    if (!Array.isArray(brk.rounds) && Array.isArray(brk.pairs)) {
      brk.rounds = [
        {
          roundNumber: 1,
          label: 'Ronda 1',
          pairs: brk.pairs
        }
      ];
      delete brk.pairs;
    }
    if (!Array.isArray(brk.rounds)) {
      brk.rounds = [];
    }
  }

  function createEmptyState() {
    const tId = 'torneo-' + Date.now().toString(36);
    return {
      settings: {
        schoolName: '',
        privacyMode: 'initials_surname'
      },
      activeTournamentId: tId,
      syncQueue: [],
      tournaments: [
        {
          id: tId,
          name: 'Intercurso escolar',
          groupLabelSingular: 'Grado y Sección',
          groupLabelPlural: 'Grados y Secciones',
          status: 'Activo',
          rules: { win: 3, draw: 1, loss: 1 },
          groups: [],
          participants: [],
          matches: [],
          brackets: [],
          grades: [],
          messages: []
        }
      ]
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const initial = createEmptyState();
        saveState(initial);
        return initial;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.tournaments) || parsed.tournaments.length === 0) {
        const initial = createEmptyState();
        saveState(initial);
        return initial;
      }
      parsed.syncQueue = [];
      parsed.tournaments.forEach((t) => {
        if (!Array.isArray(t.brackets)) t.brackets = [];
        t.brackets.forEach(normalizeBracket);
        if (!Array.isArray(t.grades)) t.grades = [];
        if (!Array.isArray(t.messages)) t.messages = [];
        if (Array.isArray(t.groups)) {
          t.groups.forEach((g) => {
            if (typeof g.pool !== 'string' || !g.pool.trim()) g.pool = 'General';
          });
        }
      });
      return parsed;
    } catch (err) {
      console.error('Error leyendo almacenamiento local:', err);
      const initial = createEmptyState();
      saveState(initial);
      return initial;
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error('Error guardando estado local:', err);
    }
  }

  function enqueueSync() {
    return null;
  }

  function flushSyncQueue(state) {
    const count = state.syncQueue.length;
    state.syncQueue = [];
    const active = state.tournaments.find((t) => t.id === state.activeTournamentId);
    if (active && Array.isArray(active.matches)) {
      active.matches.forEach((m) => {
        m.synced = true;
      });
    }
    saveState(state);
    return count;
  }

  function resetAllState() {
    const initial = createEmptyState();
    saveState(initial);
    return initial;
  }

  window.AstroStorage = {
    AVATAR_PRESETS,
    createDemoState,
    createEmptyState,
    loadState,
    saveState,
    enqueueSync,
    flushSyncQueue,
    resetAllState
  };
})();
