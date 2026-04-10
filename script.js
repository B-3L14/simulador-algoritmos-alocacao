const estadoInicial = [
  { tipo: "ocupado", tamanho: 100 },
  { tipo: "livre", tamanho: 50 },
  { tipo: "ocupado", tamanho: 20 },
  { tipo: "livre", tamanho: 120 },
  { tipo: "ocupado", tamanho: 40 },
  { tipo: "livre", tamanho: 60 },
];

let memoria = JSON.parse(JSON.stringify(estadoInicial));
let lastAllocatedIndex = 0; // Ponteiro para o Next-Fit

const memoryTrack = document.getElementById("memoryTrack");
const statTotal = document.getElementById("statTotal");
const statLivre = document.getElementById("statLivre");
const statBlocos = document.getElementById("statBlocos");
const statusMsg = document.getElementById("statusMsg");
const sizeRange = document.getElementById("sizeRange");
const sizeInput = document.getElementById("sizeInput");
const algoSelect = document.getElementById("algoSelect");

sizeRange.addEventListener("input", (e) => (sizeInput.value = e.target.value));
sizeInput.addEventListener("input", (e) => (sizeRange.value = e.target.value));

function renderizarMemoria() {
  memoryTrack.innerHTML = "";
  let total = 0,
    livre = 0;

  memoria.forEach((bloco, index) => {
    total += bloco.tamanho;
    if (bloco.tipo === "livre") livre += bloco.tamanho;

    const div = document.createElement("div");
    // Adiciona classe especial se for o ponteiro do Next-Fit e o algoritmo for Next-Fit
    const isNextFitPointer =
      index === lastAllocatedIndex && algoSelect.value === "next";
    div.className = `block ${bloco.tipo} ${bloco.novo ? "novo" : ""} ${isNextFitPointer ? "last-allocated" : ""}`;

    div.style.width = `${(bloco.tamanho / 390) * 100}%`;

    if (bloco.tamanho >= 15) {
      div.innerHTML = `<span class="size">${bloco.tamanho}kb</span><span class="label">${bloco.tipo.toUpperCase()}</span>`;
    }

    memoryTrack.appendChild(div);
  });

  statTotal.innerText = `${total} kb`;
  statLivre.innerText = `${livre} kb`;
  statBlocos.innerText = memoria.length;
}

// Atualiza a visualização caso mude para Next-Fit para mostrar a setinha
algoSelect.addEventListener("change", renderizarMemoria);

function alocar() {
  const tamanhoReq = parseInt(sizeInput.value);
  const algo = algoSelect.value;
  let indexAlvo = -1;
  let notaExtra = "";

  memoria.forEach((b) => (b.novo = false));

  if (algo === "first") {
    indexAlvo = memoria.findIndex(
      (b) => b.tipo === "livre" && b.tamanho >= tamanhoReq,
    );
  } else if (algo === "next") {
    // Varre a lista a partir do último índice alocado
    for (let i = 0; i < memoria.length; i++) {
      let checkIndex = (lastAllocatedIndex + i) % memoria.length;
      if (
        memoria[checkIndex].tipo === "livre" &&
        memoria[checkIndex].tamanho >= tamanhoReq
      ) {
        indexAlvo = checkIndex;
        break;
      }
    }
  } else if (algo === "best") {
    let menorDiferenca = Infinity;
    memoria.forEach((b, i) => {
      if (
        b.tipo === "livre" &&
        b.tamanho >= tamanhoReq &&
        b.tamanho - tamanhoReq < menorDiferenca
      ) {
        menorDiferenca = b.tamanho - tamanhoReq;
        indexAlvo = i;
      }
    });
  } else if (algo === "worst") {
    let maiorTamanho = -1;
    memoria.forEach((b, i) => {
      if (
        b.tipo === "livre" &&
        b.tamanho >= tamanhoReq &&
        b.tamanho > maiorTamanho
      ) {
        maiorTamanho = b.tamanho;
        indexAlvo = i;
      }
    });
  } else if (algo === "quick") {
    // No Quick-Fit real, existem listas separadas. Aqui simulamos buscando PRIMEIRO por um encaixe EXATO.
    indexAlvo = memoria.findIndex(
      (b) => b.tipo === "livre" && b.tamanho === tamanhoReq,
    );
    if (indexAlvo !== -1) {
      notaExtra = " (Encaixe exato na lista rápida!)";
    } else {
      // Se não achar o tamanho exato, faz fallback (geralmente para First-Fit)
      indexAlvo = memoria.findIndex(
        (b) => b.tipo === "livre" && b.tamanho >= tamanhoReq,
      );
      if (indexAlvo !== -1) {
        notaExtra = " (Fallback para First-Fit)";
      }
    }
  }

  if (indexAlvo !== -1) {
    const blocoLivre = memoria[indexAlvo];
    const espacoRestante = blocoLivre.tamanho - tamanhoReq;

    // Substitui o bloco livre pelo ocupado
    memoria.splice(indexAlvo, 1, {
      tipo: "ocupado",
      tamanho: tamanhoReq,
      novo: true,
    });

    // Se sobrou espaço, insere um novo bloco livre
    if (espacoRestante > 0) {
      memoria.splice(indexAlvo + 1, 0, {
        tipo: "livre",
        tamanho: espacoRestante,
      });
    }

    // Atualiza o ponteiro do Next-Fit para o bloco que acabou de ser alocado
    lastAllocatedIndex = indexAlvo;

    const nomeAlgo = algoSelect.options[algoSelect.selectedIndex].text;
    statusMsg.innerHTML = `Alocado <strong style="color:white">${tamanhoReq}kb</strong> usando <strong>${nomeAlgo}</strong>${notaExtra}.`;
  } else {
    statusMsg.innerHTML = `<span style="color:#ff6b6b">Erro: Memória insuficiente ou fragmentada para ${tamanhoReq}kb.</span>`;
  }

  renderizarMemoria();
}

function resetar() {
  memoria = JSON.parse(JSON.stringify(estadoInicial));
  lastAllocatedIndex = 0;
  statusMsg.innerText = "Simulação resetada.";
  renderizarMemoria();
}

// Inicialização
renderizarMemoria();
