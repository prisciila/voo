// ==========================================
// 1. CLASSE MÃE (BASE)
// ==========================================
class Voo {
    constructor(codigo, origem, destino) {
        this.codigo = codigo;
        this.origem = origem;
        this.destino = destino;
        this.altitude = 0;
        this.progresso = 5; 
        this.status = "NO PÁTIO";
        
        // Elemento visual do avião
        this.aviaoEl = document.getElementById("aviao");
    }

    // Sincroniza os dados do objeto com a tela
    atualizarUI() {
        document.getElementById("info-codigo").innerText = this.codigo;
        document.getElementById("info-status").innerText = this.status;
        document.getElementById("info-altitude").innerText = this.altitude;
        
        // Movimento visual: left controla a distância, bottom a altitude
        this.aviaoEl.style.left = `${this.progresso}%`;
        this.aviaoEl.style.bottom = `${30 + (this.altitude / 120)}px`;
    }

    decolar() {
        if (this.altitude === 0) {
            this.status = "EM VOO";
            this.altitude = 10000;
            this.progresso = 50;
            this.aviaoEl.style.transform = "rotate(-15deg)";
            this.atualizarUI();
            this.log(`Torre: Voo ${this.codigo} autorizado. Subindo para 10.000 pés.`);
        }
    }

    pousar() {
        if (this.altitude > 0) {
            this.status = "POUSANDO";
            this.altitude = 0;
            this.progresso = 90;
            this.aviaoEl.style.transform = "rotate(10deg)";
            this.atualizarUI();
            setTimeout(() => {
                this.status = "CONCLUÍDO";
                this.aviaoEl.style.transform = "rotate(0deg)";
                this.atualizarUI();
                this.log(`Torre: ${this.codigo} pousou com segurança em ${this.destino}.`);
            }, 4000);
        }
    }

    log(msg) {
        document.getElementById("log-sistema").innerText = msg;
    }
}

// ==========================================
// 2. SUBCLASSE JATO EXECUTIVO (HERANÇA)
// ==========================================
class JatoExecutivo extends Voo {
    constructor(codigo, origem, destino) {
        super(codigo, origem, destino); // O super() inicializa a base 'Voo'
        this.modoSupersonico = false;
    }

    ativarSupersonico() {
        if (this.status === "EM VOO" || this.status === "SUPERSÔNICO") {
            this.modoSupersonico = true;
            this.altitude = 50000; // Altitude drástica
            this.status = "SUPERSÔNICO";
            this.log("⚠️ JATO: Motores em potência máxima! Barreira do som rompida.");
            this.atualizarUI();
        } else {
            this.log("ERRO: O Jato deve estar voando para ativar o modo Supersônico.");
        }
    }

    desativarSupersonico() {
        this.modoSupersonico = false;
        this.altitude = 10000;
        this.status = "EM VOO";
        this.log("JATO: Reduzindo para velocidade de cruzeiro.");
        this.atualizarUI();
    }

    // Sobrescrita (Polimorfismo): aproveita o do pai e adiciona o dele
    atualizarUI() {
        super.atualizarUI(); 
        const spec = document.getElementById("info-especifica");
        spec.innerHTML = `MODO: <span style="color: ${this.modoSupersonico ? '#ff4b2b' : '#38bdf8'}">
            ${this.modoSupersonico ? "SUPERSÔNICO" : "NORMAL"}</span>`;
    }
}

// ==========================================
// 3. SUBCLASSE VOO CARGA (HERANÇA ELABORADA)
// ==========================================
class VooCarga extends Voo {
    constructor(codigo, origem, destino, capacidade) {
        super(codigo, origem, destino);
        this.capacidadeMaxima = capacidade;
        this.cargaAtual = 0;
        this.manifesto = [];
    }

    embarcarCarga(nomeItem, peso) {
        if (this.altitude > 0) {
            this.log("ERRO: Impossível carregar. A aeronave não está no solo!");
            return;
        }

        if (this.cargaAtual + peso <= this.capacidadeMaxima) {
            this.cargaAtual += peso;
            this.manifesto.push({ nome: nomeItem, peso: peso });
            this.log(`CARGA: ${nomeItem} (${peso}kg) embarcado.`);
            this.atualizarUI();
        } else {
            this.log("ALERTA: Capacidade excedida! Alije carga antes.");
        }
    }

    atualizarUI() {
        super.atualizarUI();
        // Atualiza etiqueta
        document.getElementById("info-especifica").innerText = `CARGA: ${this.cargaAtual}/${this.capacidadeMaxima}kg`;
        
        // Atualiza barra de progresso visual
        const perc = (this.cargaAtual / this.capacidadeMaxima) * 100;
        document.getElementById("carga-fill").style.width = `${perc}%`;

        // Atualiza lista do manifesto
        const lista = document.getElementById("lista-itens");
        lista.innerHTML = this.manifesto.map(m => `<li>${m.nome} - ${m.peso}kg</li>`).join("");
    }
}

// ==========================================
// INTERAÇÃO COM A TELA
// ==========================================

// Vamos instanciar as duas para o sistema permitir o teste
const jato = new JatoExecutivo("SKY-BOLT", "BRASÍLIA", "PARIS");
const cargueiro = new VooCarga("CARGO-LIFT", "MANAUS", "MIAMI", 3000);

// Variável que guarda qual avião estamos controlando no momento
let meuVoo = jato; 

function trocarAeronave(tipo) {
    if (tipo === 'jato') {
        meuVoo = jato;
        document.getElementById("controles-jato").style.display = "flex";
        document.getElementById("controles-carga").style.display = "none";
        document.getElementById("area-manifesto").style.display = "none";
    } else {
        meuVoo = cargueiro;
        document.getElementById("controles-jato").style.display = "none";
        document.getElementById("controles-carga").style.display = "flex";
        document.getElementById("area-manifesto").style.display = "block";
    }
    meuVoo.atualizarUI();
    meuVoo.log(`Sistema alternado para: ${meuVoo.codigo}`);
}

function acaoEmbarcar() {
    const item = document.getElementById("input-item").value;
    const peso = Number(document.getElementById("input-peso").value);
    if(item && peso > 0) {
        meuVoo.embarcarCarga(item, peso);
    }
}

// Inicia a UI
trocarAeronave('jato');