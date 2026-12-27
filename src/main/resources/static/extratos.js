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
  const itens = await api(`/transacoes/cliente/${clienteId}`);
  return itens.map((item) => ({
    id: item[CAMPOS.transacaoId],
    amountInCents: paraCentavos(item[CAMPOS.valor]),
    description: item[CAMPOS.descricao],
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
  const exportDialog = el("export-dialog");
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
    const linhas = itens.map((extrato) => {
      const linha = el("transaction-template").content.firstElementChild.cloneNode(true);
      linha.querySelector(".transaction-value").textContent = (extrato.amountInCents > 0 ? "+" : "") + reais(extrato.amountInCents);
      linha.querySelector(".transaction-value").classList.toggle("positive", extrato.amountInCents > 0);
      linha.querySelector(".transaction-description").textContent = extrato.description;
      const editar = linha.querySelector("button");
      renderIcon(editar);
      editar.setAttribute("aria-label", `Editar extrato: ${extrato.description}`);
      editar.addEventListener("click", () => abrirForm(extrato, editar));
      return linha;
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

  async function atualizarTela() {
    try {
      const [lista, saldoConta] = await Promise.all([buscarClientes(), api("/transacoes/saldoconta")]);
      const cliente = lista.find((item) => item.id === clienteAtual) ?? lista[0];
      clienteAtual = cliente?.id ?? null;
      renderClientes(lista);
      renderExtratos(cliente ? await buscarTransacoes(cliente.id) : []);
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
  for (const dialog of [editor, clientes, exportDialog]) {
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

  async function prepararExportacao() {
    const status = el("export-status");
    const salvar = el("save-zip");
    const copiar = el("copy-html");
    const tentar = el("retry-export");
    tentar.hidden = true;
    try {
      if (!pacote) {
        status.textContent = "Preparando os arquivos…";
        const resposta = await fetch("./extratos-arquivos.txt");
        if (!resposta.ok) throw new Error("Exportação indisponível.");
        const dados = await resposta.json();
        if (typeof dados.html !== "string") throw new Error("Exportação inválida.");
        zipUrl = URL.createObjectURL(arquivoZip(dados.zip));
        pacote = dados;
      }
      salvar.href = zipUrl;
      salvar.hidden = false;
      copiar.hidden = false;
      status.textContent = "Salve o ZIP. Se a prévia bloquear o download, copie a versão em HTML.";
    } catch {
      status.textContent = "Não foi possível carregar os arquivos. Atualize a prévia ou tente novamente.";
      tentar.hidden = false;
    }
  }

  el("download").hidden = window.location.protocol === "file:" || document.documentElement.hasAttribute("data-offline");
  el("download").addEventListener("click", (event) => {
    el("copy-fallback").hidden = true;
    abrirDialogo(exportDialog, event.currentTarget, el("export-title"));
    void prepararExportacao();
  });
  el("retry-export").addEventListener("click", prepararExportacao);
  el("copy-html").addEventListener("click", async () => {
    if (!pacote) return;
    try {
      await navigator.clipboard.writeText(pacote.html);
      el("export-status").textContent = "Código copiado. Cole em um editor de texto e salve como extratos.html.";
    } catch {
      el("copy-fallback").hidden = false;
      const codigo = el("export-source");
      codigo.value = pacote.html;
      codigo.focus();
      codigo.select();
    }
  });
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
