const fs = require('fs');
const path = require('path');

const projectPath = 'h:\\Projetos\\agendamentos_5bprv';
const checklistPath = 'h:\\Projetos\\CheckList_Viaturas\\index.html';

const htmlChecklist = fs.readFileSync(checklistPath, 'utf8');

// Extrair Base64 Logos
const matchPmesp = htmlChecklist.match(new RegExp('<img class="logo-pmesp" src="(data:image/png;base64,[^"]+)"'));
const matchRod = htmlChecklist.match(new RegExp('<img class="logo-rod" src="(data:image/png;base64,[^"]+)"'));

const logoPmesp = matchPmesp ? matchPmesp[1] : '';
const logoRod = matchRod ? matchRod[1] : '';

// Extrair CSS base
const styleStart = htmlChecklist.indexOf('<style>');
const styleEnd = htmlChecklist.indexOf('</style>');
let baseCss = (styleStart !== -1 && styleEnd !== -1) ? htmlChecklist.substring(styleStart + 7, styleEnd) : '';

// Adicionar estilos específicos de agendamento ao baseCss
baseCss += `
/* Adicionais para Agendamento */
.table-container {
  width: 100%;
  overflow-x: auto;
  border-radius: 12px;
  background: var(--branco);
  box-shadow: var(--shadow-md);
  margin-top: 20px;
}
table {
  width: 100%;
  border-collapse: collapse;
  min-width: 800px;
}
th {
  background: var(--azul-800);
  color: var(--ouro-400);
  font-family: 'Barlow Condensed', sans-serif;
  font-size: 16px;
  letter-spacing: 0.05em;
  padding: 14px 16px;
  text-align: left;
  text-transform: uppercase;
}
td {
  padding: 14px 16px;
  border-bottom: 1px solid var(--cinza-100);
  color: var(--cinza-800);
  font-size: 14px;
}
tr:hover {
  background: var(--cinza-50);
}
.badge {
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
}
.badge.pendente { background: #fff3c4; color: var(--laranja); }
.badge.autorizado { background: #eafaf1; color: var(--verde); }
.badge.cancelado { background: #fdedec; color: var(--vermelho); }

/* Calendário */
.calendar {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 8px;
  margin-top: 10px;
}
.cal-header {
  text-align: center;
  font-weight: 700;
  color: var(--azul-800);
  padding: 10px;
}
.cal-day {
  background: var(--branco);
  border: 1px solid var(--cinza-200);
  border-radius: 10px;
  min-height: 80px;
  padding: 8px;
  display: flex;
  flex-direction: column;
  transition: all 0.2s;
}
.cal-day:hover {
  border-color: var(--azul-600);
  box-shadow: var(--shadow-sm);
}
.cal-date {
  font-weight: 700;
  font-size: 14px;
  margin-bottom: 8px;
  color: var(--cinza-800);
}
.cal-event {
  background: var(--azul-100);
  color: var(--azul-800);
  font-size: 11px;
  padding: 4px 6px;
  border-radius: 4px;
  margin-bottom: 4px;
  border-left: 3px solid var(--azul-700);
  font-weight: 600;
}
.cal-event.quadra { border-left-color: var(--verde); }
.cal-event.auditorio { border-left-color: var(--ouro-500); }
.cal-event.quiosque { border-left-color: var(--laranja); }

/* Header unificado */
.header-wrapper {
  margin-bottom: 30px;
}
`;

// Template Header
const headerHTML = `
<header class="header-wrapper">
  <div class="header-inner">
    <img class="logo-pmesp" src="${logoPmesp}" alt="PMESP">
    <div class="header-text">
      <div class="eyebrow">5º Batalhão · Polícia Rodoviária</div>
      <h1>Agenda Institucional</h1>
      <div class="sub">Sistema de Agendamento de Espaços</div>
    </div>
    <img class="logo-rod" src="${logoRod}" alt="CPRv">
  </div>
</header>
`;

const commonHead = `
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  <?!= include('style'); ?>
`;

// Criar style.html
fs.writeFileSync(path.join(projectPath, 'style.html'), '<style>\n' + baseCss + '\n</style>');

