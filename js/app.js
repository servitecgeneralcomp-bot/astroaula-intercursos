(() => {
  let state = window.AstroStorage.loadState();
  let selectedAvatarPreset = 'initials';
  let groupByPool = false;

  const els = {
    connectionStatus: document.getElementById('connectionStatus'),
    connectionText: document.getElementById('connectionText'),
    syncQueueCount: document.getElementById('syncQueueCount'),
    btnSyncNow: document.getElementById('btnSyncNow'),
    navTabs: Array.from(document.querySelectorAll('.nav-tab')),
    viewSections: Array.from(document.querySelectorAll('.view-section')),
    tournamentSelect: document.getElementById('tournamentSelect'),
    tournamentStatusTag: document.getElementById('tournamentStatusTag'),
    tournamentModeInfo: document.getElementById('tournamentModeInfo'),
    btnNewTournamentModal: document.getElementById('btnNewTournamentModal'),
    btnPrintReport: document.getElementById('btnPrintReport'),
    newTournamentPanel: document.getElementById('newTournamentPanel'),
    btnCancelNewTournament: document.getElementById('btnCancelNewTournament'),
    newTournamentForm: document.getElementById('newTournamentForm'),
    publicSearchInput: document.getElementById('publicSearchInput'),
    publicPoolFilter: document.getElementById('publicPoolFilter'),
    publicDisciplineFilter: document.getElementById('publicDisciplineFilter'),
    btnTogglePoolGrouping: document.getElementById('btnTogglePoolGrouping'),
    kpisGrid: document.getElementById('kpisGrid'),
    standingsContainer: document.getElementById('standingsContainer'),
    recentMatchesContainer: document.getElementById('recentMatchesContainer'),
    matchesCountLabel: document.getElementById('matchesCountLabel'),
    recognitionsContainer: document.getElementById('recognitionsContainer'),
    bracketGeneratorForm: document.getElementById('bracketGeneratorForm'),
    bracketDisciplineInput: document.getElementById('bracketDisciplineInput'),
    bracketContainer: document.getElementById('bracketContainer'),
    matchForm: document.getElementById('matchForm'),
    matchDiscipline: document.getElementById('matchDiscipline'),
    matchFormat: document.getElementById('matchFormat'),
    matchGroupA: document.getElementById('matchGroupA'),
    matchGroupB: document.getElementById('matchGroupB'),
    groupBWrapper: document.getElementById('groupBWrapper'),
    matchScoreA: document.getElementById('matchScoreA'),
    matchScoreB: document.getElementById('matchScoreB'),
    scoreBWrapper: document.getElementById('scoreBWrapper'),
    matchFairPlay: document.getElementById('matchFairPlay'),
    matchNotes: document.getElementById('matchNotes'),
    rulesForm: document.getElementById('rulesForm'),
    ruleWin: document.getElementById('ruleWin'),
    ruleDraw: document.getElementById('ruleDraw'),
    ruleLoss: document.getElementById('ruleLoss'),
    addGroupForm: document.getElementById('addGroupForm'),
    newGroupName: document.getElementById('newGroupName'),
    newGroupPool: document.getElementById('newGroupPool'),
    newGroupColor: document.getElementById('newGroupColor'),
    btnExportCsv: document.getElementById('btnExportCsv'),
    btnExportParticipantsCsv: document.getElementById('btnExportParticipantsCsv'),
    btnExportJson: document.getElementById('btnExportJson'),
    participantGroupFilter: document.getElementById('participantGroupFilter'),
    participantSearchInput: document.getElementById('participantSearchInput'),
    participantFormTitle: document.getElementById('participantFormTitle'),
    participantForm: document.getElementById('participantForm'),
    pEditId: document.getElementById('pEditId'),
    pName: document.getElementById('pName'),
    pGroup: document.getElementById('pGroup'),
    pRole: document.getElementById('pRole'),
    pStatus: document.getElementById('pStatus'),
    avatarPicker: document.getElementById('avatarPicker'),
    pAvatarUrl: document.getElementById('pAvatarUrl'),
    btnSaveParticipant: document.getElementById('btnSaveParticipant'),
    btnCancelEditParticipant: document.getElementById('btnCancelEditParticipant'),
    bulkImportForm: document.getElementById('bulkImportForm'),
    bulkImportText: document.getElementById('bulkImportText'),
    btnFillSampleBulk: document.getElementById('btnFillSampleBulk'),
    participantsCount: document.getElementById('participantsCount'),
    participantsGrid: document.getElementById('participantsGrid'),
    settingsForm: document.getElementById('settingsForm'),
    settingSchoolName: document.getElementById('settingSchoolName'),
    settingPrivacyMode: document.getElementById('settingPrivacyMode'),
    qrMatrixContainer: document.getElementById('qrMatrixContainer'),
    shareUrlText: document.getElementById('shareUrlText'),
    btnCopyShareUrl: document.getElementById('btnCopyShareUrl'),
    copyFeedback: document.getElementById('copyFeedback'),
    btnLoadDemo: document.getElementById('btnLoadDemo'),
    btnResetAll: document.getElementById('btnResetAll'),
    footerSchoolName: document.getElementById('footerSchoolName')
  };

  function getGroupById(tournament, groupId) {
    return tournament.groups.find((item) => item.id === groupId) || null;
  }

  function getGroupNameById(tournament, groupId) {
    const g = getGroupById(tournament, groupId);
    return g ? g.name : 'Grupo';
  }

  function renderAvatarBadge(participantOrPreset, fallbackName = '') {
    const presets = window.AstroStorage.AVATAR_PRESETS;
    const presetId = typeof participantOrPreset === 'string'
      ? participantOrPreset
      : (participantOrPreset.avatarPreset || 'initials');
    const avatarUrl = typeof participantOrPreset === 'object' ? (participantOrPreset.avatarUrl || '') : '';
    const displayName = typeof participantOrPreset === 'object' ? participantOrPreset.displayName : fallbackName;

    const preset = presets.find((p) => p.id === presetId) || presets[0];

    if (avatarUrl) {
      return `<span class="avatar-badge" style="background:${preset.color}"><img src="${avatarUrl}" alt="${displayName}" onerror="this.remove();" /></span>`;
    }

    const content = presetId === 'initials'
      ? window.AstroIntercursos.getInitials(displayName || preset.symbol)
      : preset.symbol;

    return `<span class="avatar-badge" style="background:${preset.color}">${content}</span>`;
  }

  function renderAvatarPicker() {
    const presets = window.AstroStorage.AVATAR_PRESETS;
    els.avatarPicker.innerHTML = presets
      .map((p) => {
        const selected = p.id === selectedAvatarPreset ? 'selected' : '';
        return `
          <button type="button" class="avatar-choice ${selected}" data-preset="${p.id}">
            <span>${p.symbol}</span>
            <span>${p.label}</span>
          </button>
        `;
      })
      .join('');

    els.avatarPicker.querySelectorAll('.avatar-choice').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedAvatarPreset = btn.getAttribute('data-preset');
        renderAvatarPicker();
      });
    });
  }

  function resetParticipantEditor() {
    els.pEditId.value = '';
    els.pName.value = '';
    els.pRole.value = 'Jugador';
    els.pStatus.value = 'activo';
    els.pAvatarUrl.value = '';
    selectedAvatarPreset = 'initials';
    els.participantFormTitle.textContent = 'Registrar Participante';
    els.btnSaveParticipant.textContent = 'Guardar Participante';
    els.btnCancelEditParticipant.classList.add('hidden');
    renderAvatarPicker();
  }

  function startEditParticipant(participant) {
    els.pEditId.value = participant.id;
    els.pName.value = participant.displayName;
    els.pGroup.value = participant.groupId;
    els.pRole.value = participant.role || 'Jugador';
    els.pStatus.value = participant.status || 'activo';
    els.pAvatarUrl.value = participant.avatarUrl || '';
    selectedAvatarPreset = participant.avatarPreset || 'initials';
    els.participantFormTitle.textContent = `Editando: ${participant.displayName}`;
    els.btnSaveParticipant.textContent = 'Actualizar Participante';
    els.btnCancelEditParticipant.classList.remove('hidden');
    renderAvatarPicker();
    els.pName.focus();
  }

  function renderQrVisual() {
    const shareUrl = window.location.href;
    els.shareUrlText.textContent = shareUrl;
    let hash = 0;
    for (let i = 0; i < shareUrl.length; i += 1) {
      hash = ((hash << 5) - hash) + shareUrl.charCodeAt(i);
      hash |= 0;
    }
    const cells = [];
    for (let r = 0; r < 7; r += 1) {
      for (let c = 0; c < 7; c += 1) {
        const isCorner = (r < 2 && c < 2) || (r < 2 && c > 4) || (r > 4 && c < 2);
        const bit = isCorner || (((Math.abs(hash) >> ((r * 7 + c) % 24)) & 1) === 1);
        cells.push(`<span class="qr-cell ${bit ? 'dark' : ''}"></span>`);
      }
    }
    els.qrMatrixContainer.innerHTML = cells.join('');
  }

  function updateConnectionUi() {
    const online = navigator.onLine;
    els.connectionStatus.className = `status-pill ${online ? 'status-online' : 'status-offline'}`;
    els.connectionText.textContent = online ? 'En línea' : 'Sin conexión (Modo local)';
    els.syncQueueCount.textContent = String(state.syncQueue.length);
  }

  function applyRegionalLabels(tournament) {
    const singular = tournament.groupLabelSingular || 'Curso';
    const plural = tournament.groupLabelPlural || 'Cursos';
    document.querySelectorAll('.label-group-singular').forEach((el) => {
      el.textContent = singular;
    });
    document.querySelectorAll('.label-group-plural').forEach((el) => {
      el.textContent = plural;
    });
    els.tournamentModeInfo.textContent = `Nomenclatura: ${singular} · Reglas: ${tournament.rules.win}V / ${tournament.rules.draw}E / ${tournament.rules.loss}P`;
  }

  function populateTournamentSelector() {
    els.tournamentSelect.innerHTML = state.tournaments
      .map((t) => `<option value="${t.id}" ${t.id === state.activeTournamentId ? 'selected' : ''}>${t.name}</option>`)
      .join('');
  }

  function populateGroupSelects(tournament) {
    const optionsHtml = tournament.groups
      .map((g) => `<option value="${g.id}">${g.name}${g.pool ? ` (${g.pool})` : ''}</option>`)
      .join('');

    els.matchGroupA.innerHTML = optionsHtml;
    els.matchGroupB.innerHTML = optionsHtml;
    if (tournament.groups.length > 1) {
      els.matchGroupB.selectedIndex = 1;
    }

    const currentPGroup = els.pGroup.value;
    els.pGroup.innerHTML = optionsHtml;
    if (Array.from(els.pGroup.options).some((o) => o.value === currentPGroup)) {
      els.pGroup.value = currentPGroup;
    }

    const currentFilter = els.participantGroupFilter.value;
    els.participantGroupFilter.innerHTML = `<option value="ALL">Todos los grupos</option>${optionsHtml}`;
    if (Array.from(els.participantGroupFilter.options).some((o) => o.value === currentFilter)) {
      els.participantGroupFilter.value = currentFilter;
    }
  }

  function populatePoolAndDisciplineFilters(tournament) {
    const pools = Array.from(new Set(tournament.groups.map((g) => g.pool || 'General'))).filter(Boolean);
    const currentPool = els.publicPoolFilter.value;
    els.publicPoolFilter.innerHTML = `<option value="ALL">Todas las series / lotes</option>${pools
      .map((p) => `<option value="${p}">${p}</option>`)
      .join('')}`;
    if (pools.includes(currentPool)) {
      els.publicPoolFilter.value = currentPool;
    }

    const disciplines = Array.from(new Set(tournament.matches.map((m) => m.discipline))).filter(Boolean);
    const currentDisc = els.publicDisciplineFilter.value;
    els.publicDisciplineFilter.innerHTML = `<option value="ALL">Todas las disciplinas</option>${disciplines
      .map((d) => `<option value="${d}">${d}</option>`)
      .join('')}`;
    if (disciplines.includes(currentDisc)) {
      els.publicDisciplineFilter.value = currentDisc;
    }
  }

  function renderStandingRowHtml(row, idx) {
    const rankClass = idx === 0 ? 'rank-1' : idx === 1 ? 'rank-2' : idx === 2 ? 'rank-3' : '';
    return `
      <div class="standing-row">
        <div class="standing-left">
          <span class="rank-num ${rankClass}">${idx + 1}</span>
          <span class="group-swatch" style="background:${row.color}"></span>
          <div>
            <div class="standing-title">
              ${row.name}
              <span class="pool-pill">${row.pool || 'General'}</span>
            </div>
            <div class="standing-sub">${row.played} pruebas · ${row.wins} ganados · ${row.draws} empates</div>
          </div>
        </div>
        <div class="standing-points">${row.points} pts</div>
      </div>
    `;
  }

  function renderDashboard(tournament) {
    const standings = window.AstroIntercursos.computeStandings(tournament);
    const activeParticipants = tournament.participants.filter((p) => p.status === 'activo');

    els.kpisGrid.innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">${tournament.groupLabelPlural}</div>
        <div class="kpi-value">${tournament.groups.length}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Participantes activos</div>
        <div class="kpi-value">${activeParticipants.length}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Pruebas / Encuentros</div>
        <div class="kpi-value">${tournament.matches.length}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Líder actual</div>
        <div class="kpi-value">${standings[0] ? standings[0].name : '—'}</div>
      </div>
    `;

    const q = (els.publicSearchInput.value || '').trim().toLowerCase();
    const poolFilter = els.publicPoolFilter.value;

    const filteredStandings = standings.filter((row) => {
      const okPool = poolFilter === 'ALL' || (row.pool || 'General') === poolFilter;
      const okQuery = !q || row.name.toLowerCase().includes(q) || (row.pool || '').toLowerCase().includes(q);
      return okPool && okQuery;
    });

    if (!filteredStandings.length) {
      els.standingsContainer.innerHTML = `<p class="muted-text">No hay grupos que coincidan con el filtro aplicado.</p>`;
    } else if (groupByPool) {
      const grouped = new Map();
      filteredStandings.forEach((row) => {
        const key = row.pool || 'General';
        if (!grouped.has(key)) grouped.set(key, []);
        grouped.get(key).push(row);
      });

      els.standingsContainer.innerHTML = Array.from(grouped.entries())
        .map(([poolName, rows]) => {
          const totalPoolPts = rows.reduce((acc, r) => acc + r.points, 0);
          return `
            <div class="pool-section">
              <div class="pool-section-header">
                <span class="pool-section-title">${poolName}</span>
                <span class="badge-soft">${rows.length} grupos · ${totalPoolPts} pts acumulados</span>
              </div>
              ${rows.map((r, i) => renderStandingRowHtml(r, i)).join('')}
            </div>
          `;
        })
        .join('');
    } else {
      els.standingsContainer.innerHTML = filteredStandings
        .map((row, idx) => renderStandingRowHtml(row, idx))
        .join('');
    }

    const discFilter = els.publicDisciplineFilter.value;
    const filteredMatches = tournament.matches.filter((m) => {
      const matchesDisc = discFilter === 'ALL' || m.discipline === discFilter;
      const grpA = getGroupById(tournament, m.groupAId);
      const grpB = m.groupBId ? getGroupById(tournament, m.groupBId) : null;
      const okPool =
        poolFilter === 'ALL' ||
        (grpA && (grpA.pool || 'General') === poolFilter) ||
        (grpB && (grpB.pool || 'General') === poolFilter);
      const nameA = grpA ? grpA.name.toLowerCase() : '';
      const nameB = grpB ? grpB.name.toLowerCase() : '';
      const matchesQuery = !q || m.discipline.toLowerCase().includes(q) || nameA.includes(q) || nameB.includes(q);
      return matchesDisc && okPool && matchesQuery;
    });

    els.matchesCountLabel.textContent = `${filteredMatches.length} registros`;
    els.recentMatchesContainer.innerHTML = filteredMatches.length
      ? filteredMatches
          .slice(0, 8)
          .map((m) => {
            const gA = getGroupNameById(tournament, m.groupAId);
            const isDuel = m.format === 'duelo';
            const gB = isDuel ? getGroupNameById(tournament, m.groupBId) : '';
            const label = isDuel ? `${gA} vs ${gB}` : `${gA} (Puntaje directo)`;
            const scoreText = isDuel ? `${m.scoreA} - ${m.scoreB}` : `${m.scoreA} pts`;
            return `
              <div class="match-item">
                <div>
                  <div class="match-discipline">${m.discipline}</div>
                  <div class="match-teams">${label}</div>
                  ${m.notes ? `<div class="standing-sub">${m.notes}</div>` : ''}
                </div>
                <div class="match-score">${scoreText}</div>
              </div>
            `;
          })
          .join('')
      : `<p class="muted-text">Aún no hay resultados registrados con este filtro.</p>`;

    els.recognitionsContainer.innerHTML = tournament.groups
      .map(
        (g) => `
        <div class="recognition-card">
          <div class="recognition-title">${g.name} · +${g.bonusPoints || 0} bono Fair Play</div>
          <div class="standing-sub">${g.fairPlayNote || 'Convivencia y participación activa'}</div>
        </div>
      `
      )
      .join('');
  }

  function renderBrackets(tournament) {
    const brackets = tournament.brackets || [];
    if (!brackets.length) {
      els.bracketContainer.innerHTML = `<div class="card"><p class="muted-text">Aún no se han generado llaves para este intercurso. Escribe una disciplina y presiona <strong>Generar Llaves</strong>.</p></div>`;
      return;
    }

    els.bracketContainer.innerHTML = brackets
      .map((brk) => {
        const rounds = brk.rounds || [];
        const lastRound = rounds[rounds.length - 1];
        const canAdvance =
          lastRound &&
          lastRound.pairs.length > 1 &&
          lastRound.pairs.every((slot) => Boolean(slot.winnerId));

        const finalWinnerId =
          lastRound &&
          lastRound.pairs.length === 1 &&
          lastRound.pairs[0].winnerId
            ? lastRound.pairs[0].winnerId
            : null;
        const championGroup = finalWinnerId ? getGroupById(tournament, finalWinnerId) : null;

        const roundsHtml = rounds
          .map((round) => {
            const slotsHtml = round.pairs
              .map((slot) => {
                const gA = getGroupById(tournament, slot.groupAId);
                const gB = slot.groupBId ? getGroupById(tournament, slot.groupBId) : null;
                const winA = slot.winnerId && gA && slot.winnerId === gA.id ? 'winner' : '';
                const winB = slot.winnerId && gB && slot.winnerId === gB.id ? 'winner' : '';

                return `
                  <div class="bracket-slot">
                    <button type="button" class="bracket-team-btn ${winA}" data-bracket="${brk.id}" data-round="${round.roundNumber}" data-slot="${slot.id}" data-winner="${gA ? gA.id : ''}">
                      <span>${gA ? gA.name : 'Pendiente'}</span>
                      <span>${winA ? 'Ganador ✓' : 'Elegir'}</span>
                    </button>
                    ${
                      gB
                        ? `<button type="button" class="bracket-team-btn ${winB}" data-bracket="${brk.id}" data-round="${round.roundNumber}" data-slot="${slot.id}" data-winner="${gB.id}">
                            <span>${gB.name}</span>
                            <span>${winB ? 'Ganador ✓' : 'Elegir'}</span>
                          </button>`
                        : `<div class="standing-sub">Pase directo por ronda impar</div>`
                    }
                  </div>
                `;
              })
              .join('');

            return `
              <div class="bracket-round-col">
                <div class="bracket-round-title">${round.label}</div>
                ${slotsHtml}
              </div>
            `;
          })
          .join('');

        return `
          <div class="bracket-card">
            <div class="card-header">
              <h3>${brk.discipline}</h3>
              <div class="action-row">
                <span class="badge-soft">${rounds.length} ${rounds.length === 1 ? 'ronda' : 'rondas'}</span>
                ${
                  canAdvance
                    ? `<button type="button" class="btn btn-primary btn-sm btn-advance-round" data-bracket="${brk.id}">Generar Siguiente Ronda</button>`
                    : ''
                }
              </div>
            </div>
            <div class="bracket-rounds-wrap">${roundsHtml}</div>
            ${
              championGroup
                ? `<div class="champion-banner">🏆 Campeón de ${brk.discipline}: ${championGroup.name}</div>`
                : ''
            }
          </div>
        `;
      })
      .join('');

    els.bracketContainer.querySelectorAll('.bracket-team-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bracketId = btn.getAttribute('data-bracket');
        const roundNumber = btn.getAttribute('data-round');
        const slotId = btn.getAttribute('data-slot');
        const winnerId = btn.getAttribute('data-winner');
        if (!winnerId) return;
        window.AstroIntercursos.setBracketWinner(tournament, state, bracketId, roundNumber, slotId, winnerId);
        renderAll();
      });
    });

    els.bracketContainer.querySelectorAll('.btn-advance-round').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bracketId = btn.getAttribute('data-bracket');
        window.AstroIntercursos.advanceBracketRound(tournament, state, bracketId);
        renderAll();
      });
    });
  }

  function renderParticipants(tournament) {
    const groupFilter = els.participantGroupFilter.value;
    const search = (els.participantSearchInput.value || '').trim().toLowerCase();
    const privacyMode = state.settings?.privacyMode || 'visible';

    const list = tournament.participants.filter((p) => {
      const okGroup = groupFilter === 'ALL' || p.groupId === groupFilter;
      const okSearch =
        !search ||
        p.displayName.toLowerCase().includes(search) ||
        p.role.toLowerCase().includes(search);
      return okGroup && okSearch;
    });

    els.participantsCount.textContent = String(list.length);
    els.participantsGrid.innerHTML = list.length
      ? list
          .map((p) => {
            const groupName = getGroupNameById(tournament, p.groupId);
            const shownName = window.AstroIntercursos.formatPublicName(p.displayName, privacyMode);
            return `
              <div class="participant-card">
                <div class="participant-top">
                  <div class="participant-info">
                    ${renderAvatarBadge(p)}
                    <div style="min-width:0">
                      <div class="participant-name" title="${p.displayName}">${shownName}</div>
                      <div class="participant-meta">${groupName} · ${p.role}</div>
                    </div>
                  </div>
                  <span class="status-chip status-${p.status}">${p.status}</span>
                </div>
                <div class="participant-actions no-print">
                  <select class="status-select-mini participant-status-select" data-id="${p.id}" aria-label="Cambiar estado de ${p.displayName}">
                    <option value="activo" ${p.status === 'activo' ? 'selected' : ''}>Activo</option>
                    <option value="suspendido" ${p.status === 'suspendido' ? 'selected' : ''}>Suspendido</option>
                    <option value="eliminado" ${p.status === 'eliminado' ? 'selected' : ''}>Eliminado</option>
                  </select>
                  <div class="action-row">
                    <button type="button" class="btn btn-secondary btn-xs btn-edit-participant" data-id="${p.id}">Editar</button>
                    <button type="button" class="btn btn-danger-outline btn-xs btn-delete-participant" data-id="${p.id}">Eliminar</button>
                  </div>
                </div>
              </div>
            `;
          })
          .join('')
      : `<p class="muted-text">No hay participantes registrados con este filtro.</p>`;

    els.participantsGrid.querySelectorAll('.participant-status-select').forEach((sel) => {
      sel.addEventListener('change', (e) => {
        const id = sel.getAttribute('data-id');
        window.AstroIntercursos.updateParticipant(tournament, state, id, { status: e.target.value });
        renderAll();
      });
    });

    els.participantsGrid.querySelectorAll('.btn-edit-participant').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const found = tournament.participants.find((item) => item.id === id);
        if (found) startEditParticipant(found);
      });
    });

    els.participantsGrid.querySelectorAll('.btn-delete-participant').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        if (els.pEditId.value === id) resetParticipantEditor();
        window.AstroIntercursos.deleteParticipant(tournament, state, id);
        renderAll();
      });
    });
  }

  function renderSettings() {
    els.settingSchoolName.value = state.settings?.schoolName || '';
    els.settingPrivacyMode.value = state.settings?.privacyMode || 'initials_surname';
    els.footerSchoolName.textContent = state.settings?.schoolName || '';
    renderQrVisual();
  }

  function renderAll() {
    const tournament = window.AstroIntercursos.getActiveTournament(state);
    els.ruleWin.value = tournament.rules.win;
    els.ruleDraw.value = tournament.rules.draw;
    els.ruleLoss.value = tournament.rules.loss;

    updateConnectionUi();
    populateTournamentSelector();
    applyRegionalLabels(tournament);
    populateGroupSelects(tournament);
    populatePoolAndDisciplineFilters(tournament);
    renderDashboard(tournament);
    renderBrackets(tournament);
    renderParticipants(tournament);
    renderSettings();
  }

  // Navegación entre pestañas
  els.navTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const targetView = tab.getAttribute('data-view');
      els.navTabs.forEach((t) => t.classList.toggle('active', t === tab));
      els.viewSections.forEach((sec) => {
        sec.classList.toggle('active', sec.id === `view-${targetView}`);
      });
    });
  });

  // Agrupación visual por Serie / Lote en tablero
  els.btnTogglePoolGrouping.addEventListener('click', () => {
    groupByPool = !groupByPool;
    els.btnTogglePoolGrouping.classList.toggle('active-toggle', groupByPool);
    els.btnTogglePoolGrouping.setAttribute('aria-pressed', String(groupByPool));
    els.btnTogglePoolGrouping.textContent = groupByPool ? 'Vista General Única' : 'Agrupar por Serie/Lote';
    renderDashboard(window.AstroIntercursos.getActiveTournament(state));
  });

  // Generar llaves
  els.bracketGeneratorForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const tournament = window.AstroIntercursos.getActiveTournament(state);
    window.AstroIntercursos.generateBracket(tournament, state, els.bracketDisciplineInput.value);
    els.bracketDisciplineInput.value = '';
    renderAll();
  });

  // Cambio de torneo activo
  els.tournamentSelect.addEventListener('change', (e) => {
    state.activeTournamentId = e.target.value;
    window.AstroStorage.saveState(state);
    resetParticipantEditor();
    renderAll();
  });

  // Nuevo torneo
  els.btnNewTournamentModal.addEventListener('click', () => {
    els.newTournamentPanel.classList.remove('hidden');
  });
  els.btnCancelNewTournament.addEventListener('click', () => {
    els.newTournamentPanel.classList.add('hidden');
  });
  els.newTournamentForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const [singular, plural] = els.tGroupLabel.value.split('|');
    const groupsList = els.tInitialGroups.value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    window.AstroIntercursos.createTournament(state, {
      name: els.tName.value,
      groupLabelSingular: singular,
      groupLabelPlural: plural,
      initialGroups: groupsList.length ? groupsList : ['Grupo A', 'Grupo B']
    });
    els.newTournamentForm.reset();
    els.newTournamentPanel.classList.add('hidden');
    resetParticipantEditor();
    renderAll();
  });

  // Formato de encuentro vs puntaje directo
  els.matchFormat.addEventListener('change', () => {
    const isDuel = els.matchFormat.value === 'duelo';
    els.groupBWrapper.classList.toggle('hidden', !isDuel);
    els.scoreBWrapper.classList.toggle('hidden', !isDuel);
  });

  // Guardar resultado
  els.matchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const tournament = window.AstroIntercursos.getActiveTournament(state);
    window.AstroIntercursos.recordMatch(tournament, state, {
      discipline: els.matchDiscipline.value,
      format: els.matchFormat.value,
      groupAId: els.matchGroupA.value,
      groupBId: els.matchGroupB.value,
      scoreA: els.matchScoreA.value,
      scoreB: els.matchScoreB.value,
      fairPlayBonus: els.matchFairPlay.value,
      notes: els.matchNotes.value
    });
    els.matchDiscipline.value = '';
    els.matchScoreA.value = '0';
    els.matchScoreB.value = '0';
    els.matchFairPlay.value = '0';
    els.matchNotes.value = '';
    renderAll();
  });

  // Actualizar reglas
  els.rulesForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const tournament = window.AstroIntercursos.getActiveTournament(state);
    tournament.rules = {
      win: Number(els.ruleWin.value) || 0,
      draw: Number(els.ruleDraw.value) || 0,
      loss: Number(els.ruleLoss.value) || 0
    };
    window.AstroStorage.saveState(state);
    renderAll();
  });

  // Agregar grupo/curso
  els.addGroupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!els.newGroupName.value.trim()) return;
    const tournament = window.AstroIntercursos.getActiveTournament(state);
    window.AstroIntercursos.addGroup(tournament, state, {
      name: els.newGroupName.value,
      pool: els.newGroupPool.value,
      color: els.newGroupColor.value
    });
    els.newGroupName.value = '';
    els.newGroupPool.value = '';
    renderAll();
  });

  // Registrar o actualizar participante
  els.participantForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const tournament = window.AstroIntercursos.getActiveTournament(state);
    const editId = els.pEditId.value;

    if (editId) {
      window.AstroIntercursos.updateParticipant(tournament, state, editId, {
        groupId: els.pGroup.value,
        displayName: els.pName.value,
        role: els.pRole.value,
        status: els.pStatus.value,
        avatarPreset: selectedAvatarPreset,
        avatarUrl: els.pAvatarUrl.value
      });
    } else {
      window.AstroIntercursos.addParticipant(tournament, state, {
        groupId: els.pGroup.value,
        displayName: els.pName.value,
        role: els.pRole.value,
        status: els.pStatus.value,
        avatarPreset: selectedAvatarPreset,
        avatarUrl: els.pAvatarUrl.value
      });
    }

    resetParticipantEditor();
    renderAll();
  });

  els.btnCancelEditParticipant.addEventListener('click', () => {
    resetParticipantEditor();
  });

  // Carga masiva
  els.btnFillSampleBulk.addEventListener('click', () => {
    els.bulkImportText.value = [
      'Ana Torres, 3er Grado A, Capitán, star',
      'Bruno Vega, 3er Grado A, Jugador, bolt',
      'Elena Díaz, 3er Grado B, Capitán, leaf',
      'Felipe Ruiz, 4to Grado B, Jugador, trophy'
    ].join('\n');
  });

  els.bulkImportForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const tournament = window.AstroIntercursos.getActiveTournament(state);
    const count = window.AstroIntercursos.bulkImportParticipants(tournament, state, els.bulkImportText.value);
    if (count > 0) {
      els.bulkImportText.value = '';
      renderAll();
    }
  });

  // Filtros en vivo
  els.publicSearchInput.addEventListener('input', () => {
    renderDashboard(window.AstroIntercursos.getActiveTournament(state));
  });
  els.publicPoolFilter.addEventListener('change', () => {
    renderDashboard(window.AstroIntercursos.getActiveTournament(state));
  });
  els.publicDisciplineFilter.addEventListener('change', () => {
    renderDashboard(window.AstroIntercursos.getActiveTournament(state));
  });
  els.participantGroupFilter.addEventListener('change', () => {
    renderParticipants(window.AstroIntercursos.getActiveTournament(state));
  });
  els.participantSearchInput.addEventListener('input', () => {
    renderParticipants(window.AstroIntercursos.getActiveTournament(state));
  });

  // Ajustes y enlace QR
  els.settingsForm.addEventListener('submit', (e) => {
    e.preventDefault();
    state.settings = {
      schoolName: els.settingSchoolName.value.trim(),
      privacyMode: els.settingPrivacyMode.value
    };
    window.AstroStorage.saveState(state);
    renderAll();
  });

  els.btnCopyShareUrl.addEventListener('click', () => {
    const url = window.location.href;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(() => {
        els.copyFeedback.textContent = 'Enlace copiado';
      }).catch(() => {
        els.copyFeedback.textContent = 'Copia el enlace desde la barra';
      });
    } else {
      els.copyFeedback.textContent = 'Copia el enlace desde la barra';
    }
  });

  // Demo y reinicio
  els.btnLoadDemo.addEventListener('click', () => {
    state = window.AstroStorage.createDemoState();
    window.AstroStorage.saveState(state);
    resetParticipantEditor();
    renderAll();
  });

  els.btnResetAll.addEventListener('click', () => {
    state = window.AstroStorage.resetAllState();
    resetParticipantEditor();
    renderAll();
  });

  // Exportar e imprimir
  els.btnExportCsv.addEventListener('click', () => {
    window.AstroExport.exportStandingsCsv(window.AstroIntercursos.getActiveTournament(state));
  });
  els.btnExportParticipantsCsv.addEventListener('click', () => {
    window.AstroExport.exportParticipantsCsv(window.AstroIntercursos.getActiveTournament(state));
  });
  els.btnExportJson.addEventListener('click', () => {
    window.AstroExport.exportStateJson(state);
  });
  els.btnPrintReport.addEventListener('click', () => {
    window.print();
  });

  // Sincronización y estado de red
  els.btnSyncNow.addEventListener('click', () => {
    window.AstroStorage.flushSyncQueue(state);
    updateConnectionUi();
  });
  window.addEventListener('online', updateConnectionUi);
  window.addEventListener('offline', updateConnectionUi);

  // Registro de Service Worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch((err) => {
        console.warn('Service Worker no registrado:', err);
      });
    });
  }

  renderAvatarPicker();
  renderAll();
})();
