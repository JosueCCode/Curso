    const money = value => Number(value || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    const safe = value => escapeHTML(value ?? "");
    const state = {
      currentUser: null,
      activePage: "dashboard",
      botOpen: false,
      botPendingAction: null,
      botMessages: [
        { role: "assistant", text: "Olá! Eu sou o Assistente Electro. Posso te ajudar com pedidos, materiais, engenharia, financeiro e próximos passos." }
      ],
      engineeringResult: null,
      users: [
        { email: "gerente@electro.com", senha: "123456", perfil: "gerente" },
        { email: "tecnico@electro.com", senha: "123456", perfil: "tecnico" },
        { email: "cliente@electro.com", senha: "123456", perfil: "cliente" }
      ],
      materiaisCatalogo: [
        { id: 1, nome: "Cabo flexível 2,5mm²", unidade: "metro", preco: 3.2 },
        { id: 2, nome: "Cabo flexível 4mm²", unidade: "metro", preco: 5.1 },
        { id: 3, nome: "Cabo flexível 6mm²", unidade: "metro", preco: 7.4 },
        { id: 4, nome: "Disjuntor monopolar 20A", unidade: "un", preco: 18 },
        { id: 5, nome: "Disjuntor bipolar 32A", unidade: "un", preco: 42 },
        { id: 6, nome: "Eletroduto corrugado 3/4", unidade: "metro", preco: 2.8 },
        { id: 7, nome: "Tomada 20A", unidade: "un", preco: 14 },
        { id: 8, nome: "Caixa 4x2", unidade: "un", preco: 4.5 }
      ],
      pedidos: [
        { id: 101, cliente: "Carlos Almeida", emailCliente: "cliente@electro.com", telefone: "(11) 99999-1001", tipo: "Instalação de tomadas", endereco: "Jardim Itália, Várzea Paulista", descricao: "Instalar tomadas 20A na cozinha e revisar circuito.", status: "Em Triagem", tecnico: "", valorEstimado: 480, valorFinal: 0, pagamento: "PIX", data: "2026-06-18", materiais: [] },
        { id: 102, cliente: "Marina Costa", emailCliente: "marina@email.com", telefone: "(11) 99999-1002", tipo: "Quadro de distribuição", endereco: "Centro, Jundiaí", descricao: "Troca de disjuntores e identificação dos circuitos.", status: "Orçamento Enviado", tecnico: "tecnico@electro.com", valorEstimado: 850, valorFinal: 1180, pagamento: "Cartão", data: "2026-06-16", materiais: [{ nome: "Disjuntor bipolar 32A", unidade: "un", qtd: 2 }, { nome: "Cabo flexível 6mm²", unidade: "metro", qtd: 12 }] },
        { id: 103, cliente: "Roberto Lima", emailCliente: "roberto@email.com", telefone: "(11) 99999-1003", tipo: "Chuveiro", endereco: "Vila Arens, Jundiaí", descricao: "Circuito aquece ao ligar chuveiro.", status: "Em Execução", tecnico: "tecnico@electro.com", valorEstimado: 380, valorFinal: 620, pagamento: "PIX", data: "2026-06-14", materiais: [{ nome: "Cabo flexível 4mm²", unidade: "metro", qtd: 18 }, { nome: "Disjuntor bipolar 32A", unidade: "un", qtd: 1 }] },
        { id: 104, cliente: "Ana Martins", emailCliente: "ana@email.com", telefone: "(11) 99999-1004", tipo: "Iluminação", endereco: "Cidade Jardim, Várzea Paulista", descricao: "Instalação de plafons e interruptores paralelos.", status: "Finalizado", tecnico: "tecnico@electro.com", valorEstimado: 700, valorFinal: 920, pagamento: "Dinheiro", data: "2026-06-10", materiais: [{ nome: "Cabo flexível 2,5mm²", unidade: "metro", qtd: 30 }, { nome: "Eletroduto corrugado 3/4", unidade: "metro", qtd: 10 }] }
      ]
    };



    function applyTheme(theme) {
      document.body.setAttribute("data-theme", theme);
      localStorage.setItem("electroTheme", theme);
      updateThemeButtons(theme);
    }

    function loadTheme() {
      const theme = localStorage.getItem("electroTheme") || "light";
      document.body.setAttribute("data-theme", theme);
      updateThemeButtons(theme);
    }

    function updateThemeButtons(theme) {
      document.querySelectorAll("[data-theme-option]").forEach(button => {
        button.classList.toggle("active-theme", button.dataset.themeOption === theme);
      });
    }

    const menus = {
      cliente: [["dashboard", "⌂", "Dashboard"], ["abrirPedido", "+", "Abrir Pedido"], ["pedidos", "▤", "Meus Pedidos"]],
      tecnico: [["dashboard", "⌂", "Dashboard"], ["pedidos", "▤", "Pedidos Disponíveis"], ["meusServicos", "◉", "Meus Serviços"], ["engenharia", "⚙", "Engenharia"], ["materiais", "▦", "Materiais"], ["financeiro", "$", "Financeiro"], ["relatorios", "□", "Relatórios"]],
      gerente: [["dashboard", "⌂", "Dashboard"], ["pedidos", "▤", "Pedidos"], ["triagem", "◇", "Triagem"], ["meusServicos", "◉", "Serviços"], ["engenharia", "⚙", "Engenharia"], ["orcamentos", "◫", "Orçamentos"], ["materiais", "▦", "Materiais"], ["financeiro", "$", "Financeiro"], ["gestao", "▣", "Gestão"], ["relatorios", "□", "Relatórios"], ["configuracoes", "⚙", "Configurações"]]
    };

    document.getElementById("loginForm").addEventListener("submit", e => {
      e.preventDefault();
      const email = document.getElementById("loginEmail").value.trim();
      const senha = document.getElementById("loginSenha").value;
      const perfil = document.getElementById("loginPerfil").value;
      const user = state.users.find(u => u.email === email && u.senha === senha && u.perfil === perfil);
      if (!user) return alert("Login inválido. Confira perfil, email e senha.");
      state.currentUser = user;
      state.activePage = "dashboard";
      state.botOpen = false;
      state.botPendingAction = null;
      renderApp();
    });

    document.getElementById("cadastroForm").addEventListener("submit", e => {
      e.preventDefault();
      const perfil = document.getElementById("cadastroPerfil").value;
      const email = document.getElementById("cadastroEmail").value.trim();
      const senha = document.getElementById("cadastroSenha").value;
      const confirmar = document.getElementById("cadastroConfirmar").value;
      if (senha !== confirmar) return alert("As senhas não conferem.");
      if (state.users.some(u => u.email === email)) return alert("Este email já está cadastrado.");
      state.users.push({ email, senha, perfil });
      alert("Cadastro realizado. Faça login para continuar.");
      setAuthMode("login");
      document.getElementById("loginEmail").value = email;
      document.getElementById("loginPerfil").value = perfil;
    });

    function setAuthMode(mode) {
      document.getElementById("loginForm").classList.toggle("hidden", mode !== "login");
      document.getElementById("cadastroForm").classList.toggle("hidden", mode !== "cadastro");
      document.getElementById("tabLogin").classList.toggle("active", mode === "login");
      document.getElementById("tabCadastro").classList.toggle("active", mode === "cadastro");
    }

    function renderApp() {
      document.getElementById("authScreen").classList.add("hidden");
      document.getElementById("app").classList.remove("hidden");
      document.getElementById("userEmail").textContent = state.currentUser.email;
      document.getElementById("userPerfil").textContent = state.currentUser.perfil;
      renderSidebar(); renderPage(); renderBot();
    }

    function renderSidebar() {
      const nav = document.getElementById("sidebarNav");
      nav.innerHTML = menus[state.currentUser?.perfil || "gerente"].map(([page, icon, label]) => `<button class="sidebar-item ${state.activePage === page ? "active" : ""}" onclick="goTo('${page}')"><span>${icon}</span> ${label}</button>`).join("");
    }

    function goTo(page) { state.activePage = page; document.getElementById("sidebar").classList.remove("open"); renderSidebar(); renderPage(); renderBot(); }
    function toggleSidebar() { document.getElementById("sidebar").classList.toggle("open"); }
    function logout() { state.currentUser = null; state.activePage = "dashboard"; state.botOpen = false; state.botPendingAction = null; document.getElementById("authScreen").classList.remove("hidden"); document.getElementById("app").classList.add("hidden"); renderBot(); }

    function getPedidosVisiveis() {
      if (state.currentUser.perfil === "cliente") return state.pedidos.filter(p => p.emailCliente === state.currentUser.email);
      if (state.currentUser.perfil === "tecnico") return state.pedidos.filter(p => !p.tecnico || p.tecnico === state.currentUser.email);
      return state.pedidos;
    }

    function statusClass(status) {
      return ({ "Novo Pedido":"status-novo", "Em Triagem":"status-triagem", "Vistoria":"status-vistoria", "Orçamento Enviado":"status-orcamento", "Aprovado":"status-aprovado", "Agendado":"status-agendado", "Em Execução":"status-execucao", "Finalizado":"status-finalizado", "Financeiro":"status-financeiro", "Gestão":"status-gestao" })[status] || "status-financeiro";
    }

    function renderPage() {
      const map = { dashboard: renderDashboard, abrirPedido: renderAbrirPedido, pedidos: renderPedidos, triagem: renderTriagem, meusServicos: renderMeusServicos, engenharia: renderEngenharia, orcamentos: renderOrcamentos, materiais: renderMateriais, financeiro: renderFinanceiro, gestao: renderGestao, relatorios: renderRelatorios, configuracoes: renderConfiguracoes };
      (map[state.activePage] || renderDashboard)(); renderRightPanel(); renderBot();
    }
    function setMain(html) { document.getElementById("mainWorkspace").innerHTML = html; }

    function renderDashboard() {
      const pedidos = getPedidosVisiveis();
      const receita = pedidos.reduce((s, p) => s + (p.valorFinal || p.valorEstimado || 0), 0);
      const novos = pedidos.filter(p => p.status === "Novo Pedido" || p.status === "Em Triagem").length;
      const aprovados = pedidos.filter(p => p.status === "Aprovado" || p.status === "Em Execução").length;
      setMain(`<div class="page-header"><div><h2>Dashboard operacional</h2><p>Visão rápida dos serviços, prioridades e decisões importantes do dia.</p></div>${state.currentUser.perfil === "cliente" ? `<button class="btn btn-primary" onclick="goTo('abrirPedido')">Abrir novo pedido</button>` : ""}</div><section class="kpi-grid"><div class="kpi-card"><div class="kpi-label">Pedidos ativos</div><div class="kpi-value">${pedidos.length}</div><div class="kpi-note">Serviços visíveis para seu perfil</div></div><div class="kpi-card"><div class="kpi-label">Novos / triagem</div><div class="kpi-value">${novos}</div><div class="kpi-note">Precisam de análise</div></div><div class="kpi-card"><div class="kpi-label">Aprovados / execução</div><div class="kpi-value">${aprovados}</div><div class="kpi-note">Operação em andamento</div></div><div class="kpi-card"><div class="kpi-label">Receita prevista</div><div class="kpi-value">${money(receita)}</div><div class="kpi-note">Com base nos pedidos</div></div></section><div class="grid-2"><section class="content-card"><h3>Prioridades de hoje</h3><p class="card-subtitle">O sistema destaca o que precisa de ação primeiro.</p>${renderPrioridades(pedidos)}</section><section class="content-card"><h3>Resumo por status</h3><p class="card-subtitle">Distribuição atual do fluxo operacional.</p>${renderStatusResumo(pedidos)}</section></div><section class="content-card"><h3>Serviços recentes</h3><p class="card-subtitle">Pedidos mais importantes para acompanhamento rápido.</p><div class="service-grid">${pedidos.slice(0, 4).map(renderPedidoCard).join("") || empty("Nenhum pedido encontrado.")}</div></section>`);
    }

    function renderPrioridades(pedidos) {
      const items = [...pedidos.filter(p => p.status === "Em Triagem").map(p => `Triar pedido de ${p.cliente}`), ...pedidos.filter(p => !p.tecnico && state.currentUser.perfil !== "cliente").map(p => `Atribuir técnico para ${p.cliente}`), ...pedidos.filter(p => p.status === "Orçamento Enviado").map(p => `Acompanhar orçamento de ${p.cliente}`)].slice(0, 6);
      return items.length ? items.map(i => `<div class="alert-box alert-warning">${i}</div>`).join("") : empty("Nenhuma prioridade crítica no momento.");
    }

    function renderStatusResumo(pedidos) {
      const statuses = [...new Set(pedidos.map(p => p.status))];
      return statuses.map(status => `<div class="alert-box"><span class="status-badge ${statusClass(status)}">${status}</span> <strong>${pedidos.filter(p => p.status === status).length}</strong> serviço(s)</div>`).join("") || empty("Nenhum status encontrado.");
    }

    function renderAbrirPedido() {
      setMain(`<div class="page-header"><div><h2>Abrir pedido de serviço</h2><p>Informe o problema com clareza para facilitar a triagem técnica.</p></div></div><section class="content-card"><form onsubmit="criarPedido(event)"><div class="form-grid"><div class="form-group"><label>Cliente</label><input id="novoCliente" required placeholder="Nome completo" /></div><div class="form-group"><label>Telefone</label><input id="novoTelefone" required placeholder="(00) 00000-0000" /></div><div class="form-group"><label>Tipo de serviço</label><select id="novoTipo"><option>Instalação elétrica</option><option>Manutenção corretiva</option><option>Quadro de distribuição</option><option>Chuveiro</option><option>Tomadas e iluminação</option></select></div><div class="form-group"><label>Endereço</label><input id="novoEndereco" required /></div><div class="form-group full"><label>Descrição do problema</label><textarea id="novoDescricao" required placeholder="Descreva o que está acontecendo, urgência, local e observações."></textarea></div></div><button class="btn btn-primary">Enviar pedido</button></form></section>`);
    }

    function criarPedido(event) {
      event.preventDefault();
      state.pedidos.unshift({ id: Date.now(), cliente: document.getElementById("novoCliente").value, emailCliente: state.currentUser.email, telefone: document.getElementById("novoTelefone").value, tipo: document.getElementById("novoTipo").value, endereco: document.getElementById("novoEndereco").value, descricao: document.getElementById("novoDescricao").value, status: "Novo Pedido", tecnico: "", valorEstimado: 0, valorFinal: 0, pagamento: "A definir", data: new Date().toISOString().slice(0, 10), materiais: [] });
      goTo("pedidos");
    }

    function renderPedidos() {
      const pedidos = getPedidosVisiveis();
      setMain(`<div class="page-header"><div><h2>${state.currentUser.perfil === "cliente" ? "Meus pedidos" : "Pedidos"}</h2><p>Acompanhe status, responsável, valores e próximos passos.</p></div>${state.currentUser.perfil === "cliente" ? `<button class="btn btn-primary" onclick="goTo('abrirPedido')">Novo pedido</button>` : ""}</div><section class="content-card"><div class="service-grid">${pedidos.map(renderPedidoCard).join("") || empty("Nenhum pedido encontrado.")}</div></section>`);
    }

    function renderPedidoCard(p) {
      return `<article class="service-card"><div class="service-card-header"><div><h4>${safe(p.cliente)}</h4><p>${safe(p.tipo)}</p></div><span class="status-badge ${statusClass(p.status)}">${safe(p.status)}</span></div><p>${safe(p.descricao)}</p><div class="service-meta"><div class="meta-item"><span>Local</span>${safe(p.endereco)}</div><div class="meta-item"><span>Técnico</span>${safe(p.tecnico || "Sem responsável")}</div><div class="meta-item"><span>Valor</span>${money(p.valorFinal || p.valorEstimado)}</div><div class="meta-item"><span>Data</span>${formatDate(p.data)}</div></div><div class="actions">${state.currentUser.perfil !== "cliente" && !p.tecnico ? `<button class="btn btn-primary" onclick="assumirPedido(${p.id})">Assumir</button>` : ""}${state.currentUser.perfil !== "cliente" ? `<button class="btn btn-secondary" onclick="alterarStatus(${p.id})">Avançar status</button>` : ""}<button class="btn btn-secondary" onclick="selecionarPedidoRelatorio(${p.id})">Relatório</button></div></article>`;
    }

    function assumirPedido(id) { const p = state.pedidos.find(x => x.id === id); p.tecnico = state.currentUser.email; if (p.status === "Novo Pedido" || p.status === "Em Triagem") p.status = "Vistoria"; renderPage(); }
    function alterarStatus(id) { const fluxo = ["Novo Pedido", "Em Triagem", "Vistoria", "Orçamento Enviado", "Aprovado", "Agendado", "Em Execução", "Finalizado"]; const p = state.pedidos.find(x => x.id === id); const idx = fluxo.indexOf(p.status); p.status = fluxo[Math.min(idx + 1, fluxo.length - 1)]; renderPage(); }
    function selecionarPedidoRelatorio(id) { state.selectedPedidoId = id; goTo("relatorios"); }

    function renderTriagem() { const pedidos = state.pedidos.filter(p => p.status === "Novo Pedido" || p.status === "Em Triagem"); setMain(`<div class="page-header"><div><h2>Triagem</h2><p>Análise rápida dos pedidos novos para encaminhar vistoria, orçamento ou técnico.</p></div></div><section class="content-card"><div class="service-grid">${pedidos.map(renderPedidoCard).join("") || empty("Nenhum pedido aguardando triagem.")}</div></section>`); }
    function renderMeusServicos() { const pedidos = state.currentUser.perfil === "tecnico" ? state.pedidos.filter(p => p.tecnico === state.currentUser.email) : state.pedidos; setMain(`<div class="page-header"><div><h2>Meus serviços</h2><p>Cards operacionais com botões rápidos para execução em campo.</p></div></div><section class="content-card"><div class="service-grid">${pedidos.map(renderPedidoCard).join("") || empty("Nenhum serviço em execução.")}</div></section>`); }

    function renderEngenharia() {
      const result = state.engineeringResult;
      setMain(`<div class="page-header"><div><h2>Engenharia técnica</h2><p>Assistente para dimensionamento básico de circuito, cabo, disjuntor e materiais.</p></div></div><div class="grid-2"><section class="content-card"><h3>Dados do circuito</h3><p class="card-subtitle">Preencha os dados principais para gerar uma recomendação técnica.</p><form onsubmit="calcularEngenharia(event)"><div class="form-grid"><div class="form-group"><label>Tipo de cálculo</label><select id="engTipo"><option value="tomadas">Tomadas</option><option value="chuveiro">Chuveiro</option><option value="iluminacao">Iluminação</option><option value="ar">Ar-condicionado</option></select></div><div class="form-group"><label>Potência total (W)</label><input id="engPotencia" type="number" value="5500" min="1" required /></div><div class="form-group"><label>Tensão (V)</label><select id="engTensao"><option value="127">127V</option><option value="220" selected>220V</option></select></div><div class="form-group"><label>Quantidade de pontos</label><input id="engPontos" type="number" value="3" min="1" required /></div><div class="form-group"><label>Distância estimada (m)</label><input id="engDistancia" type="number" value="20" min="1" required /></div><div class="form-group"><label>Margem de sobra (%)</label><input id="engMargem" type="number" value="15" min="0" required /></div></div><button class="btn btn-primary">Calcular dimensionamento</button></form></section><section class="content-card"><h3>Resultado técnico</h3><p class="card-subtitle">Resumo do último cálculo realizado.</p>${result ? `<div class="kpi-grid" style="grid-template-columns: repeat(2, 1fr);"><div class="kpi-card"><div class="kpi-label">Corrente</div><div class="kpi-value">${result.corrente} A</div></div><div class="kpi-card"><div class="kpi-label">Cabo</div><div class="kpi-value">${result.cabo}</div></div><div class="kpi-card"><div class="kpi-label">Disjuntor</div><div class="kpi-value">${result.disjuntor}</div></div><div class="kpi-card"><div class="kpi-label">Metragem</div><div class="kpi-value">${result.metros} m</div></div></div><div class="alert-box alert-warning">${result.alerta}</div><button class="btn btn-success" onclick="adicionarMateriaisEngenharia()">Adicionar materiais ao pedido mais recente</button>` : empty("Nenhum cálculo executado ainda.")}</section></div>`);
    }

    function calcularEngenharia(event) {
      event.preventDefault();
      const potencia = Number(document.getElementById("engPotencia").value), tensao = Number(document.getElementById("engTensao").value), distancia = Number(document.getElementById("engDistancia").value), margem = Number(document.getElementById("engMargem").value), corrente = potencia / tensao;
      let cabo = "2,5mm²", disjuntor = "20A";
      if (corrente > 20 && corrente <= 28) { cabo = "4mm²"; disjuntor = "32A"; } else if (corrente > 28) { cabo = "6mm²"; disjuntor = "40A"; }
      state.engineeringResult = { corrente: corrente.toFixed(1), cabo, disjuntor, metros: Math.ceil(distancia * (1 + margem / 100)), alerta: corrente > 28 ? "Corrente elevada. Confirme norma, método de instalação e queda de tensão antes da execução." : "Dimensionamento preliminar gerado. Validar condições reais em campo.", materiais: [{ nome: `Cabo flexível ${cabo}`, unidade: "metro", qtd: Math.ceil(distancia * (1 + margem / 100)) }, { nome: `Disjuntor ${disjuntor}`, unidade: "un", qtd: 1 }, { nome: "Eletroduto corrugado 3/4", unidade: "metro", qtd: Math.ceil(distancia * 0.8) }] };
      renderPage();
    }

    function adicionarMateriaisEngenharia() { if (!state.engineeringResult) return; const pedido = getPedidosVisiveis().find(p => p.status !== "Finalizado") || state.pedidos[0]; pedido.materiais.push(...state.engineeringResult.materiais); alert("Materiais adicionados ao pedido: " + pedido.cliente); goTo("materiais"); }

    function renderMateriais() {
      const pedido = getPedidosVisiveis()[0];
      setMain(`<div class="page-header"><div><h2>Materiais</h2><p>Catálogo técnico e lista vinculada ao pedido.</p></div></div><div class="grid-2"><section class="content-card"><h3>Catálogo de materiais</h3><p class="card-subtitle">Selecione materiais pré-cadastrados para adicionar ao pedido principal.</p><table class="data-table"><thead><tr><th>Material</th><th>Unidade</th><th>Preço</th><th>Ação</th></tr></thead><tbody>${state.materiaisCatalogo.map(m => `<tr><td>${safe(m.nome)}</td><td>${safe(m.unidade)}</td><td>${money(m.preco)}</td><td><button class="btn btn-secondary" onclick="adicionarMaterialManual(${m.id})">Adicionar</button></td></tr>`).join("")}</tbody></table></section><section class="content-card"><h3>Lista do pedido</h3><p class="card-subtitle">${pedido ? "Pedido: " + safe(pedido.cliente) : "Nenhum pedido disponível"}</p>${pedido ? renderMaterialList(pedido) : empty("Nenhum pedido disponível.")}</section></div>`);
    }

    function adicionarMaterialManual(id) { const material = state.materiaisCatalogo.find(m => m.id === id); const pedido = getPedidosVisiveis()[0]; if (!pedido) return alert("Nenhum pedido disponível."); pedido.materiais.push({ nome: material.nome, unidade: material.unidade, qtd: 1 }); renderPage(); }
    function renderMaterialList(pedido) { return !pedido.materiais.length ? empty("Nenhum material adicionado ainda. Faça a vistoria ou execute um dimensionamento técnico para gerar a lista.") : `<div class="material-list">${pedido.materiais.map((m, index) => `<div class="material-item"><strong>${safe(m.qtd)}</strong><span>${safe(m.unidade)}</span><span>${safe(m.nome)}</span><button class="btn btn-danger" onclick="removerMaterial(${pedido.id}, ${index})">Remover</button></div>`).join("")}</div>`; }
    function removerMaterial(pedidoId, index) { const pedido = state.pedidos.find(p => p.id === pedidoId); pedido.materiais.splice(index, 1); renderPage(); }

    function renderOrcamentos() {
      const pedidos = getPedidosVisiveis();
      setMain(`<div class="page-header"><div><h2>Orçamentos</h2><p>Calcule, acompanhe e aprove propostas de serviço.</p></div></div><section class="content-card"><table class="data-table"><thead><tr><th>Cliente</th><th>Serviço</th><th>Prévio</th><th>Definitivo</th><th>Pagamento</th><th>Status</th><th>Ações</th></tr></thead><tbody>${pedidos.map(p => `<tr><td>${safe(p.cliente)}</td><td>${safe(p.tipo)}</td><td>${money(p.valorEstimado)}</td><td>${money(p.valorFinal)}</td><td>${safe(p.pagamento)}</td><td><span class="status-badge ${statusClass(p.status)}">${safe(p.status)}</span></td><td><button class="btn btn-secondary" onclick="calcularOrcamento(${p.id})">Calcular</button><button class="btn btn-success" onclick="aprovarOrcamento(${p.id})">Aprovar</button></td></tr>`).join("")}</tbody></table></section>`);
    }
    function calcularOrcamento(id) { const p = state.pedidos.find(x => x.id === id); const materiais = p.materiais.length * 75; p.valorFinal = (p.valorEstimado || 350) + materiais + 180 + 80; p.status = "Orçamento Enviado"; renderPage(); }
    function aprovarOrcamento(id) { const p = state.pedidos.find(x => x.id === id); p.status = "Aprovado"; renderPage(); }

    function renderFinanceiro() {
      const pedidos = getPedidosVisiveis(), receita = pedidos.reduce((s, p) => s + (p.valorFinal || p.valorEstimado || 0), 0), custos = pedidos.reduce((s, p) => s + (p.materiais.length * 55), 0), lucro = receita - custos;
      setMain(`<div class="page-header"><div><h2>Financeiro</h2><p>Receitas, custos, despesas e saldo dos serviços.</p></div></div><section class="kpi-grid"><div class="kpi-card"><div class="kpi-label">Receita</div><div class="kpi-value">${money(receita)}</div></div><div class="kpi-card"><div class="kpi-label">Custos</div><div class="kpi-value">${money(custos)}</div></div><div class="kpi-card"><div class="kpi-label">Lucro</div><div class="kpi-value">${money(lucro)}</div></div><div class="kpi-card"><div class="kpi-label">Saldo líquido</div><div class="kpi-value">${money(lucro * 0.88)}</div></div></section><section class="content-card"><h3>Serviços que compõem os números</h3><table class="data-table"><thead><tr><th>Cliente</th><th>Status</th><th>Receita</th><th>Materiais</th><th>Pagamento</th></tr></thead><tbody>${pedidos.map(p => `<tr><td>${safe(p.cliente)}</td><td><span class="status-badge ${statusClass(p.status)}">${safe(p.status)}</span></td><td>${money(p.valorFinal || p.valorEstimado)}</td><td>${p.materiais.length}</td><td>${safe(p.pagamento)}</td></tr>`).join("")}</tbody></table></section>`);
    }

    function renderGestao() {
      const pedidos = state.pedidos, receita = pedidos.reduce((s, p) => s + (p.valorFinal || p.valorEstimado || 0), 0), custos = pedidos.reduce((s, p) => s + (p.materiais.length * 55), 0), ticket = pedidos.length ? receita / pedidos.length : 0;
      setMain(`<div class="page-header"><div><h2>Gestão</h2><p>Visão administrativa para produtividade, receita, alertas e conversão.</p></div></div><section class="kpi-grid"><div class="kpi-card"><div class="kpi-label">Total de serviços</div><div class="kpi-value">${pedidos.length}</div></div><div class="kpi-card"><div class="kpi-label">Receita</div><div class="kpi-value">${money(receita)}</div></div><div class="kpi-card"><div class="kpi-label">Lucro líquido</div><div class="kpi-value">${money(receita - custos)}</div></div><div class="kpi-card"><div class="kpi-label">Ticket médio</div><div class="kpi-value">${money(ticket)}</div></div></section><div class="grid-2"><section class="content-card"><h3>Produtividade dos técnicos</h3><table class="data-table"><thead><tr><th>Técnico</th><th>Serviços</th><th>Finalizados</th></tr></thead><tbody><tr><td>tecnico@electro.com</td><td>${pedidos.filter(p => p.tecnico === "tecnico@electro.com").length}</td><td>${pedidos.filter(p => p.tecnico === "tecnico@electro.com" && p.status === "Finalizado").length}</td></tr></tbody></table></section><section class="content-card"><h3>Materiais mais utilizados</h3>${rankingMateriais()}</section></div>`);
    }

    function rankingMateriais() { const count = {}; state.pedidos.flatMap(p => p.materiais).forEach(m => { count[m.nome] = (count[m.nome] || 0) + Number(m.qtd || 1); }); const items = Object.entries(count).sort((a, b) => b[1] - a[1]); return items.length ? items.map(([nome, qtd]) => `<div class="alert-box"><strong>${nome}</strong><br>${qtd} unidade(s)/metro(s)</div>`).join("") : empty("Nenhum material utilizado."); }

    function renderRelatorios() {
      const pedido = state.pedidos.find(p => p.id === state.selectedPedidoId) || getPedidosVisiveis()[0];
      setMain(`<div class="page-header"><div><h2>Relatórios</h2><p>Documento operacional para leitura e acompanhamento do serviço.</p></div></div>${pedido ? `<section class="report-doc"><h3>Relatório de Serviço #${pedido.id}</h3><p><strong>Cliente:</strong> ${safe(pedido.cliente)}</p><p><strong>Telefone:</strong> ${safe(pedido.telefone)}</p><p><strong>Serviço:</strong> ${safe(pedido.tipo)}</p><p><strong>Endereço:</strong> ${safe(pedido.endereco)}</p><p><strong>Técnico:</strong> ${safe(pedido.tecnico || "Sem responsável")}</p><p><strong>Status:</strong> <span class="status-badge ${statusClass(pedido.status)}">${safe(pedido.status)}</span></p><p><strong>Valor estimado:</strong> ${money(pedido.valorEstimado)}</p><p><strong>Valor definitivo:</strong> ${money(pedido.valorFinal)}</p><p><strong>Pagamento:</strong> ${safe(pedido.pagamento)}</p><p><strong>Observações:</strong> ${safe(pedido.descricao)}</p><p><strong>Materiais:</strong></p>${renderMaterialList(pedido)}</section>` : empty("Nenhum relatório disponível.")}`);
    }

    function renderConfiguracoes() {
      const currentTheme = localStorage.getItem("electroTheme") || "light";
      setMain(`
        <div class="page-header">
          <div>
            <h2>Configurações</h2>
            <p>Área administrativa do sistema.</p>
          </div>
        </div>

        <section class="content-card">
          <h3>Tema da Interface</h3>
          <p class="card-subtitle">Escolha a skin visual do ElectroGestor. A preferência fica salva neste navegador.</p>
          <div class="theme-selector">
            <button class="btn btn-secondary ${currentTheme === "light" ? "active-theme" : ""}" data-theme-option="light" onclick="applyTheme('light')">☀️ Light</button>
            <button class="btn btn-secondary ${currentTheme === "dark" ? "active-theme" : ""}" data-theme-option="dark" onclick="applyTheme('dark')">🌙 Dark</button>
            <button class="btn btn-secondary ${currentTheme === "dark-blue" ? "active-theme" : ""}" data-theme-option="dark-blue" onclick="applyTheme('dark-blue')">🔵 Dark Blue</button>
          </div>
        </section>

        <section class="content-card">
          <h3>Parâmetros do MVP</h3>
          <p class="card-subtitle">Sistema organizado para escala, com dados em memória e sem dependências externas.</p>
          <div class="alert-box alert-success">Autenticação, pedidos, engenharia, materiais, financeiro, gestão e relatórios ativos.</div>
        </section>
      `);
      updateThemeButtons(currentTheme);
    }

    function renderRightPanel() {
      const pedidos = getPedidosVisiveis(), receita = pedidos.reduce((s, p) => s + (p.valorFinal || p.valorEstimado || 0), 0), atrasados = pedidos.filter(p => new Date(p.data) < new Date("2026-06-15") && p.status !== "Finalizado"), pendentes = pedidos.filter(p => !p.tecnico && state.currentUser.perfil !== "cliente");
      document.getElementById("rightPanel").innerHTML = `<h3>Inteligência operacional</h3><p>Dados essenciais para decisão rápida.</p><div class="insight-card"><strong>Receita prevista</strong><span>${money(receita)} em serviços visíveis.</span></div><div class="insight-card"><strong>Serviços atrasados</strong><span>${atrasados.length} serviço(s) exigem atenção.</span></div><div class="insight-card"><strong>Pedidos sem técnico</strong><span>${pendentes.length} pedido(s) precisam de responsável.</span></div>${state.engineeringResult ? `<div class="insight-card"><strong>Último cálculo técnico</strong><span>Corrente ${state.engineeringResult.corrente} A, cabo ${state.engineeringResult.cabo}, disjuntor ${state.engineeringResult.disjuntor}.</span></div>` : ""}<h3 style="margin-top:22px;">Alertas</h3>${renderAlertas(pedidos)}`;
    }


    function ensureBotState() {
      if (!Array.isArray(state.botMessages) || !state.botMessages.length) {
        state.botMessages = [{ role: "assistant", text: "Olá! Eu sou o Assistente Electro. Posso te ajudar com pedidos, materiais, engenharia, financeiro e próximos passos." }];
      }
      if (typeof state.botOpen !== "boolean") state.botOpen = false;
      if (!Object.prototype.hasOwnProperty.call(state, "botPendingAction")) state.botPendingAction = null;
    }

    function escapeHTML(text) {
      return String(text ?? "").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#039;");
    }

    function normalizeBotText(text) {
      return String(text || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    }

    function getCurrentPerfil() {
      return state.currentUser?.perfil || "cliente";
    }

    function getPageLabel(page) {
      const labels = {
        dashboard: "Dashboard",
        abrirPedido: "Abrir Pedido",
        pedidos: "Pedidos",
        triagem: "Triagem",
        meusServicos: "Meus Serviços",
        engenharia: "Engenharia",
        orcamentos: "Orçamentos",
        materiais: "Materiais",
        financeiro: "Financeiro",
        gestao: "Gestão",
        relatorios: "Relatórios",
        configuracoes: "Configurações"
      };
      return labels[page] || page;
    }

    function canAccessPage(page) {
      const perfil = getCurrentPerfil();
      return (menus[perfil] || []).some(([p]) => p === page);
    }

    function getNextStatus(status) {
      const fluxo = ["Novo Pedido", "Em Triagem", "Vistoria", "Orçamento Enviado", "Aprovado", "Agendado", "Em Execução", "Finalizado"];
      const idx = fluxo.indexOf(status);
      if (idx < 0) return fluxo[0];
      return fluxo[Math.min(idx + 1, fluxo.length - 1)];
    }

    function createBotAction(type, payload = {}) {
      state.botPendingAction = { type, ...payload };
      return state.botPendingAction;
    }

    function confirmBotAction() {
      ensureBotState();
      if (!state.botPendingAction) return;
      const action = { ...state.botPendingAction };
      state.botPendingAction = null;
      executeBotAction(action);
    }

    function cancelBotAction() {
      ensureBotState();
      state.botPendingAction = null;
      addBotMessage("assistant", "Ação cancelada. Nenhuma alteração foi feita.");
      state.botOpen = true;
      renderBot();
    }

    function executeBotAction(action) {
      if (!action || !action.type) return;
      const perfil = getCurrentPerfil();

      if (action.type === "goTo") {
        if (!canAccessPage(action.page)) {
          addBotMessage("assistant", `Não posso abrir ${getPageLabel(action.page)} para este perfil. Essa área não está liberada para ${perfil}.`);
          state.botOpen = true;
          renderBot();
          return;
        }
        goTo(action.page);
        addBotMessage("assistant", `Pronto. Abri a área ${getPageLabel(action.page)}.`);
      }

      else if (action.type === "assumirPedido") {
        if (perfil === "cliente") {
          addBotMessage("assistant", "Essa ação é restrita para técnico ou gerente.");
        } else {
          const pedido = state.pedidos.find(p => p.id === action.pedidoId);
          if (!pedido) addBotMessage("assistant", "Não encontrei esse pedido. Nenhuma alteração foi feita.");
          else if (pedido.status === "Finalizado") addBotMessage("assistant", `O pedido #${pedido.id} já está finalizado e não pode ser assumido.`);
          else if (pedido.tecnico && pedido.tecnico !== state.currentUser.email && perfil !== "gerente") addBotMessage("assistant", `O pedido #${pedido.id} já está com responsável.`);
          else {
            assumirPedido(pedido.id);
            addBotMessage("assistant", `Pedido #${pedido.id} assumido com sucesso.`);
          }
        }
      }

      else if (action.type === "avancarStatus") {
        if (perfil === "cliente") {
          addBotMessage("assistant", "Essa ação é restrita para técnico ou gerente.");
        } else {
          const pedido = state.pedidos.find(p => p.id === action.pedidoId);
          if (!pedido) addBotMessage("assistant", "Não encontrei esse pedido. Nenhuma alteração foi feita.");
          else if (pedido.status === "Finalizado") addBotMessage("assistant", `O pedido #${pedido.id} já está finalizado.`);
          else {
            const novoStatus = getNextStatus(pedido.status);
            alterarStatus(pedido.id);
            addBotMessage("assistant", `Status do pedido #${pedido.id} avançado para ${novoStatus}.`);
          }
        }
      }

      else if (action.type === "relatorio") {
        const pedido = state.pedidos.find(p => p.id === action.pedidoId);
        if (!pedido) addBotMessage("assistant", "Não encontrei esse pedido para abrir relatório.");
        else {
          selecionarPedidoRelatorio(pedido.id);
          addBotMessage("assistant", `Relatório do pedido #${pedido.id} aberto.`);
        }
      }

      state.botOpen = true;
      renderBot();
    }

    function renderBotActionButtons() {
      ensureBotState();
      const action = state.botPendingAction;
      if (!action) return "";
      const labels = {
        goTo: action.page ? `Ir para ${getPageLabel(action.page)}` : "Confirmar navegação",
        assumirPedido: "Confirmar assumir pedido",
        avancarStatus: "Confirmar avanço de status",
        relatorio: "Abrir relatório"
      };
      return `<div class="bot-actions"><button type="button" class="bot-action-confirm" onclick="confirmBotAction()">${escapeHTML(labels[action.type] || "Confirmar")}</button><button type="button" class="bot-action-cancel" onclick="cancelBotAction()">Cancelar</button></div>`;
    }

    function getPedidoBySmartReference(message) {
      const raw = String(message || "");
      const msg = normalizeBotText(raw);
      const pedidos = getPedidosVisiveis();
      const numberMatch = raw.match(/#?\b(\d{2,})\b/);
      if (numberMatch) {
        const id = Number(numberMatch[1]);
        const pedido = pedidos.find(p => Number(p.id) === id) || state.pedidos.find(p => Number(p.id) === id);
        return pedido ? { pedido } : { notFound: true };
      }

      const normalizedPedidos = pedidos.map(p => ({ pedido: p, cliente: normalizeBotText(p.cliente) }));
      const byClient = normalizedPedidos.filter(item => item.cliente.split(/\s+/).some(part => part.length > 2 && msg.includes(part)) || msg.includes(item.cliente));
      if (byClient.length === 1) return { pedido: byClient[0].pedido };
      if (byClient.length > 1) return { ambiguous: true, matches: byClient.map(x => x.pedido) };

      const asksAvailable = /(assumir|pegar|disponivel|sem responsavel|sem tecnico|proximo pedido|um pedido)/.test(msg);
      if (asksAvailable) {
        const disponiveis = pedidos.filter(p => !p.tecnico && p.status !== "Finalizado");
        if (disponiveis.length === 1) return { pedido: disponiveis[0] };
        if (disponiveis.length > 1) return { pedido: disponiveis[0], inferred: true };
      }

      return { notFound: true };
    }

    function detectBotIntent(message) {
      const msg = normalizeBotText(message);
      const pageMap = [
        ["engenharia", ["abrir engenharia", "ir para engenharia", "usar engenharia", "calcular cabo", "dimensionar disjuntor", "calcular circuito"]],
        ["financeiro", ["abrir financeiro", "ir para financeiro", "ver financeiro"]],
        ["pedidos", ["abrir pedidos", "ir para pedidos", "me leve para pedidos", "ver pedidos", "aba pedidos"]],
        ["materiais", ["abrir materiais", "ir para materiais", "ver materiais", "lista de material", "catalogo"]],
        ["relatorios", ["abrir relatorios", "ver relatorios", "abrir relatorio", "ver relatorio"]],
        ["orcamentos", ["abrir orcamento", "abrir orcamentos", "ver orcamentos", "proposta"]],
        ["gestao", ["abrir gestao", "ir para gestao", "ver gestao"]],
        ["abrirPedido", ["abrir novo pedido", "criar pedido", "novo pedido"]]
      ];
      for (const [page, patterns] of pageMap) {
        if (patterns.some(pattern => msg.includes(pattern))) return { intent: "ir_para_pagina", page, confidence: "high" };
      }

      if (/(assumir|pegar).*(pedido|servico)|(pedido|servico).*(assumir|pegar)|quero pegar|pedido disponivel/.test(msg)) {
        const ref = getPedidoBySmartReference(message);
        return { intent: "assumir_pedido", pedidoId: ref.pedido?.id, reference: ref, confidence: ref.pedido ? "high" : "medium" };
      }
      if (/(avancar|mudar|alterar|concluir|passar).*(status|etapa)|proxima etapa/.test(msg)) {
        const ref = getPedidoBySmartReference(message);
        return { intent: "avancar_status", pedidoId: ref.pedido?.id, reference: ref, confidence: ref.pedido ? "high" : "medium" };
      }
      if (/(relatorio).*(pedido|#|\d)|pedido.*relatorio/.test(msg)) {
        const ref = getPedidoBySmartReference(message);
        return { intent: "relatorio_pedido", pedidoId: ref.pedido?.id, reference: ref, confidence: ref.pedido ? "high" : "medium" };
      }
      if (/(prioridade|prioridades|pendente|parado|proximo passo|o que preciso fazer|o que fazer hoje|hoje)/.test(msg)) return { intent: "prioridades", confidence: "high" };
      if (/(sem tecnico|sem responsavel|servicos sem responsavel|quem esta sem tecnico)/.test(msg)) return { intent: "pedidos_sem_tecnico", confidence: "high" };
      if (/(financeiro|receita|lucro|saldo|previsto)/.test(msg)) return { intent: "resumo_financeiro", confidence: "high" };
      if (/(checklist|lista de visita|conferir em campo|vistoria)/.test(msg)) return { intent: "checklist", confidence: "high" };
      if (/(engenharia|calculo|calcular|cabo|disjuntor|circuito)/.test(msg)) return { intent: "engenharia", confidence: "high" };
      if (/(orcamento|orcamentos|aprovacao|proposta)/.test(msg)) return { intent: "orcamento", confidence: "high" };
      if (/(materiais|material|lista de material|catalogo)/.test(msg)) return { intent: "materiais", confidence: "high" };
      if (/(ajuda|o que voce faz|como voce pode me ajudar|capacidades)/.test(msg)) return { intent: "ajuda", confidence: "high" };
      if (/(status)/.test(msg)) return { intent: "status", confidence: "medium" };
      if (/(descrever|problema)/.test(msg)) return { intent: "descrever_problema", confidence: "medium" };
      return { intent: "desconhecida", confidence: "low" };
    }

    function explainBotCapabilities() {
      const perfil = getCurrentPerfil();
      if (perfil === "cliente") {
        return "Posso ajudar você a abrir pedido, acompanhar status, entender o próximo passo e descrever melhor o problema elétrico. Não posso assumir serviços, avançar status, abrir gestão ou alterar dados técnicos pelo perfil Cliente.";
      }
      if (perfil === "tecnico") {
        return "Posso consultar pedidos disponíveis, preparar ação para assumir serviço, avançar status com confirmação, abrir Engenharia, Materiais, Relatórios e resumir seu financeiro pessoal.";
      }
      return "Posso consultar prioridades gerais, pedidos sem técnico, orçamentos pendentes, financeiro, gestão e relatórios. Também preparo ações simples, como abrir áreas, assumir pedido e avançar status, sempre com confirmação.";
    }

    function toggleBot() {
      ensureBotState();
      if (!state.currentUser) return;
      state.botOpen = !state.botOpen;
      renderBot();
    }

    function renderBot() {
      const root = document.getElementById("botRoot");
      if (!root) return;
      if (!state.currentUser) { root.innerHTML = ""; return; }
      ensureBotState();
      const messages = state.botMessages.map(m => {
        const role = m.role === "user" ? "user" : "assistant";
        return `<div class="bot-message ${role}">${escapeHTML(m.text)}</div>`;
      }).join("");
      const suggestions = getBotSuggestions().map((q,i) => `<button type="button" class="bot-suggestion" onclick="askBotQuickByIndex(${i})">${escapeHTML(q)}</button>`).join("");
      root.innerHTML = `
        <section class="bot-panel ${state.botOpen ? "open" : ""}" aria-label="Assistente Electro">
          <div class="bot-header">
            <div><strong>Assistente Electro</strong><span class="bot-status">online • ${escapeHTML(state.currentUser.perfil)}</span></div>
            <button class="bot-close" type="button" onclick="toggleBot()" aria-label="Fechar assistente">×</button>
          </div>
          <div id="botMessages" class="bot-messages">${messages}</div>
          <div class="bot-suggestions">${suggestions}</div>
          ${renderBotActionButtons()}
          <form class="bot-input-area" onsubmit="sendBotMessage(event)">
            <input id="botInput" type="text" autocomplete="off" placeholder="Pergunte ou peça uma ação operacional..." />
            <button type="submit">Enviar</button>
          </form>
        </section>
        <button id="botFab" class="bot-fab" type="button" onclick="toggleBot()" aria-label="Abrir Assistente Electro">⚡</button>`;
      const box = document.getElementById("botMessages");
      if (box) box.scrollTop = box.scrollHeight;
    }

    function sendBotMessage(event) {
      event.preventDefault();
      const input = document.getElementById("botInput");
      const text = input?.value?.trim();
      if (!text) return;
      addBotMessage("user", text);
      addBotMessage("assistant", getBotResponse(text));
      if (input) input.value = "";
      renderBot();
    }

    function addBotMessage(role, text) {
      ensureBotState();
      state.botMessages.push({ role, text });
      if (state.botMessages.length > 30) state.botMessages = state.botMessages.slice(-30);
    }

    function askBotQuickByIndex(index) {
      const q = getBotSuggestions()[index];
      if (q) askBotQuick(q);
    }

    function askBotQuick(question) {
      if (!state.currentUser) return;
      state.botOpen = true;
      addBotMessage("user", question);
      addBotMessage("assistant", getBotResponse(question));
      renderBot();
    }

    function getBotSuggestions() {
      const perfil = state.currentUser?.perfil;
      if (perfil === "cliente") return ["Qual o status dos meus pedidos?", "Como abrir um pedido?", "Como descrever meu problema?", "Qual meu próximo passo?"];
      if (perfil === "tecnico") return ["Quais pedidos posso assumir?", "Assumir próximo pedido disponível", "Qual meu checklist de visita?", "Abrir Engenharia", "Meus serviços em andamento"];
      return ["Quais são as prioridades de hoje?", "Existem pedidos sem técnico?", "Abrir Gestão", "Abrir Financeiro", "Orçamentos aguardando retorno"];
    }

    function getBotContext() {
      if (!state.currentUser) return {pedidos:[],receita:0,semTecnico:[],orcamentosPendentes:[],emTriagem:[],emExecucao:[],finalizados:[],disponiveis:[],meusServicos:[],materiaisVinculados:[]};
      const pedidos = getPedidosVisiveis();
      const receita = pedidos.reduce((s,p)=>s+(p.valorFinal||p.valorEstimado||0),0);
      const semTecnico = pedidos.filter(p=>!p.tecnico && p.status !== "Finalizado");
      const orcamentosPendentes = pedidos.filter(p=>p.status === "Orçamento Enviado");
      const emTriagem = pedidos.filter(p=>p.status === "Novo Pedido" || p.status === "Em Triagem");
      const emExecucao = pedidos.filter(p=>p.status === "Em Execução");
      const finalizados = pedidos.filter(p=>p.status === "Finalizado");
      const disponiveis = getCurrentPerfil() === "tecnico" ? pedidos.filter(p=>!p.tecnico && p.status !== "Finalizado") : state.pedidos.filter(p=>!p.tecnico && p.status !== "Finalizado");
      const meusServicos = state.pedidos.filter(p=>p.tecnico === state.currentUser.email && p.status !== "Finalizado");
      const materiaisVinculados = pedidos.flatMap(p=>p.materiais || []);
      return {pedidos,receita,semTecnico,orcamentosPendentes,emTriagem,emExecucao,finalizados,disponiveis,meusServicos,materiaisVinculados};
    }

    function formatPedidoResumo(pedido) {
      if (!pedido) return "pedido não encontrado";
      return `#${pedido.id} de ${pedido.cliente} (${pedido.status})`;
    }

    function getBotResponse(message) {
      ensureBotState();
      const intent = detectBotIntent(message);
      const ctx = getBotContext();
      const perfil = getCurrentPerfil();
      const custos = ctx.pedidos.reduce((s,p)=>s+((p.materiais||[]).length*55),0);
      const lucro = ctx.receita - custos;
      const resumoStatus = ctx.pedidos.length ? [...new Set(ctx.pedidos.map(p=>p.status))].map(st=>`${st}: ${ctx.pedidos.filter(p=>p.status===st).length}`).join(" | ") : "nenhum pedido visível";

      if (intent.intent === "ir_para_pagina") {
        if (!canAccessPage(intent.page)) return `Não posso abrir ${getPageLabel(intent.page)} para este perfil. Essa área não está liberada para ${perfil}.`;
        createBotAction("goTo", { page: intent.page });
        return `Posso te levar para a aba ${getPageLabel(intent.page)}. Confirme para eu abrir essa área.`;
      }

      if (intent.intent === "assumir_pedido") {
        if (perfil === "cliente") return "Essa ação é restrita para técnico ou gerente.";
        const ref = intent.reference || getPedidoBySmartReference(message);
        if (ref.ambiguous) return "Encontrei mais de um pedido possível. Informe o número do pedido ou o nome completo do cliente.";
        const pedido = ref.pedido;
        if (!pedido) return "Não encontrei um pedido disponível com essa referência. Informe o número do pedido ou o nome do cliente.";
        if (pedido.status === "Finalizado") return `O pedido ${formatPedidoResumo(pedido)} já está finalizado.`;
        if (pedido.tecnico && pedido.tecnico !== state.currentUser.email && perfil !== "gerente") return `O pedido ${formatPedidoResumo(pedido)} já possui responsável.`;
        createBotAction("assumirPedido", { pedidoId: pedido.id });
        const origem = ref.inferred ? "Escolhi o primeiro pedido disponível: " : "Encontrei ";
        return `${origem}${formatPedidoResumo(pedido)}. Deseja assumir esse serviço?`;
      }

      if (intent.intent === "avancar_status") {
        if (perfil === "cliente") return "Essa ação é restrita para técnico ou gerente.";
        const ref = intent.reference || getPedidoBySmartReference(message);
        if (ref.ambiguous) return "Encontrei mais de um pedido possível. Informe o número do pedido ou o nome completo do cliente.";
        const pedido = ref.pedido;
        if (!pedido) return "Não encontrei o pedido para avançar status. Informe o número do pedido ou o nome do cliente.";
        if (pedido.status === "Finalizado") return `O pedido #${pedido.id} já está finalizado.`;
        const novoStatus = getNextStatus(pedido.status);
        createBotAction("avancarStatus", { pedidoId: pedido.id });
        return `O pedido #${pedido.id} está em ${pedido.status}. Deseja avançar para ${novoStatus}?`;
      }

      if (intent.intent === "relatorio_pedido") {
        const ref = intent.reference || getPedidoBySmartReference(message);
        if (ref.ambiguous) return "Encontrei mais de um pedido possível. Informe o número do pedido ou o nome do cliente.";
        const pedido = ref.pedido;
        if (!pedido) return "Não encontrei esse pedido para relatório. Informe o número do pedido.";
        if (!canAccessPage("relatorios")) return "Relatórios não estão liberados para este perfil.";
        createBotAction("relatorio", { pedidoId: pedido.id });
        return `Posso abrir o relatório do pedido #${pedido.id} de ${pedido.cliente}. Confirme para continuar.`;
      }

      if (intent.intent === "pedidos_sem_tecnico") {
        const lista = ctx.semTecnico.slice(0,3).map(p => `#${p.id} ${p.cliente} — ${p.status}`).join("\n");
        if (ctx.semTecnico.length && canAccessPage("pedidos")) createBotAction("goTo", { page: "pedidos" });
        return ctx.semTecnico.length ? `Existem ${ctx.semTecnico.length} pedido(s) sem técnico responsável. Recomendo resolver primeiro os que estão em triagem.\n${lista}\nPosso abrir a aba Pedidos para você revisar.` : "Não encontrei pedidos sem técnico entre os pedidos visíveis para seu perfil.";
      }

      if (intent.intent === "prioridades") {
        if (perfil === "cliente") return `Seu próximo passo é acompanhar seus ${ctx.pedidos.length} pedido(s). Resumo: ${resumoStatus}. Se ainda não abriu pedido, use Abrir Pedido e detalhe o problema.`;
        const partes = [`${ctx.emTriagem.length} em triagem`, `${ctx.semTecnico.length} sem técnico`, `${ctx.orcamentosPendentes.length} orçamento(s) aguardando retorno`];
        if ((ctx.semTecnico.length || ctx.emTriagem.length) && canAccessPage("pedidos")) createBotAction("goTo", { page: "pedidos" });
        return `Prioridades de hoje: ${partes.join(", ")}. A prioridade operacional é resolver pedidos sem técnico e triagens antes de avançar orçamento. Posso abrir a aba Pedidos para você revisar.`;
      }

      if (intent.intent === "resumo_financeiro") {
        if (perfil === "cliente") return `Os seus pedidos visíveis somam ${money(ctx.receita)} em valores estimados ou definidos.`;
        if (canAccessPage("financeiro")) createBotAction("goTo", { page: "financeiro" });
        return `Resumo financeiro:\nReceita prevista: ${money(ctx.receita)}\nCusto estimado de materiais: ${money(custos)}\nLucro operacional estimado: ${money(lucro)}. Posso abrir o Financeiro para conferir os detalhes.`;
      }

      if (intent.intent === "checklist") {
        return "Checklist técnico de visita: confirmar tensão 127V/220V, potência/carga, distância, estado do quadro, disjuntor, bitola do cabo, aquecimento, aterramento, passagem de eletroduto, materiais necessários, EPI, bloqueio/desenergização e evidências para relatório.";
      }

      if (intent.intent === "engenharia") {
        if (canAccessPage("engenharia")) createBotAction("goTo", { page: "engenharia" });
        const ult = state.engineeringResult ? `\nÚltimo cálculo: corrente ${state.engineeringResult.corrente} A, cabo ${state.engineeringResult.cabo}, disjuntor ${state.engineeringResult.disjuntor}, ${state.engineeringResult.metros} m.` : "";
        return `Na Engenharia você informa potência, tensão, pontos, distância e margem. O sistema calcula corrente, cabo, disjuntor e materiais estimados.${ult} Posso abrir essa aba para você.`;
      }

      if (intent.intent === "orcamento") {
        if (perfil === "cliente") return `Você tem ${ctx.orcamentosPendentes.length} orçamento(s) aguardando retorno. Quando aprovado, o serviço avança para agendamento e execução.`;
        if (canAccessPage("orcamentos")) createBotAction("goTo", { page: "orcamentos" });
        return `Há ${ctx.orcamentosPendentes.length} orçamento(s) enviados aguardando retorno. Priorize contato com o cliente, confirmação de materiais e aprovação. Posso abrir Orçamentos.`;
      }

      if (intent.intent === "materiais") {
        if (canAccessPage("materiais")) createBotAction("goTo", { page: "materiais" });
        return `Existem ${state.materiaisCatalogo.length} materiais no catálogo e ${ctx.materiaisVinculados.length} item(ns) vinculados aos pedidos visíveis. Posso abrir Materiais para você revisar catálogo e lista do pedido.`;
      }

      if (intent.intent === "status") {
        if (perfil === "cliente") return `Você tem ${ctx.pedidos.length} pedido(s). Resumo: ${resumoStatus}. Em Triagem significa análise inicial; Orçamento Enviado aguarda aprovação; Em Execução está com técnico em atendimento; Finalizado já foi concluído.`;
        return `Resumo por status dos pedidos visíveis: ${resumoStatus}.`;
      }

      if (intent.intent === "descrever_problema") {
        return "Para descrever bem o problema, informe: local exato, o que acontece, quando começou, se há cheiro de queimado ou aquecimento, tensão 127V/220V, fotos se possível e urgência.";
      }

      if (intent.intent === "ajuda") return explainBotCapabilities();

      return "Posso te ajudar com pedidos, status, materiais, engenharia, orçamento, financeiro, relatórios, checklist e prioridades. Também posso preparar ações simples, como abrir abas, assumir pedidos e avançar status, sempre com confirmação.";
    }


    function renderAlertas(pedidos) { const alerts = []; if (pedidos.some(p => !p.tecnico) && state.currentUser.perfil !== "cliente") alerts.push(`<div class="alert-box alert-warning">Existem pedidos sem técnico responsável.</div>`); if (pedidos.some(p => p.status === "Orçamento Enviado")) alerts.push(`<div class="alert-box alert-warning">Há orçamentos enviados aguardando retorno.</div>`); if (pedidos.some(p => p.status === "Finalizado")) alerts.push(`<div class="alert-box alert-success">Serviços finalizados prontos para relatório financeiro.</div>`); return alerts.join("") || `<div class="alert-box">Nenhum alerta crítico no momento.</div>`; }
    function empty(text) { return `<div class="empty-state">${text}</div>`; }
    function formatDate(date) { return date ? date.split("-").reverse().join("/") : "-"; }