// Criar login.html
const loginHTML = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
${commonHead}
  <title>Login · Agenda 5º BPRv</title>
</head>
<body>
  ${headerHTML}
  <div class="card" style="margin-top: 40px; padding-top: 24px;">
    <div class="secao">
      <div class="num">1</div>
      <div class="titulo">Acesso Restrito</div>
    </div>
    
    <div class="campo">
      <label>Email Corporativo <span class="obrig">*</span></label>
      <input type="text" id="email" placeholder="admin@gmail.com" style="text-transform: none;">
    </div>
    
    <div class="campo">
      <label>Senha <span class="obrig">*</span></label>
      <input type="password" id="senha" placeholder="••••••••" style="width:100%;padding:14px 14px;font-size:16px;border:1.5px solid var(--cinza-200);border-radius:10px;background:var(--cinza-50);transition:border-color .2s, background .2s, box-shadow .2s;font-family:inherit;">
    </div>
    
    <div id="msg" class="erro"></div>
    
    <button class="btn-enviar" id="btnLogin" onclick="login()">
      <span class="btn-text">Entrar no Sistema</span>
      <div class="spinner"><div class="spin"></div></div>
    </button>
  </div>

  <footer>
    <div class="ftxt">
      <strong>PMESP / CPRv</strong>
      Sistemas em Google Apps Script para o 5º Batalhão de Polícia Rodoviária.
    </div>
  </footer>

  <script>
    function login() {
      const email = document.getElementById('email').value;
      const senha = document.getElementById('senha').value;
      const btn = document.getElementById('btnLogin');
      const msg = document.getElementById('msg');
      
      if(!email || !senha) {
        msg.className = 'erro';
        msg.innerText = 'Preencha todos os campos.';
        msg.style.display = 'block';
        return;
      }
      
      btn.disabled = true;
      btn.querySelector('.spinner').classList.add('ativo');
      btn.querySelector('.btn-text').style.display = 'none';
      msg.style.display = 'none';

      google.script.run.withSuccessHandler(r => {
        if(r.ok) {
          window.top.location.href = "?page=dashboard";
        } else {
          msg.className = 'erro';
          msg.innerText = 'Credenciais inválidas.';
          msg.style.display = 'block';
          btn.disabled = false;
          btn.querySelector('.spinner').classList.remove('ativo');
          btn.querySelector('.btn-text').style.display = 'block';
        }
      }).login(email, senha);
    }
  </script>
