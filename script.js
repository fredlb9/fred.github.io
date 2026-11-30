let localizacaoAtual = "";
let streamAtivo = null;

function vibrar(padrao = 50, avisarSeNaoSuportar = false) {
  if ("vibrate" in navigator) {
    navigator.vibrate(padrao);
  } else if (avisarSeNaoSuportar) {
    mostrarSnackbar("Vibração não suportada neste dispositivo.");
  }
}

async function startCamera() {
  const video = document.getElementById("camera");

  // Se já estiver aberta, fecha a câmera
  if (streamAtivo) {
    streamAtivo.getTracks().forEach(track => track.stop());
    streamAtivo = null;
    video.srcObject = null;
    video.hidden = true;
    return;
  }

  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error("Câmera indisponível");
    }

    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "environment" },
      audio: false
    });

    streamAtivo = stream;
    video.hidden = false;
    video.srcObject = stream;
  } catch {
    video.hidden = true;

    // Tenta abrir em nova aba; se o navegador bloquear o pop-up, abre na mesma aba
    const novaAba = window.open("gato.gif", "_blank");
    if (!novaAba || novaAba.closed || typeof novaAba.closed === "undefined") {
      window.location.href = "gato.gif";
    }
  }
}
    streamAtivo = stream;
    video.hidden = false;
    video.srcObject = stream;
  } catch {
    video.hidden = true;
    const novaAba = window.open("gato.gif", "_blank");
    if (novaAba) {
      novaAba.focus();
    }
  }
}
    streamAtivo = stream;
    fallback.hidden = true;
    video.hidden = false;
    video.srcObject = stream;
  } catch {
    video.hidden = true;
    fallback.hidden = false;
  }
}

async function showNotification(titulo, mensagem) {
  if (!("Notification" in window)) return;

  try {
    let permission = Notification.permission;
    if (permission === "default") {
      permission = await Notification.requestPermission();
    }

    if (permission === "granted") {
      const notificacao = new Notification(titulo, {
        body: mensagem,
        icon: "icone.png",
        silent: false
      });

      notificacao.onclick = () => {
        window.focus();
        notificacao.close();
      };
    }
  } catch {
    // No Chrome Android, new Notification() exige Service Worker; falha silenciosamente sem quebrar o app
  }
}

const somExcluir = new Audio('trash.mp3');
let timerSom = null;
somExcluir.volume = 0.5;

function tocarSom(audio, duracaoMs = 750) {
  clearTimeout(timerSom);
  audio.currentTime = 0;
  audio.play().catch(() => {}); // Evita erro se o arquivo não existir ou o navegador bloquear autoplay

  timerSom = setTimeout(() => {
    audio.pause();
    audio.currentTime = 0;
  }, duracaoMs);
}

