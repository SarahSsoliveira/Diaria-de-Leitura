let livros         = JSON.parse(localStorage.getItem('livros')         || '[]');
let diario         = JSON.parse(localStorage.getItem('diario')         || '[]');
let sessions       = parseInt(localStorage.getItem('sessions')         || '0');
let sessionHistory = JSON.parse(localStorage.getItem('sessionHistory') || '[]');


let timerInterval = null;
let timerSeconds  = 30 * 60;
let timerRunning  = false;


let diaryStar     = 0;
let diaryStarFull = 0;



function switchTab(tab, btn) {
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('tab-' + tab).classList.add('active');
  btn.classList.add('active');
  renderAll();
}


function salvarLivros() {
  localStorage.setItem('livros', JSON.stringify(livros));
}

function adicionarLivro() {
  const titulo  = document.getElementById('inputTitulo').value.trim();
  const autor   = document.getElementById('inputAutor').value.trim();
  const paginas = parseInt(document.getElementById('inputPaginas').value);

  if (!titulo) {
    alert('Informe o título do livro!');
    return;
  }

  livros.push({
    id:         Date.now(),
    titulo,
    autor:      autor || '—',
    paginas:    paginas || 0,
    progresso:  0,
    lido:       false,
    nota:       0,
    comentario: ''
  });

  salvarLivros();

  document.getElementById('inputTitulo').value  = '';
  document.getElementById('inputAutor').value   = '';
  document.getElementById('inputPaginas').value = '';

  renderLivros();
}

function renderLivros() {
  const list  = document.getElementById('bookList');
  const empty = document.getElementById('emptyState');
  list.innerHTML = '';

  if (livros.length === 0) {
    empty.style.display = '';
    return;
  }

  empty.style.display = 'none';
  livros.forEach(l => list.appendChild(criarCardLivro(l)));
}

function criarCardLivro(livro) {
  const pct = livro.paginas > 0
    ? Math.min(100, Math.round((livro.progresso / livro.paginas) * 100))
    : 0;

  const cor = livro.lido
    ? 'var(--green)'
    : pct > 60
      ? 'var(--gold)'
      : 'var(--accent)';

  const card = document.createElement('div');
  card.className = 'book-card';
  card.id = 'card-' + livro.id;

  card.innerHTML = `
    <div class="book-cover">📖</div>
    <div class="book-info">
      <div class="book-title ${livro.lido ? 'read' : ''}">
        ${livro.titulo}
        ${livro.lido ? '<span class="badge-lido">✔ Lido</span>' : ''}
      </div>
      <div class="book-author">${livro.autor}</div>

      ${!livro.lido ? `
        <div class="progress-area">
          <div class="progress-inputs">
            <span style="font-size:.82rem;color:var(--ink-muted)">Progresso:</span>
            <input
              class="progress-input-small"
              type="number"
              value="${livro.progresso}"
              min="0"
              max="${livro.paginas}"
              id="pg-${livro.id}"
            >
            <span class="progress-sep">/ ${livro.paginas} páginas</span>
            <button class="btn btn-success btn-sm" onclick="salvarProgresso(${livro.id})">✔ Atualizar</button>
          </div>
          <div class="progress-bar-wrap">
            <div class="progress-bar-fill" id="bar-${livro.id}" style="width:${pct}%;background:${cor}"></div>
          </div>
          <div class="progress-label" id="pct-${livro.id}">${pct}%</div>
        </div>
      ` : ''}

      <div class="book-actions">
        ${!livro.lido
          ? `<button class="btn btn-outline btn-sm" onclick="marcarLido(${livro.id})">✔ Marcar como Lido</button>`
          : ''
        }
        <div class="rating-area" id="stars-${livro.id}">
          ${renderStars(livro.id, livro.nota)}
        </div>
        <button
          class="btn btn-outline btn-sm"
          style="color:var(--accent);border-color:var(--accent-light)"
          onclick="removerLivro(${livro.id})"
        >🗑</button>
      </div>

      ${livro.nota > 0
        ? `<div style="font-size:.8rem;color:var(--ink-muted);margin-top:4px">
             Nota: ${livro.nota}
             ${livro.comentario ? `| <em>${livro.comentario}</em>` : ''}
           </div>`
        : `<textarea
             class="comment-box"
             rows="1"
             placeholder="Adicionar comentário..."
             onchange="salvarComentario(${livro.id}, this.value)"
           >${livro.comentario}</textarea>`
      }
    </div>
  `;

  return card;
}

