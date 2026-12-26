// Monta os slides a partir de slides.md. Cada "## Slide N" vira um slide; a Fala e as notas vão para o painel "Roteiro".
(async () => {
  const deck = document.getElementById('deck'), pick = document.getElementById('pick'), prog = document.getElementById('prog');
  // Imagens do /webinar, ligadas pelo TÍTULO do slide: se o título mudar, o slide só fica sem imagem.
  const PICS = { // imagens do /webinar, pela primeira linha da Tela
    'X39': ['07914ac608e2b0aed59346586f72e136', 'Caixa do X39 com 30 adesivos'],
    'Cronometre comigo.': ['675b4a27407086465078dcdf96036aa9', 'Mão segurando um adesivo X39'],
  };
  const res = await fetch('/webinar-previa/slides.md', { cache: 'no-store' });
  if (!res.ok) { document.body.insertAdjacentHTML('beforeend', '<p id="erro">Não consegui ler slides.md (' + res.status + ').</p>'); return; }
  const md = (await res.text()).replace(/\r/g, '');

  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const inline = (s) => esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[(a conferir|aguarda autorização|assumido)([^\]]*)\]/g, '<span class="tbd">[$1$2]</span>')
    .replace(/\{[^}]*\}/g, '<span class="fill">$&</span>')
    .replace(/https?:\/\/[^\s<]+/g, '<a href="$&" target="_blank" rel="noopener">$&</a>');

  const ITEM = /^(?:\*\*(\d+\.)\*\*|(\d+\.|-))\s+(.*)$/; // "1. x", "- x" e "**1.** x"

  function render(lines, title) {
    let html = '', first = true;
    for (let i = 0; i < lines.length; i++) {
      const l = lines[i].trim();
      if (!l) continue;
      if (l.startsWith('|')) {
        const rows = [];
        while (i < lines.length && lines[i].trim().startsWith('|')) rows.push(lines[i++].trim().slice(1, -1).split('|').map((c) => c.trim()));
        i--;
        const tr = (cells, tag) => '<tr>' + cells.map((c) => `<${tag}>${inline(c)}</${tag}>`).join('') + '</tr>';
        html += '<table>' + tr(rows[0], 'th') + rows.slice(2).map((r) => tr(r, 'td')).join('') + '</table>';
      } else if (ITEM.test(l)) {
        let items = '';
        while (i < lines.length && ITEM.test(lines[i].trim())) {
          const m = lines[i++].trim().match(ITEM), mk = m[1] || m[2], txt = m[3];
          items += `<li><span class="mk">${mk === '-' ? '•' : mk}</span><span>${inline(txt)}</span></li>`;
        }
        i--;
        html += `<ul class="items">${items}</ul>`;
      } else if (first && title) {
        html += `<h2>${inline(l)}</h2>`;
      } else {
        const note = /^\*[^*].*\*$/.test(l) ? ' class="note"' : '';
        html += `<p${note}>${inline(l)}</p>`;
      }
      first = false;
    }
    return html;
  }

  // Arquivo: cabeçalho, "# Bloco", "## Slide N" (Tela = o slide; Fala em diante = roteiro) e a reserva.
  const [main, reserva = ''] = md.split(/^# Reserva(?= )/m);
  const [head, ...parts] = main.split(/^## Slide (\d+)\s*$/m);
  const clean = (t) => t.split('\n').filter((l) => l.trim() !== '---' && !/^# /.test(l));
  const bloco = (t) => (t.match(/^# Bloco .*$/m) || [''])[0].slice(2);
  const paras = (lines) => render(lines.flatMap((l) => (l.startsWith('|') ? [l] : [l, ''])));
  const headTitle = (head.match(/^# (.*)$/m) || ['', ''])[1];
  const resTitle = 'Reserva' + reserva.split('\n')[0];
  const resHtml = `<details><summary>${inline(resTitle)}</summary>${render(reserva.split('\n').slice(1))}</details>`;
  const headHtml = `<h3>${inline(headTitle)}</h3>${paras(clean(head))}`;
  const S = [], notes = [];
  const total = parts.length / 2;
  let bl = bloco(head);
  for (let b = 0; b < parts.length; b += 2) {
    const n = parts[b];
    const lines = clean(parts[b + 1]);
    const f = lines.findIndex((l) => l.trim() === '**Fala**');
    const tela = lines.slice(0, f).filter((l) => l.trim() && l.trim() !== '**Tela**');
    const title = tela[0].replace(/\*\*/g, '').trim();
    const s = document.createElement('section');
    const big = tela.length <= 4 && !tela.some((l) => /^(\||\*\*\d|\d\.|http)/.test(l.trim()));
    s.className = (b === 0 ? 'dark first' : b === parts.length - 2 ? 'dark' : big ? 'blue quote' : '');
    const pic = PICS[title];
    s.innerHTML = `<div class="num">Slide ${n}</div><div class="brand" aria-hidden="true"></div><div class="area"><div class="body">${render(tela, !tela[0].startsWith('|'))}</div>${pic ? `<img class="pic" src="/webinar/img/${pic[0]}.webp" alt="${pic[1]}">` : ''}</div>`;
    deck.appendChild(s); S.push(s);
    notes.push(`<p class="bloco">${inline(bl)} · Slide ${n} de ${total}</p>${b === 0 ? headHtml : ''}${paras(lines.slice(f))}${resHtml}`);
    bl = bloco(parts[b + 1]) || bl;
    pick.add(new Option(`${n} / ${total}`, S.length - 1));
  }

  const panel = document.getElementById('panel'), nb = document.getElementById('notes');
  function setNotes(on) {
    document.body.classList.toggle('notes', on);
    nb.setAttribute('aria-pressed', on);
  }
  setNotes(innerWidth >= 1000 && innerWidth > innerHeight);

  let cur = 0;
  // Texto que não couber diminui até caber.
  function shrink(s) {
    const body = s.querySelector('.body'), area = s.querySelector('.area');
    body.style.fontSize = '';
    let px = parseFloat(getComputedStyle(body).fontSize);
    const over = () => body.scrollHeight > body.clientHeight + 12 || area.scrollHeight > area.clientHeight + 1;
    while (px > 18 && over()) body.style.fontSize = (--px) + 'px';
  }
  function show(n) {
    cur = Math.max(0, Math.min(S.length - 1, n));
    S.forEach((s, j) => s.classList.toggle('on', j === cur));
    pick.value = cur;
    prog.style.width = ((cur + 1) / S.length * 100) + '%';
    panel.innerHTML = notes[cur]; panel.scrollTop = 0;
    history.replaceState(null, '', '#' + (cur + 1));
    shrink(S[cur]);
  }
  function fit() {
    const st = document.getElementById('stage');
    const tall = st.clientHeight > st.clientWidth;
    document.body.classList.toggle('tall', tall);
    const w = tall ? 1080 : 1920, h = tall ? 1900 : 1080;
    deck.style.transform = `translate(-50%,-50%) scale(${Math.min(st.clientWidth / w, st.clientHeight / h) * 0.96})`;
    shrink(S[cur]);
  }

  nb.onclick = () => { setNotes(!document.body.classList.contains('notes')); fit(); };
  document.getElementById('prev').onclick = () => show(cur - 1);
  document.getElementById('next').onclick = () => show(cur + 1);
  pick.onchange = () => { show(+pick.value); pick.blur(); };
  const fsb = document.getElementById('fs'), root = document.documentElement;
  if (!root.requestFullscreen) fsb.remove();
  else fsb.onclick = () => (document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen());
  addEventListener('keydown', (e) => {
    if (e.target === pick) return;
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); show(cur + 1); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); show(cur - 1); }
    else if (e.key === 'n' || e.key === 'N') nb.click();
    else if (e.key === 'Home') show(0);
    else if (e.key === 'End') show(S.length - 1);
  });
  let x0 = null, y0 = 0;
  const stage = document.getElementById('stage');
  stage.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(cur + (dx < 0 ? 1 : -1));
    x0 = null;
  });
  addEventListener('resize', fit);
  addEventListener('hashchange', () => { const n = parseInt(location.hash.slice(1), 10); if (n) show(n - 1); });

  const n0 = parseInt(location.hash.slice(1), 10);
  show(n0 ? n0 - 1 : 0); fit();
  if (document.fonts) document.fonts.ready.then(fit);
  window.PREVIA = { show, total: S.length, slides: S, notes, head: headHtml, reserva: resHtml };
})();
