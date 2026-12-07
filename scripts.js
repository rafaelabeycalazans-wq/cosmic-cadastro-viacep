
// Selecionando os elementos do HTML
const cep = document.getElementById("cep");
const rua = document.getElementById("rua");
const bairro = document.getElementById("bairro");
const cidade = document.getElementById("cidade");
const estado = document.getElementById("estado");
const mensagem = document.getElementById("mensagem");

// Limpar os campos de endereço
function limparEndereco() {
    rua.value = "";
    bairro.value = "";
    cidade.value = "";
    estado.value = "";
}

// Função para consultar a API ViaCEP
async function buscarCEP() {

    const cepDigitado = cep.value.replace(/\D/g, "");

    limparEndereco();

    // Verificar se o CEP possui 8 números
    if (cepDigitado.length !== 8) {
        mensagem.textContent = "Digite um CEP com 8 números.";
        mensagem.className = "erro";
        return;
    }

    mensagem.textContent = "Buscando endereço...";
    mensagem.className = "";

    try {

        // Consultar a API ViaCEP
        const resposta = await fetch(
            `https://viacep.com.br/ws/${cepDigitado}/json/`
        );

        if (!resposta.ok) {
            throw new Error("Falha na consulta");
        }

        const dados = await resposta.json();

        // Ignorar resposta se o CEP foi alterado
        if (cep.value.replace(/\D/g, "") !== cepDigitado) {
            return;
        }

        // Verificar se o CEP existe
        if (dados.erro) {
            mensagem.textContent = "CEP não encontrado.";
            mensagem.className = "erro";
            return;
        }

        // Preencher automaticamente o endereço
        rua.value = dados.logradouro || "";
        bairro.value = dados.bairro || "";
        cidade.value = dados.localidade || "";
        estado.value = dados.uf || "";

        mensagem.textContent = "Endereço encontrado com sucesso!";
        mensagem.className = "sucesso";

    } catch (erro) {

        if (cep.value.replace(/\D/g, "") !== cepDigitado) {
            return;
        }

        mensagem.textContent = "Erro ao consultar o CEP. Tente novamente.";
        mensagem.className = "erro";

        console.error(erro);
    }
}

// Detectar quando o usuário digita o CEP
cep.addEventListener("input", function () {

    let valor = cep.value.replace(/\D/g, "").slice(0, 8);

    // Formatar automaticamente o CEP
    if (valor.length > 5) {
        valor = valor.slice(0, 5) + "-" + valor.slice(5);
    }

    cep.value = valor;

    if (valor.length === 9) {
        buscarCEP();
    } else {
        limparEndereco();
        mensagem.textContent = "";
        mensagem.className = "";
    }
});


// =======================================
// ARMAZENAMENTO LOCAL - LOCALSTORAGE
// =======================================

const formulario = document.getElementById("formCadastro");
const botaoLimpar = document.getElementById("limpar");

// Campos que serão armazenados
const campos = [
    "nome",
    "email",
    "cep",
    "rua",
    "numero",
    "bairro",
    "cidade",
    "estado",
    "complemento"
];

// Função para salvar os dados
function salvarDados() {

    const cadastro = {};

    campos.forEach(function (campo) {
        cadastro[campo] = document.getElementById(campo).value;
    });

    localStorage.setItem(
        "cadastroUsuario",
        JSON.stringify(cadastro)
    );
}

// Função para restaurar os dados
function restaurarDados() {

    const dadosSalvos = localStorage.getItem("cadastroUsuario");

    if (dadosSalvos) {

        const cadastro = JSON.parse(dadosSalvos);

        campos.forEach(function (campo) {
            document.getElementById(campo).value =
                cadastro[campo] || "";
        });
    }
}

// Salvar automaticamente enquanto o usuário digita
formulario.addEventListener("input", salvarDados);

// Salvar após o preenchimento automático do endereço
const observador = new MutationObserver(salvarDados);

observador.observe(mensagem, {
    childList: true,
    characterData: true,
    subtree: true
});

// Botão salvar cadastro
formulario.addEventListener("submit", function (evento) {

    evento.preventDefault();

    salvarDados();

    mensagem.textContent = "Cadastro salvo com sucesso!";
    mensagem.className = "sucesso";

    alert("Cadastro salvo com sucesso!");
});

// Botão limpar formulário
botaoLimpar.addEventListener("click", function () {

    formulario.reset();

    mensagem.textContent = "";
    mensagem.className = "";

    observador.takeRecords();

    localStorage.removeItem("cadastroUsuario");

    alert("Formulário limpo com sucesso!");
});

// Restaurar os dados ao carregar a página
restaurarDados();