function renderStars(id, nota) {
  return [1, 2, 3, 4, 5]
    .map(n => `<span class="star" onclick="darNota(${id},${n})">${n <= nota ? '⭐' : '☆'}</span>`)
    .join('');
}

function salvarProgresso(id) {
  const inp = document.getElementById('pg-' + id);
  const l   = livros.find(x => x.id === id);
  if (!l || !inp) return;

  l.progresso = Math.max(0, Math.min(l.paginas, parseInt(inp.value) || 0));
  salvarLivros();

  const pct = l.paginas > 0
    ? Math.min(100, Math.round((l.progresso / l.paginas) * 100))
    : 0;

  const cor   = pct > 60 ? 'var(--gold)' : 'var(--accent)';
  const bar   = document.getElementById('bar-' + id);
  const pctEl = document.getElementById('pct-' + id);

  if (bar)   { bar.style.width = pct + '%'; bar.style.background = cor; }
  if (pctEl) { pctEl.textContent = pct + '%'; }
}

function marcarLido(id) {
  const l = livros.find(x => x.id === id);
  if (!l) return;
  l.lido      = true;
  l.progresso = l.paginas;
  salvarLivros();
  renderLivros();
}

function darNota(id, nota) {
  const l = livros.find(x => x.id === id);
  if (!l) return;
  l.nota = nota;
  salvarLivros();
  document.getElementById('stars-' + id).innerHTML = renderStars(id, nota);
}

function salvarComentario(id, val) {
  const l = livros.find(x => x.id === id);
  if (l) { l.comentario = val; salvarLivros(); }
}

function removerLivro(id) {
  if (!confirm('Remover este livro?')) return;
  livros = livros.filter(x => x.id !== id);
  salvarLivros();
  renderLivros();
}


function updateTimerDisplays() {
  const m   = String(Math.floor(timerSeconds / 60)).padStart(2, '0');
  const s   = String(timerSeconds % 60).padStart(2, '0');
  const txt = `${m}:${s}`;
  document.getElementById('timerDisplay').textContent  = txt;
  document.getElementById('timerDisplay2').textContent = txt;
}

function atualizarSessions() {
  document.getElementById('sessionsCount').textContent  = sessions;
  document.getElementById('sessionsCount2').textContent = sessions;
}

function iniciarTimer() {
  if (timerRunning) return;
  timerRunning = true;

  timerInterval = setInterval(() => {
    if (timerSeconds <= 0) {
      // Sessão completa
      clearInterval(timerInterval);
      timerRunning = false;
      sessions++;

      const now = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      sessionHistory.unshift({ hora: now, duracao: '25 min' });

      localStorage.setItem('sessions', sessions);
      localStorage.setItem('sessionHistory', JSON.stringify(sessionHistory));

      atualizarSessions();
      renderHistory();

      timerSeconds = 30 * 60;
      updateTimerDisplays();
      alert('⏰ Sessão completa! Ótima leitura!');
    } else {
      timerSeconds--;
      updateTimerDisplays();
    }
  }, 1000);
}

function pausarTimer() {
  clearInterval(timerInterval);
  timerRunning = false;
}

function resetarTimer() {
  pausarTimer();
  timerSeconds = 30 * 60;
  updateTimerDisplays();
}

function renderHistory() {
  const ul = document.getElementById('historyList');

  if (sessionHistory.length === 0) {
    ul.innerHTML = '<li style="color:var(--ink-muted);font-size:.88rem">Nenhuma sessão registrada ainda.</li>';
    return;
  }

  ul.innerHTML = sessionHistory.slice(0, 10).map(s => `
    <li class="history-item">
      <span>📖 Sessão de ${s.duracao}</span>
      <span style="color:var(--ink-muted)">${s.hora}</span>
    </li>
  `).join('');
}


function sortearLivro() {
  const naoLidos = livros.filter(l => !l.lido);
  const res      = document.getElementById('randomResult');

  if (naoLidos.length === 0) {
    res.textContent = 'Todos os livros foram lidos! 🎉';
    return;
  }

  const sorteado  = naoLidos[Math.floor(Math.random() * naoLidos.length)];
  res.textContent = `📖 "${sorteado.titulo}"`;
}


function salvarDiario() {
  localStorage.setItem('diario', JSON.stringify(diario));
}

