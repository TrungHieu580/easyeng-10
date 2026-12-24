// Xuất Word (.docx) và in: nền trắng, chữ đen, viền đen
const Doc = {
  lib: () => loadLib('docx'),
  fileName: s => s.normalize('NFC').replace(/[^\p{L}\p{N} ._-]+/gu, ' ').replace(/\s+/g, ' ').trim(),
  async save(name, children, landscape) {
    const D = await Doc.lib(), W = 11906, H = 16838, M = 1000;
    const doc = new D.Document({
      creator: 'EasyEng 10', title: name,
      styles: {default: {document: {run: {font: 'Times New Roman', size: 24, color: '000000'}, paragraph: {spacing: {after: 60}}}}},
      sections: [{
        properties: {page: {size: {width: W, height: H, orientation: landscape ? D.PageOrientation.LANDSCAPE : D.PageOrientation.PORTRAIT}, margin: {top: M, bottom: M, left: M, right: M}}},
        footers: {default: new D.Footer({children: [new D.Paragraph({alignment: D.AlignmentType.CENTER, children: [new D.TextRun({children: ['Trang ', D.PageNumber.CURRENT, ' / ', D.PageNumber.TOTAL_PAGES], size: 20})]})]})},
        children,
      }],
    });
    const blob = await D.Packer.toBlob(doc), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = Doc.fileName(name) + '.docx'; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  },
  // Chữ có **đậm**
  runs(s, o = {}) { const D = window.docx; return String(s ?? '').split(/(\*\*.+?\*\*)/).filter(Boolean).map(x => x.startsWith('**') ? new D.TextRun({text: x.slice(2, -2), bold: true, ...o}) : new D.TextRun({text: x, ...o})); },
  p(s, o = {}, r = {}) { return new window.docx.Paragraph({...o, children: Doc.runs(s, r)}); },
  title: s => Doc.p(s, {alignment: 'center', spacing: {after: 80}}, {bold: true, size: 30}),
  h: s => Doc.p(s, {spacing: {before: 200, after: 80}, keepNext: true}, {bold: true, size: 25}),
  table(widths, head, rows, {dashed, size = 22, pad = 28, center = []} = {}) {
    const D = window.docx, total = widths.reduce((a, b) => a + b, 0);
    const line = {style: dashed ? D.BorderStyle.DASHED : D.BorderStyle.SINGLE, size: 6, color: '000000'};
    const borders = {top: line, bottom: line, left: line, right: line, insideHorizontal: line, insideVertical: line};
    const cell = (s, i, b, span) => new D.TableCell({width: {size: span ? total : widths[i], type: D.WidthType.DXA}, columnSpan: span, verticalAlign: 'center', margins: {top: pad, bottom: pad, left: 90, right: 90},
      children: String(s ?? '').split('\n').map(x => Doc.p(x, {alignment: (b && !span) || center.includes(i) ? 'center' : 'left', spacing: {after: 0}}, {size, ...(b ? {bold: true} : {})}))});
    return new D.Table({width: {size: total, type: D.WidthType.DXA}, columnWidths: widths, borders, layout: D.TableLayoutType.FIXED, rows: [
      ...(head ? [new D.TableRow({tableHeader: true, cantSplit: true, children: head.map((s, i) => cell(s, i, true))})] : []),
      ...rows.map(r => new D.TableRow({cantSplit: true, children: r.group ? [cell(r.group, 0, true, widths.length)] : r.map((s, i) => cell(s, i))})),
    ]});
  },
};