function getLocation() {
  const resultEl = document.getElementById("result");

  if (!navigator.geolocation) {
    resultEl.textContent = "Geolocalização não suportada.";
    return;
  }

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;

      try {
        const res = await fetch(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=pt`
        );
        const data = await res.json();

        const cidade = data.city || data.locality;
        const estado = data.principalSubdivision;

        localizacaoAtual = cidade ? `${cidade}, ${estado}` : `${lat.toFixed(2)}, ${lon.toFixed(2)}`;
        resultEl.textContent = localizacaoAtual;
      } catch {
        localizacaoAtual = `Lat: ${lat.toFixed(2)}, Lon: ${lon.toFixed(2)}`;
        resultEl.textContent = localizacaoAtual;
      }
    },
    () => {
      resultEl.textContent = "Localização não autorizada.";
    }
  );
}

getLocation();

// =========================================================
// 2. Estado e Dados Salvos (LocalStorage)
// =========================================================
let tarefas = JSON.parse(localStorage.getItem('tarefas_md3')) || [
  {
    id: 1,
    titulo: 'Testar as paletas do Material You',
    descricao: 'Clique nas bolinhas no topo para trocar as cores do tema.',
    categoria: 'Estudos',
    prioridade: 'high',
    prazo: '',
    local: '',
    concluida: false
  }
];

let filtroAtual = 'all';
let buscaAtual = '';
let ultimaRemovida = null;
let timerSnackbar = null;

// =========================================================
// 3. Elementos da Tela
// =========================================================
const taskList = document.getElementById('task-list');
const emptyState = document.getElementById('empty-state');
const dialog = document.getElementById('task-dialog');
const form = document.getElementById('task-form');
const snackbar = document.getElementById('snackbar');
const snackbarText = document.getElementById('snackbar-text');
const snackbarUndo = document.getElementById('snackbar-undo');

function mostrarSnackbar(mensagem, comDesfazer = false) {
  clearTimeout(timerSnackbar);
  snackbarText.textContent = mensagem;
  snackbarUndo.hidden = !comDesfazer;
  snackbar.classList.add('show');

  timerSnackbar = setTimeout(() => {
    snackbar.classList.remove('show');
  }, 4000);
}

function escaparHTML(texto) {
  const div = document.createElement('div');
  div.textContent = texto;
  return div.innerHTML;
}

// =========================================================
// 4. Data, Tema e Paleta de Cores
// =========================================================
const hoje = new Date();
document.getElementById('current-date').textContent = hoje.toLocaleDateString('pt-BR', {
  weekday: 'long', day: 'numeric', month: 'long'
});

const hora = hoje.getHours();
document.getElementById('hero-greeting').textContent =
  hora < 12 ? 'Bom dia! Vamos começar' :
  hora < 18 ? 'Boa tarde! Foco no progresso' :
              'Boa noite! Revise suas metas';

function definirTema(tema) {
  document.documentElement.setAttribute('data-theme', tema);
  document.getElementById('theme-icon').textContent = tema === 'dark' ? 'light_mode' : 'dark_mode';
  localStorage.setItem('tema_md3', tema);
}

function definirPaleta(paleta) {
  document.documentElement.setAttribute('data-palette', paleta);
  document.querySelectorAll('.swatch').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.palette === paleta);
  });
  localStorage.setItem('paleta_md3', paleta);
}

definirTema(localStorage.getItem('tema_md3') || 'light');
definirPaleta(localStorage.getItem('paleta_md3') || 'violet');

document.getElementById('theme-toggle').addEventListener('click', () => {
  const atual = document.documentElement.getAttribute('data-theme');
  definirTema(atual === 'dark' ? 'light' : 'dark');
});

document.querySelectorAll('.swatch').forEach(btn => {
  btn.addEventListener('click', () => definirPaleta(btn.dataset.palette));
});

// =========================================================
// 5. Salvar, Atualizar Estatísticas e Renderizar
// =========================================================
function salvar() {
  localStorage.setItem('tarefas_md3', JSON.stringify(tarefas));
}

function atualizarPainel() {
  const total = tarefas.length;
  const concluidas = tarefas.filter(t => t.concluida).length;
  const urgentes = tarefas.filter(t => !t.concluida && t.prioridade === 'high').length;
  const porcentagem = total === 0 ? 0 : Math.round((concluidas / total) * 100);

  document.getElementById('progress-text').textContent = `${concluidas} de ${total} tarefas concluídas`;
  document.getElementById('progress-percent').textContent = `${porcentagem}%`;
  document.getElementById('progress-ring-bar').style.strokeDashoffset = 264 - (porcentagem / 100) * 264;

  document.getElementById('stat-pending').textContent = total - concluidas;
  document.getElementById('stat-completed').textContent = concluidas;
  document.getElementById('stat-high').textContent = urgentes;
}

function renderizar() {
  const filtradas = tarefas.filter(t => {
    const passaFiltro =
      filtroAtual === 'all' ||
      (filtroAtual === 'pending' && !t.concluida) ||
      (filtroAtual === 'completed' && t.concluida) ||
      (filtroAtual === 'high' && t.prioridade === 'high' && !t.concluida);

    const texto = `${t.titulo} ${t.descricao} ${t.categoria}`.toLowerCase();
    return passaFiltro && texto.includes(buscaAtual);
  });

  emptyState.hidden = filtradas.length > 0;

  taskList.innerHTML = filtradas.map(t => {
    const dataFormatada = t.prazo ? t.prazo.split('-').reverse().join('/') : '';

    return `
      <li class="task-item priority-${t.prioridade} ${t.concluida ? 'completed' : ''}" data-id="${t.id}">
        <input type="checkbox" class="task-checkbox" ${t.concluida ? 'checked' : ''}>
        <div class="task-body">
          <p class="task-title">${escaparHTML(t.titulo)}</p>
          ${t.descricao ? `<p class="task-desc">${escaparHTML(t.descricao)}</p>` : ''}
          <div class="task-meta">
            <span class="badge"><span class="material-symbols-rounded">folder</span>${escaparHTML(t.categoria)}</span>
            ${t.prioridade === 'high' ? `<span class="badge badge--urgent"><span class="material-symbols-rounded">local_fire_department</span>Urgente</span>` : ''}
            ${dataFormatada ? `<span class="badge"><span class="material-symbols-rounded">calendar_today</span>${dataFormatada}</span>` : ''}
            ${t.local ? `<span class="badge"><span class="material-symbols-rounded">location_on</span>${escaparHTML(t.local)}</span>` : ''}
          </div>
        </div>
        <button class="icon-btn delete-btn" aria-label="Excluir tarefa">
          <span class="material-symbols-rounded">delete</span>
        </button>
      </li>
    `;
  }).join('');

  atualizarPainel();
}

// =========================================================
// 6. Ações do Usuário
// =========================================================
taskList.addEventListener('click', (e) => {
  const item = e.target.closest('.task-item');
  if (!item) return;

  const id = Number(item.dataset.id);

  if (e.target.classList.contains('task-checkbox')) {
    const tarefa = tarefas.find(t => t.id === id);
    tarefa.concluida = !tarefa.concluida;
    vibrar(40);
    if (tarefa.concluida) {
      showNotification("Tarefa concluída", tarefa.titulo);
    }
    salvar();
    renderizar();
  }

  if (e.target.closest('.delete-btn')) {
    const indice = tarefas.findIndex(t => t.id === id);
    ultimaRemovida = { tarefa: tarefas[indice], indice };
    tarefas.splice(indice, 1);
    vibrar([60, 40, 60]);
    tocarSom(somExcluir, 750);
    salvar();
    renderizar();
    mostrarSnackbar("Tarefa removida", true);
    showNotification("Tarefa excluída", ultimaRemovida.tarefa.titulo);
  }
});

snackbarUndo.addEventListener('click', () => {
  if (!ultimaRemovida) return;
  tarefas.splice(ultimaRemovida.indice, 0, ultimaRemovida.tarefa);
  ultimaRemovida = null;
  salvar();
  renderizar();
  snackbar.classList.remove('show');
});

document.getElementById('open-dialog-btn').addEventListener('click', () => {
  form.reset();
  dialog.showModal();
});

document.getElementById('cancel-dialog-btn').addEventListener('click', () => dialog.close());

form.addEventListener('submit', (e) => {
  e.preventDefault();

  const titulo = document.getElementById('task-title').value.trim();

  tarefas.unshift({
    id: Date.now(),
    titulo,
    descricao: document.getElementById('task-desc').value.trim(),
    categoria: document.getElementById('task-category').value,
    prioridade: document.getElementById('task-priority').value,
    prazo: document.getElementById('task-date').value,
    local: localizacaoAtual,
    concluida: false
  });

  vibrar(50);
  salvar();
  renderizar();
  dialog.close();
  mostrarSnackbar("Tarefa criada!");
  showNotification("Nova tarefa", titulo);
});

document.getElementById('search-input').addEventListener('input', (e) => {
  buscaAtual = e.target.value.trim().toLowerCase();
  renderizar();
});

document.querySelectorAll('.filter-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    filtroAtual = chip.dataset.filter;
    renderizar();
  });
});

renderizar();