function setDiaryStar(n) {
  diaryStar = n;
  document.querySelectorAll('#diaryStarsSide .diary-star').forEach((s, i) => {
    s.textContent = i < n ? '⭐' : '☆';
  });
}

function setDiaryStarFull(n) {
  diaryStarFull = n;
  document.querySelectorAll('#diaryStarsFull .diary-star').forEach((s, i) => {
    s.textContent = i < n ? '⭐' : '☆';
  });
}


function adicionarDiario() {
  const book    = document.getElementById('diaryBook').value.trim();
  const comment = document.getElementById('diaryComment').value.trim();

  if (!book) { alert('Informe o título do livro!'); return; }

  diario.unshift({ id: Date.now(), book, nota: diaryStar, comment });
  salvarDiario();

  document.getElementById('diaryBook').value    = '';
  document.getElementById('diaryComment').value = '';
  diaryStar = 0;
  setDiaryStar(0);

  renderDiario();
}

function adicionarDiario2() {
  const book    = document.getElementById('diaryBook2').value.trim();
  const comment = document.getElementById('diaryComment2').value.trim();

  if (!book) { alert('Informe o título do livro!'); return; }

  diario.unshift({ id: Date.now(), book, nota: diaryStarFull, comment });
  salvarDiario();

  document.getElementById('diaryBook2').value    = '';
  document.getElementById('diaryComment2').value = '';
  diaryStarFull = 0;
  setDiaryStarFull(0);

  renderDiario();
}

function removerDiario(id) {
  diario = diario.filter(d => d.id !== id);
  salvarDiario();
  renderDiario();
}

function renderDiarioSide() {
  const el = document.getElementById('diaryListSide');

  if (diario.length === 0) {
    el.innerHTML = '<div style="padding:14px 20px;font-size:.82rem;color:var(--ink-muted)">Nenhum registro ainda.</div>';
    return;
  }

  el.innerHTML = diario.slice(0, 3).map(d => `
    <div class="diary-entry">
      <div class="diary-entry-header">
        <span class="diary-book-name">📔 ${d.book}</span>
        <span class="diary-stars">${'⭐'.repeat(d.nota)}</span>
      </div>
      ${d.comment ? `<div class="diary-comment">${d.comment}</div>` : ''}
      <div class="diary-actions">
        <button class="btn btn-outline btn-sm" onclick="removerDiario(${d.id})">Excluir</button>
      </div>
    </div>
  `).join('');
}

function renderDiarioFull() {
  const el = document.getElementById('diaryListFull');

  if (diario.length === 0) {
    el.innerHTML = `
      <div class="empty">
        <div class="empty-icon">📭</div>
        <p>Nenhum registro no diário ainda.</p>
      </div>`;
    return;
  }

  el.innerHTML = diario.map(d => `
    <div class="diary-entry" style="border:1.5px solid var(--border);border-radius:8px;margin-bottom:10px">
      <div class="diary-entry-header">
        <span class="diary-book-name">📔 ${d.book}</span>
        <span class="diary-stars">${'⭐'.repeat(d.nota)}</span>
      </div>
      ${d.comment ? `<div class="diary-comment">${d.comment}</div>` : ''}
      <div class="diary-actions">
        <button class="btn btn-outline btn-sm" style="color:var(--accent)" onclick="removerDiario(${d.id})">🗑 Excluir</button>
      </div>
    </div>
  `).join('');
}

function renderDiario() {
  renderDiarioSide();
  renderDiarioFull();
}



function renderAll() {
  renderLivros();
  renderDiario();
  renderHistory();
  updateTimerDisplays();
  atualizarSessions();
}


renderAll();


if (livros.length === 0) {
  livros = [
    { id: 1, titulo: 'O Ceifador',           autor: 'Neal Shusterman',   paginas: 448, progresso: 120, lido: false, nota: 0, comentario: '' },
    { id: 2, titulo: 'O Acordo',     autor: ' Elle Kennedy', paginas: 360, progresso: 350, lido: false, nota: 4, comentario: 'Muito bom!' },
    { id: 3, titulo: 'A Revolução dos Bichos', autor: 'George Orwell',  paginas: 140, progresso: 0,   lido: false, nota: 0, comentario: '' },
  ];
  salvarLivros();
  renderLivros();
}

if (diario.length === 0) {
  diario = [{ id: 1, book: 'Marina', nota: 5, comment: 'Uma leitura envolvente! Um final que eu não esperava.Virou meu favorito.' }];
  salvarDiario();
  renderDiario();
}
