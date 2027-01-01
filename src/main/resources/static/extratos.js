"use strict";

// Nomes dos campos do JSON. Confira com os seus DTOs e o ClienteModelo.
const CAMPOS = {
  clienteId: "id",                 // ClienteModelo
  clienteNome: "nome",             // ClienteModelo
  saldoCliente: "saldo",           // ClienteSaldoResponseDTO
  transacaoId: "id",               // TransacaoResponseDTO
  valor: "valor",                  // Request e Response
  descricao: "descricao",          // Request e Response
  transacaoClienteId: "idCliente", // TransacaoRequestDTO
};

function aplicarTema(tema) {
  document.documentElement.dataset.theme = tema;
  document.getElementById("theme").textContent = tema === "dark" ? "Modo claro" : "Modo escuro";
}

aplicarTema(localStorage.getItem("tema") ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
document.getElementById("theme").addEventListener("click", () => {
  const tema = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  localStorage.setItem("tema", tema);
  aplicarTema(tema);
});

function nomeDoDia(data) {
  if (!data) return "Sem data";
  return new Date(data).toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });
}

let filtro = { inicio: null, fim: null };

let clienteAtual = Number(localStorage.getItem("clienteAtual")) || null;

async function api(caminho, metodo = "GET", corpo) {
  const resposta = await fetch(`/v1${caminho}`, {
    method: metodo,
    headers: corpo ? { "Content-Type": "application/json" } : {},
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  if (!resposta.ok) throw new Error(`${metodo} /v1${caminho}: erro ${resposta.status}`);
  return resposta.status === 204 ? null : resposta.json();
}

const paraCentavos = (reaisDaApi) => Math.round(Number(reaisDaApi) * 100);

function paraRequest(dados) {
  return {
    [CAMPOS.valor]: dados.amountInCents / 100,
    [CAMPOS.descricao]: dados.description,
    [CAMPOS.transacaoClienteId]: clienteAtual,
  };
}

const fazerTransacao = (dados) => api("/transacoes", "POST", paraRequest(dados));
const atualizarTransacao = (id, dados) => api(`/transacoes/${id}`, "PUT", paraRequest(dados));
const excluirTransacao = (id) => api(`/transacoes/${id}`, "DELETE");

async function buscarClientes() {
  const clientes = await api("/cliente");
  return Promise.all(clientes.map(async (cliente) => {
    const id = cliente[CAMPOS.clienteId];
    const resumo = await api(`/cliente/${id}/saldo`);
    return { id, nome: cliente[CAMPOS.clienteNome], saldoInCents: paraCentavos(resumo[CAMPOS.saldoCliente]) };
  }));
}

async function buscarTransacoes(clienteId) {
  const { inicio, fim } = filtro;
  let caminho = `/transacoes/cliente/${clienteId}`;
  if (inicio) caminho += `/filtro?dataInicial=${inicio}${fim ? `&dataFinal=${fim}` : ""}`;
  const itens = await api(caminho);
  return itens.map((item) => ({
    id: item[CAMPOS.transacaoId],
    amountInCents: paraCentavos(item[CAMPOS.valor]),
    description: item[CAMPOS.descricao],
    date: item.dataCriacao,
  }));
}

function statusExtrato(operacao, sucesso) {
  const titulos = {
    create: ["Extrato não cadastrado", "Extrato cadastrado"],
    edit: ["Extrato não atualizado", "Extrato atualizado"],
    delete: ["Extrato não excluído", "Extrato excluído"],
  };
  return {
    titulo: titulos[operacao][sucesso ? 1 : 0],
    mensagem: sucesso ? "Dados salvos." : "Não foi possível concluir a operação. Tente novamente.",
  };
}

const moeda = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
function reais(centavos) {
  return `${centavos < 0 ? "−" : ""}R$ ${moeda.format(Math.abs(centavos) / 100)}`;
}
function lerCentavos(valor) {
  return Number(valor.replace(/\D/g, "").replace(/^0+/, "").slice(0, 9));
}

function arquivoZip(codigo) {
  const bytes = Uint8Array.from(atob(codigo), (caractere) => caractere.charCodeAt(0));
  if (bytes[0] !== 80 || bytes[1] !== 75 || bytes[2] !== 3 || bytes[3] !== 4) {
    throw new Error("Arquivo ZIP inválido.");
  }
  return new Blob([bytes], { type: "application/zip" });
}

function iniciarExtratos() {
  const el = (id) => document.getElementById(id);
  const editor = el("editor");
  const clientes = el("clients");
  const form = el("transaction-form");
  const valor = el("amount");
  const descricao = el("description");
  const mensagem = el("form-message");
  const titulo = el("editor-title");
  const sugestoes = [...el("suggestions").querySelectorAll("button")];
  let extratoEmEdicao = null;
  let dialogTrigger = null;
  let centavos = 0;
  let ocupado = false;
  let pacote = null;
  let zipUrl = null;

  const icones = {
    menu: ["8ac35cfdca3bf25c.svg", "☰"],
    edit: ["bbd7191e3ad5325c.svg", "✎"],
    add: ["0eb575ef1de35e84.svg", "+"],
    back: ["6c2365beebdb2967.svg", "←"],
    close: ["beb3d827abdae17b.svg", "×"],
  };

  function renderIcon(container) {
    const [arquivo, alternativa] = icones[container.dataset.icon];
    const img = document.createElement("img");
    img.alt = "";
    img.width = img.height = 20;
    img.addEventListener("error", () => {
      const fallback = document.createElement("span");
      fallback.setAttribute("aria-hidden", "true");
      fallback.textContent = alternativa;
      container.replaceChildren(fallback);
    }, { once: true });
    img.src = `./assets/${arquivo}`;
    container.replaceChildren(img);
  }

  function renderExtratos(itens) {
    const ordenados = [...itens].sort((a, b) => String(b.date ?? "").localeCompare(String(a.date ?? "")));
    let diaAnterior;
    const linhas = ordenados.flatMap((extrato) => {
      const linha = el("transaction-template").content.firstElementChild.cloneNode(true);
      linha.querySelector(".transaction-value").textContent = (extrato.amountInCents > 0 ? "+" : "") + reais(extrato.amountInCents);
      linha.querySelector(".transaction-value").classList.toggle("positive", extrato.amountInCents > 0);
      linha.querySelector(".transaction-description").textContent = extrato.description;
      const editar = linha.querySelector("button");
      renderIcon(editar);
      editar.setAttribute("aria-label", `Editar extrato: ${extrato.description}`);
      editar.addEventListener("click", () => abrirForm(extrato, editar));
      const dia = nomeDoDia(extrato.date);
      if (dia === diaAnterior) return [linha];
      diaAnterior = dia;
      const titulo = document.createElement("li");
      titulo.className = "day";
      titulo.textContent = dia;
      return [titulo, linha];
    });
    el("transactions").replaceChildren(...linhas);
    el("empty").hidden = itens.length > 0;
  }

  function renderClientes(lista) {
    const linhas = lista.map((cliente) => {
      const linha = document.createElement("li");
      const botao = document.createElement("button");
      const nome = document.createElement("span");
      const saldo = document.createElement("strong");
      botao.type = "button";
      botao.setAttribute("aria-pressed", String(cliente.id === clienteAtual));
      nome.textContent = cliente.nome;
      saldo.textContent = reais(cliente.saldoInCents);
      botao.append(nome, saldo);
      botao.addEventListener("click", () => {
        clienteAtual = cliente.id;
        localStorage.setItem("clienteAtual", cliente.id);
        clientes.close();
        void atualizarTela();
      });
      linha.append(botao);
      return linha;
    });
    el("client-list").replaceChildren(...linhas);
  }

  // Calendário do filtro
  const periodo = el("period");
  const doisDigitos = (n) => String(n).padStart(2, "0");
  const dataBr = (iso) => iso.split("-").reverse().join("/");
  const hoje = new Date();
  const hojeIso = `${hoje.getFullYear()}-${doisDigitos(hoje.getMonth() + 1)}-${doisDigitos(hoje.getDate())}`;
  let selecao = { ...filtro };

  for (let m = 0; m < 12; m++) {
    const nome = new Date(2000, m, 1).toLocaleDateString("pt-BR", { month: "long" });
    el("month").add(new Option(nome[0].toUpperCase() + nome.slice(1), m));
  }
  for (let ano = hoje.getFullYear(); ano >= hoje.getFullYear() - 5; ano--) el("year").add(new Option(ano, ano));

  function renderCalendario() {
    const ano = Number(el("year").value);
    const mes = Number(el("month").value);
    const { inicio, fim } = selecao;
    const vazios = Array.from({ length: new Date(ano, mes, 1).getDay() }, () => document.createElement("span"));
    const total = new Date(ano, mes + 1, 0).getDate();
    const dias = Array.from({ length: total }, (_, i) => {
      const iso = `${ano}-${doisDigitos(mes + 1)}-${doisDigitos(i + 1)}`;
      const botao = document.createElement("button");
      botao.type = "button";
      botao.textContent = i + 1;
      botao.dataset.date = iso;
      botao.disabled = iso > hojeIso;
      const ponta = iso === inicio || iso === fim;
      botao.classList.toggle("edge", ponta);
      botao.classList.toggle("start", iso === inicio && fim !== null);
      botao.classList.toggle("end", iso === fim);
      botao.classList.toggle("range", !ponta && fim !== null && iso > inicio && iso < fim);
      botao.setAttribute("aria-pressed", String(ponta));
      botao.addEventListener("click", () => escolherDia(iso));
      return botao;
    });
    el("days").replaceChildren(...vazios, ...dias);
    el("period-text").textContent = !inicio ? "Nenhum" : fim ? `${dataBr(inicio)} até ${dataBr(fim)}` : dataBr(inicio);
  }

  // 1º toque: um dia. 2º toque em outro dia: período. 3º toque: recomeça.
  function escolherDia(iso) {
    const { inicio, fim } = selecao;
    if (!inicio || fim) selecao = { inicio: iso, fim: null };
    else if (iso !== inicio) selecao = iso > inicio ? { inicio, fim: iso } : { inicio: iso, fim: inicio };
    renderCalendario();
    el("days").querySelector(`[data-date="${iso}"]`).focus();
  }

  function aplicarFiltro() {
    filtro = { ...selecao };
    el("open-filter").classList.toggle("active", filtro.inicio !== null);
    void atualizarTela();
  }

  el("open-filter").addEventListener("click", () => {
    selecao = { ...filtro };
    const base = filtro.inicio ?? hojeIso;
    el("year").value = Number(base.slice(0, 4));
    el("month").value = Number(base.slice(5, 7)) - 1;
    renderCalendario();
    abrirDialogo(periodo, el("open-filter"), el("period-title"));
  });
  el("month").addEventListener("change", renderCalendario);
  el("year").addEventListener("change", renderCalendario);
  el("period-close").addEventListener("click", () => periodo.close());
  periodo.addEventListener("click", (event) => { if (event.target === periodo) periodo.close(); });
  el("period-clear").addEventListener("click", () => {
    selecao = { inicio: null, fim: null };
    renderCalendario();
    aplicarFiltro();
  });
  el("period-apply").addEventListener("click", () => {
    aplicarFiltro();
    periodo.close();
  });

  async function atualizarTela() {
    try {
      const [lista, saldoConta] = await Promise.all([buscarClientes(), api("/transacoes/saldoconta")]);
      const cliente = lista.find((item) => item.id === clienteAtual) ?? lista[0];
      clienteAtual = cliente?.id ?? null;
      renderClientes(lista);
      renderExtratos(cliente ? await buscarTransacoes(cliente.id) : []);
      el("empty").textContent = filtro.inicio ? "Nenhum extrato nesse período." : "Nenhum extrato registrado.";
      el("history-title").textContent = cliente ? `Extratos de ${cliente.nome}` : "Extratos";
      el("balance").textContent = reais(cliente?.saldoInCents ?? 0);
      el("total").textContent = reais(paraCentavos(saldoConta));
      el("add").disabled = !cliente;
      el("load-error").hidden = true;
    } catch (erro) {
      console.error(erro);
      el("load-error").hidden = false;
    }
  }

  function abrirDialogo(dialog, trigger, heading) {
    dialogTrigger = trigger;
    dialog.showModal();
    heading.focus();
  }

  function mostrarMensagem(texto = "", campo) {
    mensagem.textContent = texto;
    mensagem.hidden = !texto;
    for (const input of [valor, descricao]) {
      if (input === campo) {
        input.setAttribute("aria-invalid", "true");
        input.setAttribute("aria-describedby", "form-message");
      } else {
        input.removeAttribute("aria-invalid");
        input.removeAttribute("aria-describedby");
      }
    }
  }

  function sincronizarSugestoes() {
    sugestoes.forEach((button) => button.setAttribute("aria-pressed", String(button.textContent === descricao.value)));
  }

  function mostrarConfirmacao(exibir) {
    el("confirm-delete").hidden = !exibir;
    el("delete").hidden = !extratoEmEdicao || exibir;
  }

  function abrirForm(extrato, trigger) {
    extratoEmEdicao = extrato;
    titulo.textContent = extrato ? "Editar extrato" : "Adicionar extrato";
    centavos = Math.abs(extrato?.amountInCents ?? 0);
    el(extrato?.amountInCents > 0 ? "type-in" : "type-out").checked = true;
    valor.value = reais(centavos);
    descricao.value = extrato?.description ?? "";
    el("result").hidden = true;
    form.hidden = false;
    mostrarMensagem();
    mostrarConfirmacao(false);
    sincronizarSugestoes();
    abrirDialogo(editor, trigger, titulo);
  }

  function atualizarValor(texto) {
    centavos = lerCentavos(texto);
    valor.value = reais(centavos);
    valor.setSelectionRange(valor.value.length, valor.value.length);
    mostrarMensagem();
  }

  function definirOcupado(estado) {
    ocupado = estado;
    form.setAttribute("aria-busy", String(estado));
    el("form-controls").disabled = estado;
    editor.querySelector("header [data-close]").disabled = estado;
    el("submit").textContent = estado ? "Aguarde…" : "Concluir";
  }

  async function executar(operacao, acao) {
    if (ocupado) return;
    const botaoAtivo = document.activeElement;
    definirOcupado(true);
    mostrarMensagem();
    try {
      await acao();
      await atualizarTela();
      const resultado = statusExtrato(operacao, true);
      titulo.textContent = resultado.titulo;
      el("result-message").textContent = resultado.mensagem;
      form.hidden = true;
      el("result").hidden = false;
      titulo.focus();
    } catch {
      const resultado = statusExtrato(operacao, false);
      mostrarMensagem(`${resultado.titulo}. ${resultado.mensagem}`);
      definirOcupado(false);
      botaoAtivo?.focus();
    } finally {
      definirOcupado(false);
    }
  }

  document.querySelectorAll("[data-icon]").forEach(renderIcon);
  for (const dialog of [editor, clientes]) {
    dialog.querySelectorAll("[data-close]").forEach((button) => {
      button.addEventListener("click", () => { if (!ocupado) dialog.close(); });
    });
    dialog.addEventListener("cancel", (event) => { if (ocupado) event.preventDefault(); });
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog && !ocupado) dialog.close();
    });
    dialog.addEventListener("close", () => {
      if (dialogTrigger?.isConnected) dialogTrigger.focus();
      else el("add").focus();
      dialogTrigger = null;
    });
  }

  el("open-clients").addEventListener("click", (event) => abrirDialogo(clientes, event.currentTarget, el("clients-title")));
  el("add").addEventListener("click", (event) => abrirForm(null, event.currentTarget));
  el("retry").addEventListener("click", atualizarTela);
  valor.addEventListener("focus", () => valor.setSelectionRange(valor.value.length, valor.value.length));
  valor.addEventListener("click", () => {
    if (valor.selectionStart === valor.selectionEnd) valor.setSelectionRange(valor.value.length, valor.value.length);
  });
  valor.addEventListener("input", () => atualizarValor(valor.value));
  valor.addEventListener("paste", (event) => {
    event.preventDefault();
    const texto = event.clipboardData.getData("text");
    if (/\d/.test(texto)) atualizarValor(texto);
  });
  descricao.addEventListener("input", () => { sincronizarSugestoes(); mostrarMensagem(); });
  sugestoes.forEach((button) => button.addEventListener("click", () => {
    descricao.value = button.textContent;
    sincronizarSugestoes();
    mostrarMensagem();
  }));

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (ocupado) return;
    if (!centavos) { mostrarMensagem("Informe um valor maior que zero.", valor); valor.focus(); return; }
    if (!descricao.value.trim()) { mostrarMensagem("Informe uma descrição.", descricao); descricao.focus(); return; }
    const sinal = el("type-out").checked ? -1 : 1;
    const dados = { amountInCents: sinal * centavos, description: descricao.value.trim() };
    if (extratoEmEdicao) void executar("edit", () => atualizarTransacao(extratoEmEdicao.id, dados));
    else void executar("create", () => fazerTransacao(dados));
  });

  el("delete").addEventListener("click", () => { mostrarConfirmacao(true); el("cancel-delete").focus(); });
  el("cancel-delete").addEventListener("click", () => { mostrarConfirmacao(false); el("delete").focus(); });
  el("accept-delete").addEventListener("click", () => {
    if (extratoEmEdicao) void executar("delete", () => excluirTransacao(extratoEmEdicao.id));
  });
  void atualizarTela();
}

iniciarExtratos();
