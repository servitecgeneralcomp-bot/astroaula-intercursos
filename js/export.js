(() => {
  function escapeCsv(value) {
    const str = String(value ?? '');
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function slugifyTournament(tournament) {
    return (tournament.name || 'intercurso')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }

  function exportStandingsCsv(tournament) {
    const standings = window.AstroIntercursos.computeStandings(tournament);
    const groupLabel = tournament.groupLabelSingular || 'Curso';
    const headers = ['Posicion', groupLabel, 'Serie / Lote', 'Puntos Totales', 'PJ', 'PG', 'PE', 'PP', 'Observacion'];
    const rows = standings.map((row, index) => [
      index + 1,
      row.name,
      row.pool || 'General',
      row.points,
      row.played,
      row.wins,
      row.draws,
      row.losses,
      row.fairPlayNote || ''
    ]);

    const csv = [headers, ...rows]
      .map((r) => r.map(escapeCsv).join(','))
      .join('\n');

    downloadFile(`${slugifyTournament(tournament)}-posiciones.csv`, csv, 'text/csv;charset=utf-8;');
  }

  function exportParticipantsCsv(tournament) {
    const groupMap = new Map(tournament.groups.map((g) => [g.id, g]));
    const headers = ['Nombre', 'Grupo', 'Serie / Lote', 'Rol', 'Estado', 'Avatar'];
    const rows = (tournament.participants || []).map((p) => {
      const grp = groupMap.get(p.groupId);
      return [
        p.displayName,
        grp ? grp.name : 'Sin grupo',
        grp ? (grp.pool || 'General') : 'General',
        p.role,
        p.status,
        p.avatarUrl || p.avatarPreset || 'initials'
      ];
    });

    const csv = [headers, ...rows]
      .map((r) => r.map(escapeCsv).join(','))
      .join('\n');

    downloadFile(`${slugifyTournament(tournament)}-participantes.csv`, csv, 'text/csv;charset=utf-8;');
  }

  function exportStateJson(state) {
    const json = JSON.stringify(state, null, 2);
    downloadFile('astroaula-intercursos-v3-respaldo.json', json, 'application/json;charset=utf-8;');
  }

  window.AstroExport = {
    exportStandingsCsv,
    exportParticipantsCsv,
    exportStateJson
  };
})();
