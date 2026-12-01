// HeadSpa 循序圖產生器：讀取 window.SEQ 設定，畫成 SVG（配色與權限表一致）
(function () {
  const C = {
    member:    { line: '#4b44b8', bg: '#eceafd', text: '#3e3393' },
    therapist: { line: '#2a64a3', bg: '#e4f0fc', text: '#1f4f8a' },
    shared:    { line: '#2d7a60', bg: '#dcf5ec', text: '#1f6650' },
    system:    { line: '#a8472a', bg: '#fdece6', text: '#8a3a1d' },
  };
  const cfg = window.SEQ;
  const W = 1000, L = 30, R = 30;
  const n = cfg.participants.length;
  const gap = (W - L - R) / n;
  const cx = i => L + gap * i + gap / 2;
  const boxW = gap - 14, boxH = 62;
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

  let y = 20 + boxH + 34;
  const parts = [];
  const add = s => parts.push(s);

  for (const step of cfg.steps) {
    const c = C[step.color];
    add(`<rect x="${L - 6}" y="${y}" width="${W - L - R + 12}" height="32" rx="8" fill="${c.bg}" stroke="${c.line}" stroke-width="1.3"/>`);
    add(`<text x="${L + 10}" y="${y + 22}" font-size="15" font-weight="800" fill="${c.text}">${esc(step.title)}</text>`);
    y += 32 + 30;

    for (const m of step.msgs) {
      const col = C[m.color || step.color];
      const sw = m.bold ? 3 : 1.5;
      const fs = m.bold ? 15 : 13.5;
      const fw = m.bold ? 800 : 400;
      const head = m.bold ? 9 : 6;
      if (m.self) {
        const x = cx(m.f);
        add(`<path d="M${x},${y} h34 v20 h-30" fill="none" stroke="${col.line}" stroke-width="${sw}"/>`);
        add(`<path d="M${x + 4 + head},${y + 20 - head * .7} L${x + 4},${y + 20} L${x + 4 + head},${y + 20 + head * .7}" fill="none" stroke="${col.line}" stroke-width="${sw}"/>`);
        add(`<text class="ml" x="${x + 42}" y="${y + 15}" font-size="${fs}" font-weight="${fw}" fill="#333">${esc(m.label)}</text>`);
        y += 64;
        continue;
      }
      const x1 = cx(m.f), x2 = cx(m.t), dir = x2 > x1 ? 1 : -1;
      const xe = x2 - dir * 4;
      const dash = m.ret ? ' stroke-dasharray="6 5"' : '';
      add(`<line x1="${x1}" y1="${y}" x2="${xe}" y2="${y}" stroke="${col.line}" stroke-width="${sw}"${dash}/>`);
      add(`<path d="M${xe - dir * head * 1.3},${y - head * .8} L${xe},${y} L${xe - dir * head * 1.3},${y + head * .8}" fill="none" stroke="${col.line}" stroke-width="${sw}"/>`);
      const mid = (x1 + x2) / 2;
      add(`<text class="ml" x="${mid}" y="${y - 7}" text-anchor="middle" font-size="${fs}" font-weight="${fw}" fill="#333">${esc(m.label)}</text>`);
      y += 40;
    }
    y += 26;
  }
  const lifeEnd = y;

  // 參與者與生命線
  const heads = cfg.participants.map((p, i) => {
    const x = cx(i);
    const hl = p.hl ? C[p.hl] : null;
    const fill = hl ? hl.bg : '#f7f6f3', stroke = hl ? hl.line : '#d6d3cb', sw = hl ? 2 : 1.2;
    const t1 = hl ? hl.text : '#333', t2 = hl ? hl.text : '#777', fw = hl ? 800 : 400;
    return `<line x1="${x}" y1="${20 + boxH}" x2="${x}" y2="${lifeEnd}" stroke="#bbb" stroke-width="1.1" stroke-dasharray="5 5"/>` +
      `<rect x="${x - boxW / 2}" y="20" width="${boxW}" height="${boxH}" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>` +
      `<text x="${x}" y="46" text-anchor="middle" font-size="15.5" font-weight="${fw}" fill="${t1}">${esc(p.zh)}</text>` +
      `<text x="${x}" y="70" text-anchor="middle" font-size="12.5" fill="${t2}">${esc(p.en)}</text>`;
  }).join('');

  let fy = lifeEnd + 36;
  const foot = cfg.notes.map((t, i) => `<text x="${L}" y="${fy + i * 24}" font-size="14" fill="#666">${esc(t)}</text>`).join('');
  const H = Math.ceil(fy + cfg.notes.length * 24 + 10);

  document.body.innerHTML =
    `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="'Noto Sans TC','Microsoft JhengHei','Segoe UI',sans-serif">` +
    heads + parts.join('') + foot + `</svg>`;
  // 標籤超出畫面左右邊界時往內推
  document.querySelectorAll('text.ml').forEach(t => {
    const b = t.getBBox(), x = parseFloat(t.getAttribute('x'));
    if (b.x < 10) t.setAttribute('x', x + (10 - b.x));
    else if (b.x + b.width > W - 10) t.setAttribute('x', x - (b.x + b.width - (W - 10)));
  });
  document.body.dataset.h = H;
})();