// Mỗi tài liệu mô tả một lần, dùng cho cả Word lẫn bản in
const Papers = {
  vocab(c, words, landscape) {
    const head = landscape ? ['Từ vựng','Loại','Phiên âm','Nghĩa','Mẹo nhớ / Cụm hay gặp','Vị trí trong đề','☐'] : ['Từ vựng','Loại','Nghĩa','Mẹo nhớ / Cụm hay gặp','☐'];
    const widths = landscape ? [2700, 900, 2500, 2700, 3638, 1800, 600] : [2500, 850, 2350, 3606, 600];
    const rows = []; let g = null;
    for (const v of words) {
      const name = (c.covers?.length && v.collection_id !== c.id ? Q.collection(v.collection_id).title.split(':')[0] + ' – ' : '') + (v.group_name || '');
      if (name !== g) { g = name; if (g) rows.push({group: g}); }
      const w = `**${v.word}**${v.is_core ? ' (*)' : ''}`;
      rows.push(landscape ? [w, v.pos, v.ipa, v.meaning, v.memory_tip, v.exam_location, '☐'] : [w, v.pos, v.meaning, v.memory_tip, '☐']);
    }
    return {name: `Từ vựng ${c.title.split(':')[0]}${landscape ? ' ngang' : ''}`, landscape, blocks: [
      {t: 'title', s: `TỪ VỰNG ${c.title.toUpperCase()}`},
      {t: 'p', s: `Họ và tên: ................................................    Ngữ pháp: ${c.grammar_focus || ''}`},
      {t: 'p', s: `(*) từ cốt lõi, học trước. Mỗi ngày 5 từ, thuộc từ nào đánh dấu vào ô ☐ từ đó.`},
      {t: 'table', widths, head, rows, center: landscape ? [1, 6] : [1, 4]}]};
  },
  sheet(c, ex, keyMode) {
    const L = 'abcdefghijklmnopqrst', b = [
      {t: 'title', s: `PHIẾU BÀI TẬP – ${c.title.toUpperCase()}`},
      {t: 'p', s: 'Họ và tên: ..........................................   Lớp: ..............   Ngày: ...................   Điểm: ...........'}];
    let n = 1; const key = [];
    if (ex.match.left.length) {
      b.push({t: 'h', s: `Bài ${n}. Nối từ tiếng Anh với nghĩa tiếng Việt.`}, {t: 'table', widths: [3700, 1300, 4906], big: true, head: ['Từ', 'Trả lời', 'Nghĩa'], center: [1],
        rows: ex.match.left.map((v, i) => [`${i + 1}. **${v.word}**`, `${i + 1} – ......`, `${L[i]}. ${ex.match.right[i].meaning}`])});
      key.push(`**Bài ${n}:** ` + ex.match.left.map((v, i) => `${i + 1}–${L[ex.match.right.indexOf(v)]}`).join(';  ')); n++;
    }
    if (ex.fill.items.length) {
      b.push({t: 'h', s: `Bài ${n}. Chọn từ trong khung điền vào chỗ trống.`}, {t: 'table', widths: [9906], big: true, rows: [[`**${ex.fill.bank.join('**     |     **')}**`]], center: [0]});
      ex.fill.items.forEach((v, i) => b.push({t: 'li', s: `${i + 1}. ${Ex.gap(v, '......................')}`}));
      key.push(`**Bài ${n}:** ` + ex.fill.items.map((v, i) => `${i + 1}. ${Ex.answer(v).toLowerCase()}`).join(';  ')); n++;
    }
    if (ex.circle.length) {
      b.push({t: 'h', s: `Bài ${n}. Khoanh tròn từ đúng.`});
      ex.circle.forEach((x, i) => b.push({t: 'li', s: `${i + 1}. ${Ex.gap(x.v, `**( ${x.opts.join('  /  ')} )**`)}`}));
      key.push(`**Bài ${n}:** ` + ex.circle.map((x, i) => `${i + 1}. ${x.a}`).join(';  '));
    }
    if (keyMode === 'page') b.push({t: 'break'}); else if (keyMode === 'box') b.push({t: 'gap'});
    if (keyMode !== 'none') b.push({t: 'table', widths: [9906], dashed: true, rows: [[['**ĐÁP ÁN NHANH CHO GIÁO VIÊN**', ...key].join('\n')]]});
    return {name: `Phiếu bài tập ${c.title.split(':')[0]}`, blocks: b};
  },
  mistakes(st, list, hard) {
    return {name: `Bảng lỗi cần tránh ${st.full_name}`, blocks: [
      {t: 'title', s: 'BẢNG LỖI CẦN TRÁNH'}, {t: 'p', s: `Học sinh: **${st.full_name}**${st.grade ? ' – Lớp ' + st.grade : ''}        Ngày in: ${vnDate(dayKey())}`},
      {t: 'table', widths: [2300, 3000, 1803, 1803, 1000], head: ['Lỗi', 'Cách nhớ', 'Sai', 'Đúng', 'Số lần'], center: [4], rows: list.map(m => [`**${m.label}**`, m.rule, m.wrong || '', m.right || '', m.n])},
      ...(hard.length ? [{t: 'h', s: 'Từ vựng hay sai'}, {t: 'table', widths: [3000, 3000, 3906], head: ['Từ', 'Nghĩa', 'Mẹo nhớ'], rows: hard.map(p => [`**${p.v.word}**`, p.v.meaning, p.v.memory_tip])}] : [])]};
  },
  async word(paper) {
    await Doc.lib(); const D = window.docx;
    await Doc.save(paper.name, paper.blocks.map(b => ({
      title: () => Doc.title(b.s), h: () => Doc.h(b.s), p: () => Doc.p(b.s, {spacing: {after: 100}}), li: () => Doc.p(b.s, {spacing: {before: 60, after: 60}, indent: {left: 300, hanging: 300}}),
      gap: () => Doc.p('', {spacing: {after: 60}}), break: () => new D.Paragraph({children: [new D.PageBreak()]}),
      table: () => Doc.table(b.widths, b.head, b.rows, {dashed: b.dashed, center: b.center, ...(b.big ? {size: 24, pad: 50} : {})}),
    })[b.t]()), paper.landscape);
  },
  html(paper) {
    const f = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
    return paper.blocks.map(b => ({title: () => `<h1>${f(b.s)}</h1>`, h: () => `<h2>${f(b.s)}</h2>`, p: () => `<p>${f(b.s)}</p>`, li: () => `<p class="li">${f(b.s)}</p>`, gap: () => '<p>&nbsp;</p>', break: () => '<div class="brk"></div>',
      table: () => { const sum = b.widths.reduce((x, y) => x + y, 0); return `<table class="${b.dashed ? 'dash' : ''}"><colgroup>${b.widths.map(w => `<col style="width:${w / sum * 100}%">`).join('')}</colgroup>${b.head ? `<thead><tr>${b.head.map(h => `<th>${f(h)}</th>`).join('')}</tr></thead>` : ''}<tbody>${b.rows.map(r => r.group ? `<tr><th colspan="${b.widths.length}">${f(r.group)}</th></tr>` : `<tr>${r.map((s, i) => `<td${b.center?.includes(i) ? ' class="c"' : ''}>${f(s)}</td>`).join('')}</tr>`).join('')}</tbody></table>`; }})[b.t]()).join('');
  },
  print(paper) {
    document.getElementById('print').innerHTML = `<style>@page{size:A4 ${paper.landscape ? 'landscape' : 'portrait'};margin:14mm}</style>` + Papers.html(paper);
    window.print();
  },
};