</body>
</html>`;
fs.writeFileSync(path.join(projectPath, 'login.html'), loginHTML);

// Criar agenda.html
const agendaHTML = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
${commonHead}
  <title>Novo Agendamento · Agenda 5º BPRv</title>
</head>
<body>
  ${headerHTML}
  <div class="card">
    <div class="secao">
      <div class="num">1</div>
      <div class="titulo">Detalhes do Evento</div>
    </div>
    
    <div class="campo">
      <label>Local <span class="obrig">*</span></label>
      <div class="grade">
        <input type="radio" name="local" id="loc_quadra" value="Quadra" class="ok"><label for="loc_quadra">Quadra</label>
        <input type="radio" name="local" id="loc_quiosque" value="Quiosque" class="alerta"><label for="loc_quiosque">Quiosque</label>
        <input type="radio" name="local" id="loc_auditorio" value="Auditório" class="conf"><label for="loc_auditorio">Auditório</label>
        <input type="radio" name="local" id="loc_sala" value="Sala de Aula" class="def"><label for="loc_sala">Sala Aula</label>
      </div>
    </div>

    <div class="campo" style="flex-direction:row; gap:10px;">
      <div style="flex:1;">
        <label>Data <span class="obrig">*</span></label>
        <input type="date" id="data" style="width:100%;padding:14px;font-size:16px;border:1.5px solid var(--cinza-200);border-radius:10px;background:var(--cinza-50);">
      </div>
    </div>
    
    <div class="campo" style="flex-direction:row; gap:10px;">
      <div style="flex:1;">
        <label>Início <span class="obrig">*</span></label>
        <input type="time" id="inicio" style="width:100%;padding:14px;font-size:16px;border:1.5px solid var(--cinza-200);border-radius:10px;background:var(--cinza-50);">
      </div>
      <div style="flex:1;">
        <label>Término <span class="obrig">*</span></label>
        <input type="time" id="fim" style="width:100%;padding:14px;font-size:16px;border:1.5px solid var(--cinza-200);border-radius:10px;background:var(--cinza-50);">
      </div>
    </div>

    <div class="secao">
      <div class="num">2</div>
      <div class="titulo">Dados do Solicitante</div>
    </div>

    <div class="campo">
      <label>Nome Completo / RE <span class="obrig">*</span></label>
      <input type="text" id="nome" placeholder="NOME DO POLICIAL / RE">
    </div>

    <div class="campo" style="flex-direction:row; gap:10px;">
      <div style="flex:1;">
        <label>Telefone <span class="obrig">*</span></label>
        <input type="text" id="telefone" placeholder="11-999999999">
      </div>
      <div style="flex:1;">
        <label>E-mail <span class="obrig">*</span></label>
        <input type="text" id="email" placeholder="EMAIL@POLICIAMILITAR.SP.GOV.BR" style="text-transform:none;">
      </div>
    </div>

    <div class="campo">
      <label>Finalidade <span class="obrig">*</span></label>
      <textarea id="finalidade" placeholder="Descreva a finalidade do agendamento..."></textarea>
    </div>

    <div id="msg"></div>

    <button class="btn-enviar" id="btnSalvar" onclick="salvar()">
      <span class="btn-text">Agendar Espaço</span>
      <div class="spinner"><div class="spin"></div></div>
    </button>
  </div>
  
  <div style="margin-top:20px; text-align:center;">
    <a href="?page=calendar" style="color:var(--azul-700); font-weight:600; text-decoration:none;">Ver Calendário de Reservas</a>
  </div>

  <script>
    function salvar() {
      const localEl = document.querySelector('input[name="local"]:checked');
      const data = document.getElementById('data').value;
      const inicio = document.getElementById('inicio').value;
      const fim = document.getElementById('fim').value;
      const nome = document.getElementById('nome').value;
      const telefone = document.getElementById('telefone').value;
      const email = document.getElementById('email').value;
      const finalidade = document.getElementById('finalidade').value;
      
      const btn = document.getElementById('btnSalvar');
      const msg = document.getElementById('msg');
      
      if(!localEl || !data || !inicio || !fim || !nome || !telefone || !email || !finalidade) {
        msg.className = 'erro';
        msg.innerText = 'Preencha todos os campos obrigatórios.';
        msg.style.display = 'block';
        return;
      }

      btn.disabled = true;
      btn.querySelector('.spinner').classList.add('ativo');
      btn.querySelector('.btn-text').style.display = 'none';
      msg.style.display = 'none';

      const d = {
        local: localEl.value,
        data: data,
        inicio: inicio,
        fim: fim,
        nome: nome,
        telefone: telefone,
        email: email,
        finalidade: finalidade,
        obs: ""
      };

      google.script.run.withSuccessHandler(r => {
        msg.className = 'sucesso';
        msg.innerText = 'Agendamento salvo com sucesso!';
        msg.style.display = 'block';
        btn.querySelector('.spinner').classList.remove('ativo');
        btn.querySelector('.btn-text').style.display = 'block';
        
        // Limpar form
        document.getElementById('nome').value = '';
        document.getElementById('finalidade').value = '';
        setTimeout(() => { btn.disabled = false; msg.style.display = 'none'; }, 3000);
      }).withFailureHandler(err => {
        msg.className = 'erro';
        msg.innerText = err.message;
        msg.style.display = 'block';
        btn.disabled = false;
        btn.querySelector('.spinner').classList.remove('ativo');
        btn.querySelector('.btn-text').style.display = 'block';
      }).salvar(d);
    }
  </script>
</body>
</html>`;
fs.writeFileSync(path.join(projectPath, 'agenda.html'), agendaHTML);

// Criar dashboard.html
const dashboardHTML = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
${commonHead}
  <title>Dashboard · Agenda 5º BPRv</title>
