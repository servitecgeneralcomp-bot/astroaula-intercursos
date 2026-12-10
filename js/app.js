(() => {
  let state = window.AstroStorage.loadState();
  let selectedAvatarPreset = 'initials';
  let groupByPool = false;

  const els = {
    connectionStatus: document.getElementById('connectionStatus'),
    connectionText: document.getElementById('connectionText'),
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
    footerSchoolName: document.getElementById('footerSchoolName'),
    bannerSchoolName: document.getElementById('bannerSchoolName'),
    publicNoticesCard: document.getElementById('publicNoticesCard'),
    publicNotices: document.getElementById('publicNotices'),
    gradeForm: document.getElementById('gradeForm'),
    gradeParticipant: document.getElementById('gradeParticipant'),
    gradeSubject: document.getElementById('gradeSubject'),
    gradeScore: document.getElementById('gradeScore'),
    gradeScale: document.getElementById('gradeScale'),
    gradeNote: document.getElementById('gradeNote'),
    gradeFormError: document.getElementById('gradeFormError'),
    gradesCount: document.getElementById('gradesCount'),
    gradesList: document.getElementById('gradesList'),
    messageForm: document.getElementById('messageForm'),
    messageBody: document.getElementById('messageBody'),
    messageVisibility: document.getElementById('messageVisibility'),
    messagesList: document.getElementById('messagesList')
  };

  function getGroupById(tournament, groupId) {
    return tournament.groups.find((item) => item.id === groupId) || null;
  }

  function getGroupNameById(tournament, groupId) {
    const g = getGroupById(tournament, groupId);
    return g ? g.name : 'Grupo';
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeColor(color) {
    return /^#[0-9a-fA-F]{6}$/.test(color || '') ? color : '#2563eb';
  }

  function safeAvatarUrl(url) {
    const value = String(url || '').trim();
    return /^https:\/\/[^\s"'<>]+$/i.test(value) ? value : '';
  }

  function safeStatus(status) {
    return ['activo', 'suspendido', 'eliminado'].includes(status) ? status : 'activo';
  }

  function renderAvatarBadge(participantOrPreset, fallbackName = '') {
    const presets = window.AstroStorage.AVATAR_PRESETS;
    const presetId = typeof participantOrPreset === 'string'
      ? participantOrPreset
      : (participantOrPreset.avatarPreset || 'initials');
    const avatarUrl = typeof participantOrPreset === 'object' ? safeAvatarUrl(participantOrPreset.avatarUrl) : '';
    const displayName = typeof participantOrPreset === 'object' ? participantOrPreset.displayName : fallbackName;

    const preset = presets.find((p) => p.id === presetId) || presets[0];
    const safeName = escapeHtml(displayName || 'Participante');

    if (avatarUrl) {
      return `<span class="avatar-badge" style="background:${safeColor(preset.color)}"><img src="${escapeHtml(avatarUrl)}" alt="${safeName}" onerror="this.remove();" /></span>`;
    }

    const content = presetId === 'initials'
      ? escapeHtml(window.AstroIntercursos.getInitials(displayName || preset.symbol))
      : escapeHtml(preset.symbol);

    return `<span class="avatar-badge" style="background:${safeColor(preset.color)}">${content}</span>`;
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
    const modules = window.AstroQr ? window.AstroQr.make(shareUrl) : null;
    if (!modules) {
      els.qrMatrixContainer.style.gridTemplateColumns = '';
      els.qrMatrixContainer.innerHTML = '<p class="muted-text">Este enlace es muy largo para un QR. Cópialo y compártelo.</p>';
      return;
    }
    els.qrMatrixContainer.style.gridTemplateColumns = `repeat(${modules.length}, 5px)`;
    const cells = [];
    modules.forEach((row) => {
      row.forEach((dark) => {
        cells.push(`<span class="qr-cell${dark ? ' dark' : ''}"></span>`);
      });
    });
    els.qrMatrixContainer.innerHTML = cells.join('');
  }

  function updateConnectionUi() {
    const online = navigator.onLine;
    els.connectionStatus.className = `status-pill ${online ? 'status-online' : 'status-offline'}`;
    els.connectionText.textContent = online
      ? 'Datos en este equipo'
      : 'Sin conexión · datos en este equipo';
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
      .map((t) => `<option value="${escapeHtml(t.id)}" ${t.id === state.activeTournamentId ? 'selected' : ''}>${escapeHtml(t.name)}</option>`)
      .join('');
  }

  function populateGroupSelects(tournament) {
    const optionsHtml = tournament.groups
      .map((g) => `<option value="${escapeHtml(g.id)}">${escapeHtml(g.name)}${g.pool ? ` (${escapeHtml(g.pool)})` : ''}</option>`)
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
      .map((p) => `<option value="${escapeHtml(p)}">${escapeHtml(p)}</option>`)
      .join('')}`;
    if (pools.includes(currentPool)) {
      els.publicPoolFilter.value = currentPool;
    }

    const disciplines = Array.from(new Set(tournament.matches.map((m) => m.discipline))).filter(Boolean);
    const currentDisc = els.publicDisciplineFilter.value;
    els.publicDisciplineFilter.innerHTML = `<option value="ALL">Todas las disciplinas</option>${disciplines
      .map((d) => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`)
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
          <span class="group-swatch" style="background:${safeColor(row.color)}"></span>
          <div>
            <div class="standing-title">
              ${escapeHtml(row.name)}
              <span class="pool-pill">${escapeHtml(row.pool || 'General')}</span>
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
        <div class="kpi-label">${escapeHtml(tournament.groupLabelPlural)}</div>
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
        <div class="kpi-value">${standings[0] ? escapeHtml(standings[0].name) : '—'}</div>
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
                <span class="pool-section-title">${escapeHtml(poolName)}</span>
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
                  <div class="match-discipline">${escapeHtml(m.discipline)}</div>
                  <div class="match-teams">${escapeHtml(label)}</div>
                  ${m.notes ? `<div class="standing-sub">${escapeHtml(m.notes)}</div>` : ''}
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
          <div class="recognition-title">${escapeHtml(g.name)} · +${Number(g.bonusPoints) || 0} bono Fair Play</div>
          <div class="standing-sub">${escapeHtml(g.fairPlayNote || 'Convivencia y participación activa')}</div>
        </div>
      `
      )
      .join('');

    const notices = (tournament.messages || []).filter((item) => item.visibility === 'tablero');
    els.publicNoticesCard.hidden = notices.length === 0;
    els.publicNotices.innerHTML = notices
      .map((item) => `<article class="notice-item tablero"><p>${escapeHtml(item.body)}</p></article>`)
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
                    <button type="button" class="bracket-team-btn ${winA}" data-bracket="${escapeHtml(brk.id)}" data-round="${round.roundNumber}" data-slot="${escapeHtml(slot.id)}" data-winner="${gA ? escapeHtml(gA.id) : ''}">
                      <span>${gA ? escapeHtml(gA.name) : 'Pendiente'}</span>
                      <span>${winA ? 'Ganador ✓' : 'Elegir'}</span>
                    </button>
                    ${
                      gB
                        ? `<button type="button" class="bracket-team-btn ${winB}" data-bracket="${escapeHtml(brk.id)}" data-round="${round.roundNumber}" data-slot="${escapeHtml(slot.id)}" data-winner="${escapeHtml(gB.id)}">
                            <span>${escapeHtml(gB.name)}</span>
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
                <div class="bracket-round-title">${escapeHtml(round.label)}</div>
                ${slotsHtml}
              </div>
            `;
          })
          .join('');

        return `
          <div class="bracket-card">
            <div class="card-header">
              <h3>${escapeHtml(brk.discipline)}</h3>
              <div class="action-row">
                <span class="badge-soft">${rounds.length} ${rounds.length === 1 ? 'ronda' : 'rondas'}</span>
                ${
                  canAdvance
                    ? `<button type="button" class="btn btn-primary btn-sm btn-advance-round" data-bracket="${escapeHtml(brk.id)}">Generar Siguiente Ronda</button>`
                    : ''
                }
              </div>
            </div>
            <div class="bracket-rounds-wrap">${roundsHtml}</div>
            ${
              championGroup
                ? `<div class="champion-banner">🏆 Campeón de ${escapeHtml(brk.discipline)}: ${escapeHtml(championGroup.name)}</div>`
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
            const groupName = escapeHtml(getGroupNameById(tournament, p.groupId));
            const shownName = escapeHtml(window.AstroIntercursos.formatPublicName(p.displayName, privacyMode));
            const status = safeStatus(p.status);
            return `
              <div class="participant-card">
                <div class="participant-top">
                  <div class="participant-info">
                    ${renderAvatarBadge(p)}
                    <div style="min-width:0">
                      <div class="participant-name" title="${escapeHtml(p.displayName)}">${shownName}</div>
                      <div class="participant-meta">${groupName} · ${escapeHtml(p.role)}</div>
                    </div>
                  </div>
                  <span class="status-chip status-${status}">${escapeHtml(status)}</span>
                </div>
                <div class="participant-actions no-print">
                  <select class="status-select-mini participant-status-select" data-id="${escapeHtml(p.id)}" aria-label="Cambiar estado de ${escapeHtml(p.displayName)}">
                    <option value="activo" ${status === 'activo' ? 'selected' : ''}>Activo</option>
                    <option value="suspendido" ${status === 'suspendido' ? 'selected' : ''}>Suspendido</option>
                    <option value="eliminado" ${status === 'eliminado' ? 'selected' : ''}>Eliminado</option>
                  </select>
                  <div class="action-row">
                    <button type="button" class="btn btn-secondary btn-xs btn-edit-participant" data-id="${escapeHtml(p.id)}">Editar</button>
                    <button type="button" class="btn btn-danger-outline btn-xs btn-delete-participant" data-id="${escapeHtml(p.id)}">Eliminar</button>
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

  function renderGrades(tournament) {
    const privacyMode = state.settings?.privacyMode || 'visible';
    const current = els.gradeParticipant.value;
    const options = (tournament.participants || [])
      .map((p) => {
        const name = window.AstroIntercursos.formatPublicName(p.displayName, privacyMode);
        const group = getGroupNameById(tournament, p.groupId);
        return `<option value="${escapeHtml(p.id)}">${escapeHtml(name)} · ${escapeHtml(group)}</option>`;
      })
      .join('');
    els.gradeParticipant.innerHTML = options;
    if (Array.from(els.gradeParticipant.options).some((option) => option.value === current)) {
      els.gradeParticipant.value = current;
    }

    const grades = tournament.grades || [];
    els.gradesCount.textContent = `${grades.length} ${grades.length === 1 ? 'nota' : 'notas'}`;
    els.gradesList.innerHTML = grades.length
      ? grades
          .map((grade) => {
            const participant = (tournament.participants || []).find((p) => p.id === grade.participantId);
            const name = participant
              ? window.AstroIntercursos.formatPublicName(participant.displayName, privacyMode)
              : 'Participante retirado';
            const when = new Date(grade.createdAt).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' });
            return `
              <article class="grade-item">
                <strong>${escapeHtml(name)} · ${escapeHtml(grade.subject)}</strong>
                <div>${escapeHtml(String(grade.score))} / ${escapeHtml(String(grade.scale))}</div>
                ${grade.note ? `<div class="standing-sub">${escapeHtml(grade.note)}</div>` : ''}
                <div class="grade-meta">
                  <span>${escapeHtml(when)}</span>
                  <button type="button" class="btn btn-danger-outline btn-xs btn-delete-grade" data-id="${escapeHtml(grade.id)}">Quitar</button>
                </div>
              </article>
            `;
          })
          .join('')
      : '<p class="muted-text">Aún no hay notas. Primero registra participantes.</p>';

    els.gradesList.querySelectorAll('.btn-delete-grade').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.AstroIntercursos.deleteGrade(tournament, state, btn.getAttribute('data-id'));
        renderAll();
      });
    });
  }

  function renderMessages(tournament) {
    const messages = tournament.messages || [];
    els.messagesList.innerHTML = messages.length
      ? messages
          .map((item) => {
            const label = item.visibility === 'mesa' ? 'Solo mesa de control' : 'Visible en el tablero';
            const when = new Date(item.createdAt).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' });
            return `
              <article class="notice-item ${item.visibility === 'mesa' ? 'mesa' : 'tablero'}">
                <p>${escapeHtml(item.body)}</p>
                <div class="notice-meta">
                  <span>${escapeHtml(label)} · ${escapeHtml(when)}</span>
                  <button type="button" class="btn btn-danger-outline btn-xs btn-delete-message" data-id="${escapeHtml(item.id)}">Quitar</button>
                </div>
              </article>
            `;
          })
          .join('')
      : '<p class="muted-text">No hay avisos en este intercurso.</p>';

    els.messagesList.querySelectorAll('.btn-delete-message').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.AstroIntercursos.deleteMessage(tournament, state, btn.getAttribute('data-id'));
        renderAll();
      });
    });
  }

  function renderSettings() {
    els.settingSchoolName.value = state.settings?.schoolName || '';
    els.settingPrivacyMode.value = state.settings?.privacyMode || 'initials_surname';
    const schoolName = state.settings?.schoolName || '';
    els.footerSchoolName.textContent = schoolName;
    els.bannerSchoolName.textContent = schoolName;
    els.bannerSchoolName.hidden = schoolName.length === 0;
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
    renderGrades(tournament);
    renderMessages(tournament);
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

  // Calificaciones y avisos
  els.gradeForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const tournament = window.AstroIntercursos.getActiveTournament(state);
    const saved = window.AstroIntercursos.addGrade(tournament, state, {
      participantId: els.gradeParticipant.value,
      subject: els.gradeSubject.value,
      score: els.gradeScore.value,
      scale: els.gradeScale.value,
      note: els.gradeNote.value
    });
    els.gradeFormError.hidden = Boolean(saved);
    if (!saved) return;
    els.gradeSubject.value = '';
    els.gradeScore.value = '';
    els.gradeNote.value = '';
    renderAll();
  });

  els.messageForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const tournament = window.AstroIntercursos.getActiveTournament(state);
    const saved = window.AstroIntercursos.addMessage(tournament, state, {
      body: els.messageBody.value,
      visibility: els.messageVisibility.value
    });
    if (!saved) return;
    els.messageBody.value = '';
    renderAll();
  });

  function confirmDemoReplace() {
    return window.confirm('La demostración sustituye el intercurso guardado en este navegador por un ejemplo con cursos y resultados. ¿Continuar?');
  }

  function applyDemoState() {
    state = window.AstroStorage.createDemoState();
    window.AstroStorage.saveState(state);
    resetParticipantEditor();
    renderAll();
  }

  // Demo y reinicio
  els.btnLoadDemo.addEventListener('click', () => {
    if (!confirmDemoReplace()) return;
    applyDemoState();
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

  window.addEventListener('online', updateConnectionUi);
  window.addEventListener('offline', updateConnectionUi);

  // Registro de Service Worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      var refreshed = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (refreshed) return;
        refreshed = true;
        window.location.reload();
      });
      navigator.serviceWorker.register('./sw.js').catch((err) => {
        console.warn('Service Worker no registrado:', err);
      });
    });
  }

  const openDemo = new URLSearchParams(window.location.search).get('demo') === '1';
  if (openDemo) {
    const cleanUrl = new URL(window.location.href);
    cleanUrl.searchParams.delete('demo');
    window.history.replaceState({}, '', cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
    if (confirmDemoReplace()) applyDemoState();
  }

  renderAvatarPicker();
  renderAll();
})();
