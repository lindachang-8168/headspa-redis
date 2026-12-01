// HeadSpa 活動圖小工具：用座標畫活動、判斷、泳道、箭頭（配色與權限表一致）
(function () {
  const C = {
    member:    { line: '#4b44b8', bg: '#eceafd', text: '#3e3393' },
    therapist: { line: '#2a64a3', bg: '#e4f0fc', text: '#1f4f8a' },
    shared:    { line: '#2d7a60', bg: '#dcf5ec', text: '#1f6650' },
    system:    { line: '#a8472a', bg: '#fdece6', text: '#8a3a1d' },
    grey:      { line: '#7a776f', bg: '#f2f0ea', text: '#4a4a4a' },
  };
  const out = [];
  const add = s => out.push(s);
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const MONO = "Consolas,'Cascadia Mono',monospace";

  window.A = {
    lanes(list, top, bottom) {
      for (const l of list) {
        const c = C[l.role] || C.grey;
        add(`<rect x="${l.x}" y="${top}" width="${l.w}" height="${bottom - top}" fill="none" stroke="#d6d3cb" stroke-width="1.2"/>`);
        add(`<rect x="${l.x}" y="${top}" width="${l.w}" height="52" fill="${c.bg}" stroke="${c.line}" stroke-width="1.2"/>`);
        add(`<text x="${l.x + l.w / 2}" y="${top + 23}" text-anchor="middle" font-size="16" font-weight="700" fill="${c.text}">${esc(l.zh)}</text>`);
        add(`<text x="${l.x + l.w / 2}" y="${top + 42}" text-anchor="middle" font-size="12" fill="${c.text}" font-family="${MONO}">${esc(l.en)}</text>`);
      }
    },
    act(cx, cy, zh, code, role, w = 200) {
      const c = C[role], h = code ? 54 : 42;
      add(`<rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="14" fill="${c.bg}" stroke="${c.line}" stroke-width="1.3"/>`);
      if (code) {
        add(`<text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="14.5" fill="${c.text}">${esc(zh)}</text>`);
        add(`<text x="${cx}" y="${cy + 15}" text-anchor="middle" font-size="11.5" fill="${c.text}" opacity=".85" font-family="${MONO}">${esc(code)}</text>`);
      } else {
        add(`<text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="14.5" fill="${c.text}">${esc(zh)}</text>`);
      }
    },
    dec(cx, cy, zh, role, w = 132, h = 66) {
      const c = C[role];
      add(`<polygon points="${cx},${cy - h / 2} ${cx + w / 2},${cy} ${cx},${cy + h / 2} ${cx - w / 2},${cy}" fill="${c.bg}" stroke="${c.line}" stroke-width="1.3"/>`);
      add(`<text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="13.5" fill="${c.text}">${esc(zh)}</text>`);
    },
    start(cx, cy) { add(`<circle cx="${cx}" cy="${cy}" r="11" fill="#333"/>`); },
    end(cx, cy) {
      add(`<circle cx="${cx}" cy="${cy}" r="14" fill="#fff" stroke="#333" stroke-width="1.6"/>`);
      add(`<circle cx="${cx}" cy="${cy}" r="8" fill="#333"/>`);
    },
    // pts: [[x,y],...]；opt: { role, dash, label, lx, ly, anchor, lrole }
    arrow(pts, opt = {}) {
      const col = opt.role ? C[opt.role].line : '#555';
      const dash = opt.dash ? ' stroke-dasharray="6 5"' : '';
      add(`<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="${col}" stroke-width="1.5"${dash}/>`);
      if (!opt.noHead) {
        const [x1, y1] = pts[pts.length - 2], [x2, y2] = pts[pts.length - 1];
        const a = Math.atan2(y2 - y1, x2 - x1), L = 9, s = 0.5;
        const p1 = [x2 - L * Math.cos(a - s), y2 - L * Math.sin(a - s)];
        const p2 = [x2 - L * Math.cos(a + s), y2 - L * Math.sin(a + s)];
        add(`<polyline points="${p1.join(',')} ${x2},${y2} ${p2.join(',')}" fill="none" stroke="${col}" stroke-width="1.5"/>`);
      }
      if (opt.label) {
        const lc = opt.lrole ? C[opt.lrole].text : '#555';
        add(`<text x="${opt.lx}" y="${opt.ly}" text-anchor="${opt.anchor || 'start'}" font-size="12.5" fill="${lc}">${esc(opt.label)}</text>`);
      }
    },
    text(x, y, s, opt = {}) {
      add(`<text x="${x}" y="${y}" text-anchor="${opt.anchor || 'start'}" font-size="${opt.size || 14}" fill="${opt.fill || '#666'}"${opt.mono ? ` font-family="${MONO}"` : ''}>${esc(s)}</text>`);
    },
    legend(x, y, items) {
      let cx = x;
      add(`<text x="${cx}" y="${y + 13}" font-size="14.5" fill="#3a3a3a">顏色</text>`);
      cx += 46;
      for (const [role, label] of items) {
        const c = C[role];
        add(`<rect x="${cx}" y="${y}" width="15" height="15" rx="3" fill="${c.bg}" stroke="${c.line}"/>`);
        add(`<text x="${cx + 22}" y="${y + 13}" font-size="14.5" fill="#555">${esc(label)}</text>`);
        cx += 22 + label.length * 15 + 26;
      }
    },
    render(W, H) {
      document.body.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="'Noto Sans TC','Microsoft JhengHei','Segoe UI',sans-serif">${out.join('')}</svg>`;
      document.body.dataset.h = H;
    },
  };
})();