</head>
<body style="max-width:960px; margin:0 auto; display:block; padding: 20px;">
  ${headerHTML}
  
  <div style="display:flex; justify-content:space-between; align-items:center; margin-top:20px;">
    <h2 style="color:var(--azul-900); font-family:'Barlow Condensed',sans-serif; text-transform:uppercase; font-size:24px;">Painel Administrativo</h2>
    <div>
      <button onclick="window.top.location.href='?page=agenda'" style="padding:10px 16px; background:var(--ouro-500); color:var(--azul-900); border:none; border-radius:8px; font-weight:700; cursor:pointer;">Novo Agendamento</button>
      <button onclick="window.top.location.href='?page=calendar'" style="padding:10px 16px; background:var(--azul-700); color:white; border:none; border-radius:8px; font-weight:700; cursor:pointer; margin-left:10px;">Ver Calendário</button>
    </div>
  </div>

  <div class="table-container">
    <table id="tabelaAgendamentos">
      <thead>
        <tr>
          <th>Data/Hora</th>
          <th>Local</th>
          <th>Solicitante</th>
          <th>Contato</th>
          <th>Status</th>
          <th>Ações</th>
        </tr>
      </thead>
      <tbody id="tabelaBody">
        <tr><td colspan="6" style="text-align:center;">Carregando agendamentos...</td></tr>
      </tbody>
    </table>
  </div>

  <script>
    function carregar() {
      google.script.run.withSuccessHandler(dados => {
        const tbody = document.getElementById('tabelaBody');
        tbody.innerHTML = '';
        if(!dados || dados.length === 0) {
          tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">Nenhum agendamento encontrado.</td></tr>';
          return;
        }

        // Ordenar por data (mais recentes primeiro ou próximos)
        dados.sort((a,b) => new Date(b[3]) - new Date(a[3]));

        dados.forEach(row => {
          // row: ID(0), Cadastro(1), Local(2), Data(3), Inicio(4), Fim(5), Nome(6), Tel(7), Email(8), Fin(9), Status(10)...
          const dataParts = row[3].toString().split('-');
          let dataBr = row[3];
          if (dataParts.length === 3) {
             dataBr = dataParts[2] + '/' + dataParts[1] + '/' + dataParts[0];
          }
          
          let badgeClass = '';
          if(row[10] === 'PENDENTE') badgeClass = 'pendente';
          else if(row[10] === 'AUTORIZADO') badgeClass = 'autorizado';
          else badgeClass = 'cancelado';

          const tr = document.createElement('tr');
          tr.innerHTML = \`
            <td><strong>\${dataBr}</strong><br><span style="color:var(--cinza-500);font-size:12px;">\${row[4]} - \${row[5]}</span></td>
            <td><span style="font-weight:600;color:var(--azul-700);">\${row[2]}</span></td>
            <td>\${row[6]}<br><span style="color:var(--cinza-500);font-size:12px;">\${row[9].substring(0,30)}...</span></td>
            <td>\${row[7]}<br><span style="color:var(--cinza-500);font-size:12px;">\${row[8]}</span></td>
            <td><span class="badge \${badgeClass}">\${row[10]}</span></td>
            <td>
              \${row[10] !== 'CANCELADO' ? \`<button onclick="cancelar('\${row[0]}')" style="background:var(--vermelho);color:white;border:none;padding:6px 10px;border-radius:6px;cursor:pointer;font-weight:bold;font-size:12px;">Cancelar</button>\` : '-'}
            </td>
          \`;
          tbody.appendChild(tr);
        });
      }).listar();
    }

    function cancelar(id) {
      const motivo = prompt("Motivo do cancelamento:");
      if(!motivo) return;
      google.script.run.withSuccessHandler(r => {
        alert("Cancelado com sucesso!");
        carregar();
      }).cancelar(id, motivo);
    }

    // Init
    carregar();
  </script>
</body>
</html>`;
fs.writeFileSync(path.join(projectPath, 'dashboard.html'), dashboardHTML);

// Criar calendar.html
const calendarHTML = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
${commonHead}
  <title>Calendário · Agenda 5º BPRv</title>
</head>
<body style="max-width:960px; margin:0 auto; display:block; padding: 20px;">
  ${headerHTML}
  
  <div style="display:flex; justify-content:space-between; align-items:center; margin-top:20px; background:white; padding:15px; border-radius:12px; box-shadow:var(--shadow-sm);">
    <button onclick="mudarMes(-1)" style="padding:10px 16px; background:var(--cinza-200); border:none; border-radius:8px; font-weight:700; cursor:pointer;">&laquo; Mês Anterior</button>
    <h2 id="mesAno" style="color:var(--azul-900); font-family:'Barlow Condensed',sans-serif; text-transform:uppercase; font-size:24px; margin:0;"></h2>
    <button onclick="mudarMes(1)" style="padding:10px 16px; background:var(--cinza-200); border:none; border-radius:8px; font-weight:700; cursor:pointer;">Próximo Mês &raquo;</button>
  </div>

  <div class="calendar" id="calendar">
    <!-- Headers dias da semana -->
    <div class="cal-header">Dom</div>
    <div class="cal-header">Seg</div>
    <div class="cal-header">Ter</div>
    <div class="cal-header">Qua</div>
    <div class="cal-header">Qui</div>
    <div class="cal-header">Sex</div>
    <div class="cal-header">Sáb</div>
    <!-- Dias dinâmicos -->
  </div>
  
  <div style="margin-top:20px; text-align:center;">
    <a href="?page=agenda" style="color:var(--azul-700); font-weight:600; text-decoration:none; padding:10px 20px; background:white; border-radius:20px; box-shadow:var(--shadow-sm);">Voltar para Solicitação</a>
  </div>

  <script>
    let currentDate = new Date();
    let eventosGlobals = [];

    function carregarEventos() {
      google.script.run.withSuccessHandler(dados => {
        eventosGlobals = dados;
        renderCalendar();
      }).listar();
    }

    function mudarMes(delta) {
      currentDate.setMonth(currentDate.getMonth() + delta);
      renderCalendar();
    }

    function renderCalendar() {
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth();
      
      const mesNomes = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
      document.getElementById('mesAno').innerText = mesNomes[month] + ' ' + year;

      const firstDay = new Date(year, month, 1).getDay();
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      
      const cal = document.getElementById('calendar');
      
      // Limpar os dias (manter os 7 headers)
      while(cal.children.length > 7) {
        cal.removeChild(cal.lastChild);
      }

      // Preencher blanks antes do primeiro dia
      for(let i = 0; i < firstDay; i++) {
        const div = document.createElement('div');
        div.className = 'cal-day';
        div.style.background = 'transparent';
        div.style.border = 'none';
        cal.appendChild(div);
      }

      // Preencher os dias do mês
      for(let i = 1; i <= daysInMonth; i++) {
        const div = document.createElement('div');
        div.className = 'cal-day';
        
        const dateStr = \`\${year}-\${String(month+1).padStart(2,'0')}-\${String(i).padStart(2,'0')}\`;
        
        let eventsHtml = '';
        // Filtrar eventos para este dia que NÃO estejam cancelados
        const evs = eventosGlobals.filter(r => r[3] === dateStr && r[10] !== 'CANCELADO');
        evs.forEach(ev => {
          let tipo = ev[2].toLowerCase().replace(' ', '');
          let classe = 'cal-event';
          if(tipo.includes('quadra')) classe += ' quadra';
          else if(tipo.includes('audi')) classe += ' auditorio';
          else if(tipo.includes('quio')) classe += ' quiosque';
          eventsHtml += \`<div class="\${classe}">\${ev[4]} \${ev[2]}</div>\`;
        });

        div.innerHTML = \`<div class="cal-date">\${i}</div>\${eventsHtml}\`;
        cal.appendChild(div);
      }
    }

    // Init
    renderCalendar();
    carregarEventos();
  </script>
</body>
</html>`;
fs.writeFileSync(path.join(projectPath, 'calendar.html'), calendarHTML);

console.log('Arquivos gerados com sucesso!');
