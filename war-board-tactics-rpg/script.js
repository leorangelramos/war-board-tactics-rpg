const MOLDES_UNIDADES = {
    heroi: { nome: 'Paladino', simbolo: '🗡️', vida: 160, ataque: 38, defesa: 22, movimento: 5, alcance: 1, magico: false, critico: 20, esquiva: 15 },
    cavaleiro: { nome: 'Cavalaria', simbolo: '🐎', vida: 130, ataque: 28, defesa: 18, movimento: 8, alcance: 1, magico: false, critico: 10, esquiva: 25 },
    arqueiro: { nome: 'Arqueiro', simbolo: '🏹', vida: 75, ataque: 22, defesa: 8, movimento: 4, alcance: 6, magico: false, critico: 25, esquiva: 10 },
    infantaria_pesada: { nome: 'Guarda Real', simbolo: '🛡️', vida: 110, ataque: 20, defesa: 25, movimento: 3, alcance: 1, magico: false, critico: 5, esquiva: 5 },
    infantaria_leve: { nome: 'Mercenário', simbolo: '🗡️', vida: 85, ataque: 18, defesa: 12, movimento: 6, alcance: 1, magico: false, critico: 15, esquiva: 20 },
    mago: { nome: 'Mago Arcano', simbolo: '🧙‍♂️', vida: 60, ataque: 45, defesa: 5, movimento: 3, alcance: 4, magico: true, critico: 30, esquiva: 5 }
};

const TIPOS_TERRENO = {
    grama: { nome: 'Planície', bonusDefesa: 0, custoMovimento: 1, classeCss: 'terreno-grama' },
    pedra: { nome: 'Pedregulho', bonusDefesa: 15, custoMovimento: Infinity, classeCss: 'terreno-pedra' }
};

const layoutDoMapa = [
    "GGGMGGGGGGGGMGG",
    "GGGGGGGMGGGGGGG",
    "GGMMMGMMGGGGMGG",
    "GGGGGGGGGGGGGGG",
    "GGGGGGMMMGGGGGG",
    "GGMGGGGGGGGGMGG",
    "GGGGGGGMGGGGGGG"
];

const LARGURA_GRID = 15;
const ALTURA_GRID = 7;

const UI = {
    campoDeBatalha: document.getElementById('campo-de-batalha'),
    infoTurno: document.getElementById('info-turno'),
    infoEstatisticas: document.getElementById('info-estatisticas'),
    btnFinalizar: document.getElementById('btn-finalizar-turno'),
    notificacoes: document.getElementById('area-notificacao'),

    renderizarTabuleiro(dadosMapa, unidades, selecao) {
        this.campoDeBatalha.innerHTML = '';
        const fragment = document.createDocumentFragment();
        
        for (let y = 0; y < ALTURA_GRID; y++) {
            for (let x = 0; x < LARGURA_GRID; x++) {
                const terreno = dadosMapa[y][x];
                const celula = document.createElement('div');
                celula.className = `quadrado ${terreno.classeCss}`;
                celula.dataset.x = x;
                celula.dataset.y = y;

                const und = unidades.find(u => u.posicao.x === x && u.posicao.y === y);
                if (und) {
                    celula.appendChild(this.construirUnidadeDOM(und));
                }
                
                if (selecao.movimentos.some(p => p.x === x && p.y === y)) celula.classList.add('movimento-possivel');
                if (und && selecao.ataques.includes(und.id)) celula.classList.add('ataque-possivel');

                fragment.appendChild(celula);
            }
        }
        this.campoDeBatalha.appendChild(fragment);
    },

    construirUnidadeDOM(unidade) {
        const dom = document.createElement('div');
        dom.className = `unidade ${unidade.dono}`;
        dom.id = unidade.id;
        dom.textContent = unidade.simbolo;

        if (unidade.jaMoveu && unidade.jaAtacou) dom.classList.add('esgotado');
        if (unidade.selecionada) dom.classList.add('selecionada');

        const calcVida = Math.max(0, (unidade.vidaAtual / unidade.vida) * 100);
        const colorVida = calcVida > 60 ? 'var(--accent-green)' : (calcVida > 25 ? '#f1c40f' : 'var(--accent-red)');

        const containerStatus = document.createElement('div');
        containerStatus.className = 'barra-status-container';
        containerStatus.innerHTML = `<div class="barra-vida" style="width: ${calcVida}%; background-color: ${colorVida};"></div>`;
        dom.appendChild(containerStatus);

        return dom;
    },

    atualizarPainelInfo(unidade) {
        if (!unidade) {
            this.infoEstatisticas.innerHTML = '<span class="placeholder-telemetria">Aguardando telemetria...</span>';
            return;
        }
        
        const xpPerc = Math.min(100, (unidade.xpAtual / unidade.xpParaProximo) * 100);

        this.infoEstatisticas.innerHTML = `
            <div class="painel-unidade">
                <div class="unidade-header">
                    <span class="unidade-nome">${unidade.simbolo} ${unidade.nome}</span>
                    <span class="unidade-nivel">Nv. ${unidade.nivel}</span>
                    <div class="xp-container" title="Experiência: ${unidade.xpAtual}/${unidade.xpParaProximo}">
                        <div class="xp-bar" style="width: ${xpPerc}%"></div>
                    </div>
                </div>
                <div class="stats-grid">
                    <div class="stat-badge" title="Integridade Estrutural (Vida)">
                        <span style="color:var(--accent-green)">❤</span> <span class="stat-value">${unidade.vidaAtual}/${unidade.vida}</span>
                    </div>
                    <div class="stat-badge" title="Poder de Ataque">
                        <span style="color:var(--accent-red)">⚔️</span> <span class="stat-value">${unidade.ataque}</span>
                    </div>
                    <div class="stat-badge" title="Defesa Base">
                        <span style="color:var(--text-main)">🛡️</span> <span class="stat-value">${unidade.defesa}</span>
                    </div>
                    <div class="stat-badge" title="Mobilidade (Casas)">
                        <span style="color:var(--accent-blue)">👣</span> <span class="stat-value">${unidade.movimento}</span>
                    </div>
                    <div class="stat-badge" title="Chance de Crítico">
                        <span style="color:var(--accent-yellow)">⚡</span> <span class="stat-value">${unidade.critico}%</span>
                    </div>
                    <div class="stat-badge" title="Chance de Esquiva">
                        <span style="color:#bdc3c7">💨</span> <span class="stat-value">${unidade.esquiva}%</span>
                    </div>
                </div>
            </div>
        `;
    },

    animarAtaque(atacante, alvo, dano, isCrit, isDodge, callback) {
        const domAtacante = document.getElementById(atacante.id);
        const domAlvo = document.getElementById(alvo.id);
        
        if(domAtacante) {
            if(atacante.magico) {
                domAtacante.style.filter = "drop-shadow(0 0 10px #9b59b6)";
                setTimeout(() => domAtacante.style.filter = "none", 400);
            } else {
                domAtacante.classList.add('anim-atacar');
                setTimeout(() => domAtacante.classList.remove('anim-atacar'), 300);
            }
        }

        setTimeout(() => {
            if(domAlvo) {
                const celulaAlvo = domAlvo.parentElement;

                if (!isDodge) {
                    if(atacante.magico) {
                        const magiaDOM = document.createElement('div');
                        magiaDOM.className = 'anim-magia';
                        celulaAlvo.appendChild(magiaDOM);
                        setTimeout(() => magiaDOM.remove(), 600);
                    } else {
                        domAlvo.classList.add('anim-dano');
                    }
                }
                
                const danoFloat = document.createElement('div');
                danoFloat.className = `dano-flutuante ${atacante.magico ? 'magico' : ''} ${isCrit ? 'critico' : ''}`;
                danoFloat.textContent = isDodge ? "ESQUIVA!" : (isCrit ? `CRÍTICO -${dano}` : `-${dano}`);
                if(isDodge) danoFloat.style.color = "#bdc3c7";
                
                celulaAlvo.appendChild(danoFloat);

                setTimeout(() => {
                    if(!atacante.magico && !isDodge) domAlvo.classList.remove('anim-dano');
                    danoFloat.remove();
                    if(callback) callback();
                }, 600); 
            } else {
                if(callback) callback();
            }
        }, atacante.magico ? 300 : 150);
    },

    emitirNotificacao(msg, colorHex = 'var(--accent-blue)') {
        const div = document.createElement('div');
        div.className = `notificacao`;
        div.style.borderBottomColor = colorHex;
        div.textContent = msg;
        this.notificacoes.appendChild(div);
        setTimeout(() => {
            div.style.opacity = '0';
            div.style.transform = 'translateY(-20px)';
            div.style.transition = 'all 0.3s ease';
            setTimeout(() => div.remove(), 300);
        }, 3000);
    },

    trocarTurnoUI(ehJogador) {
        this.infoTurno.textContent = ehJogador ? 'Turno Aliado' : 'Turno Inimigo';
        this.infoTurno.style.background = ehJogador ? 'rgba(0, 210, 255, 0.15)' : 'rgba(255, 75, 43, 0.15)';
        this.infoTurno.style.border = ehJogador ? '1px solid var(--accent-blue)' : '1px solid var(--accent-red)';
        this.infoTurno.style.color = ehJogador ? 'var(--accent-blue)' : 'var(--accent-red)';
        this.campoDeBatalha.style.pointerEvents = ehJogador ? 'auto' : 'none';
        this.btnFinalizar.disabled = !ehJogador;
        this.btnFinalizar.textContent = ehJogador ? 'Finalizar Turno' : 'Processando IA...';
    }
};

class GameEngine {
    constructor() {
        this.estado = { unidades: [], mapa: [], turno: 'jogador', ativo: false, selecao: { unidadeId: null, movimentos: [], ataques: [] } };
    }

    iniciar() {
        this.estado = { unidades: [], mapa: [], turno: 'jogador', ativo: true, selecao: { unidadeId: null, movimentos: [], ataques: [] } };
        this.construirMapa();
        this.gerarForcasMilitares();
        document.getElementById('tela-fim-de-jogo').style.display = 'none';
        this.render();
        UI.emitirNotificacao("Simulação Iniciada.", 'var(--accent-green)');
        UI.trocarTurnoUI(true);
    }

    construirMapa() {
        for (let y = 0; y < ALTURA_GRID; y++) {
            const linha = [];
            for (let x = 0; x < LARGURA_GRID; x++) {
                const char = layoutDoMapa[y][x];
                if (char === 'M') linha.push(TIPOS_TERRENO.pedra);
                else linha.push(TIPOS_TERRENO.grama);
            }
            this.estado.mapa.push(linha);
        }
    }

    gerarForcasMilitares() {
        const criar = (tipo, dono) => ({
            id: `${tipo}_${dono}_${Date.now()}_${Math.random()}`, dono, tipo, ...MOLDES_UNIDADES[tipo],
            vidaAtual: MOLDES_UNIDADES[tipo].vida, jaMoveu: false, jaAtacou: false,
            posicao: {x: 0, y: 0}, nivel: 1, xpAtual: 0, xpParaProximo: 100
        });

        const posicoes = [
            { tipo: 'mago', y: 1, xFront: 0 },
            { tipo: 'arqueiro', y: 2, xFront: 0 },
            { tipo: 'heroi', y: 3, xFront: 1 },
            { tipo: 'arqueiro', y: 5, xFront: 0 },
            { tipo: 'cavaleiro', y: 1, xFront: 1 },
            { tipo: 'infantaria_pesada', y: 2, xFront: 1 },
            { tipo: 'infantaria_pesada', y: 5, xFront: 1 },
            { tipo: 'cavaleiro', y: 6, xFront: 1 },
            { tipo: 'infantaria_leve', y: 3, xFront: 0 },
            { tipo: 'infantaria_leve', y: 4, xFront: 1 }
        ];

        posicoes.forEach(p => {
            const uj = criar(p.tipo, 'jogador');
            uj.posicao = { x: p.xFront, y: p.y };
            this.estado.unidades.push(uj);

            const ui = criar(p.tipo, 'inimigo');
            ui.posicao = { x: (LARGURA_GRID - 1) - p.xFront, y: p.y }; 
            this.estado.unidades.push(ui);
        });
    }

    render() {
        this.estado.unidades.forEach(u => u.selecionada = u.id === this.estado.selecao.unidadeId);
        UI.renderizarTabuleiro(this.estado.mapa, this.estado.unidades, this.estado.selecao);
    }

    calcularMovimentos(unidade) {
        if(unidade.jaMoveu) return [];
        const { x: startX, y: startY } = unidade.posicao;
        let aVisitar = [{ x: startX, y: startY, custo: 0 }];
        let visitados = new Map();
        visitados.set(`${startX},${startY}`, 0);
        let movs = [];

        while (aVisitar.length > 0) {
            aVisitar.sort((a,b) => a.custo - b.custo);
            const atual = aVisitar.shift();

            [{dx:0,dy:1},{dx:0,dy:-1},{dx:1,dy:0},{dx:-1,dy:0}].forEach(dir => {
                const nx = atual.x + dir.dx, ny = atual.y + dir.dy;
                const key = `${nx},${ny}`;

                if (nx >= 0 && nx < LARGURA_GRID && ny >= 0 && ny < ALTURA_GRID) {
                    const terreno = this.estado.mapa[ny][nx];
                    const nCusto = atual.custo + terreno.custoMovimento;
                    const ocupado = this.estado.unidades.find(u => u.posicao.x === nx && u.posicao.y === ny);

                    if (!ocupado && nCusto <= unidade.movimento) {
                        if (!visitados.has(key) || visitados.get(key) > nCusto) {
                            visitados.set(key, nCusto);
                            movs.push({ x: nx, y: ny });
                            aVisitar.push({ x: nx, y: ny, custo: nCusto });
                        }
                    }
                }
            });
        }
        return movs;
    }

    calcularAtaques(unidade) {
        if(unidade.jaAtacou) return [];
        return this.estado.unidades
            .filter(inimigo => inimigo.dono !== unidade.dono)
            .filter(inimigo => {
                const dist = Math.abs(inimigo.posicao.x - unidade.posicao.x) + Math.abs(inimigo.posicao.y - unidade.posicao.y);
                return dist <= unidade.alcance;
            }).map(u => u.id);
    }

    interagirGrid(x, y) {
        if (this.estado.turno !== 'jogador' || !this.estado.ativo) return;

        const undAlvo = this.estado.unidades.find(u => u.posicao.x === x && u.posicao.y === y);
        const selecionada = this.estado.unidades.find(u => u.id === this.estado.selecao.unidadeId);

        if (selecionada && undAlvo && undAlvo.dono === 'inimigo' && this.estado.selecao.ataques.includes(undAlvo.id)) {
            this.resolverCombate(selecionada, undAlvo);
            this.limparSelecao();
            return;
        }

        if (selecionada && !undAlvo && this.estado.selecao.movimentos.some(m => m.x === x && m.y === y)) {
            selecionada.posicao = { x, y };
            selecionada.jaMoveu = true;
            this.estado.selecao.movimentos = [];
            this.estado.selecao.ataques = this.calcularAtaques(selecionada);
            this.render();
            return;
        }

        if (undAlvo && undAlvo.dono === 'jogador' && (!undAlvo.jaMoveu || !undAlvo.jaAtacou)) {
            this.estado.selecao.unidadeId = undAlvo.id;
            this.estado.selecao.movimentos = this.calcularMovimentos(undAlvo);
            this.estado.selecao.ataques = this.calcularAtaques(undAlvo);
            UI.atualizarPainelInfo(undAlvo);
            this.render();
            return;
        }

        this.limparSelecao();
    }

    limparSelecao() {
        this.estado.selecao = { unidadeId: null, movimentos: [], ataques: [] };
        UI.atualizarPainelInfo(null);
        this.render();
    }

    calcularDanoComplexo(atacante, defensor) {
        const rolagemEsquiva = Math.random() * 100;
        if (rolagemEsquiva <= defensor.esquiva) {
            return { dano: 0, isCrit: false, isDodge: true };
        }

        let mutiplicadorCrit = 1;
        let isCrit = false;
        const rolagemCrit = Math.random() * 100;
        if (rolagemCrit <= atacante.critico) {
            mutiplicadorCrit = 1.8; 
            isCrit = true;
        }

        const terreno = this.estado.mapa[defensor.posicao.y][defensor.posicao.x];
        const mitigacao = atacante.magico ? defensor.defesa : (defensor.defesa + terreno.bonusDefesa);
        const rng = Math.floor(Math.random() * 8); 
        
        let danoFinal = Math.floor(((atacante.ataque + rng) * mutiplicadorCrit) - mitigacao);
        return { dano: Math.max(1, danoFinal), isCrit, isDodge: false }; 
    }

    resolverCombate(atacante, defensor) {
        const resultado = this.calcularDanoComplexo(atacante, defensor);
        
        if(atacante.magico) UI.emitirNotificacao(`${atacante.nome} lançou feitiço!`, 'var(--accent-purple)');
        if(resultado.isCrit) UI.emitirNotificacao(`Acerto Crítico de ${atacante.nome}!`, 'var(--accent-yellow)');

        UI.animarAtaque(atacante, defensor, resultado.dano, resultado.isCrit, resultado.isDodge, () => {
            defensor.vidaAtual -= resultado.dano;
            atacante.jaAtacou = true;
            atacante.jaMoveu = true; 

            if (defensor.vidaAtual <= 0) {
                this.lidarComMorte(defensor, atacante);
            } else {
                const dist = Math.abs(defensor.posicao.x - atacante.posicao.x) + Math.abs(defensor.posicao.y - atacante.posicao.y);
                if (dist <= defensor.alcance && !resultado.isDodge) {
                    setTimeout(() => {
                        const contraAtaque = this.calcularDanoComplexo(defensor, atacante);
                        UI.animarAtaque(defensor, atacante, contraAtaque.dano, contraAtaque.isCrit, contraAtaque.isDodge, () => {
                            atacante.vidaAtual -= contraAtaque.dano;
                            if(atacante.vidaAtual <= 0) this.lidarComMorte(atacante, defensor);
                            else this.render();
                        });
                    }, 400);
                    return; 
                }
            }
            this.render();
        });
    }

    lidarComMorte(morta, algoz) {
        UI.emitirNotificacao(`${morta.nome} foi abatido!`, 'var(--accent-red)');
        this.estado.unidades = this.estado.unidades.filter(u => u.id !== morta.id);
        
        algoz.xpAtual += 50 + (morta.nivel * 15);
        
        if (algoz.xpAtual >= algoz.xpParaProximo) {
            algoz.nivel++;
            algoz.xpAtual -= algoz.xpParaProximo;
            algoz.xpParaProximo = Math.floor(algoz.xpParaProximo * 1.5);
            
            algoz.vida += 15; 
            algoz.vidaAtual = algoz.vida;
            algoz.ataque += 3; 
            algoz.defesa += 2;
            algoz.critico += 2;
            
            UI.emitirNotificacao(`${algoz.nome} avançou para o Nível ${algoz.nivel}!`, 'var(--accent-green)');
        }
        
        this.verificarCondicaoVitoria();
        this.render();
    }

    verificarCondicaoVitoria() {
        const temJ = this.estado.unidades.some(u => u.dono === 'jogador');
        const temI = this.estado.unidades.some(u => u.dono === 'inimigo');

        if (!temJ || !temI) {
            this.estado.ativo = false;
            const tela = document.getElementById('tela-fim-de-jogo');
            const msg = document.getElementById('mensagem-fim-de-jogo');
            tela.style.display = 'flex';
            if (!temJ) {
                msg.textContent = 'FALHA CRÍTICA';
                msg.style.color = 'var(--accent-red)';
            } else {
                msg.textContent = 'VITÓRIA TÁTICA';
                msg.style.color = 'var(--accent-green)';
            }
        }
    }

    async processarIA() {
        const inimigos = this.estado.unidades.filter(u => u.dono === 'inimigo');
        
        for (let i = 0; i < inimigos.length; i++) {
            if (!this.estado.ativo) return;
            const bot = inimigos[i];
            if (bot.vidaAtual <= 0) continue;

            await new Promise(r => setTimeout(r, 600));

            const alvos = this.estado.unidades.filter(u => u.dono === 'jogador');
            if (alvos.length === 0) break;

            alvos.sort((a, b) => {
                const distA = Math.abs(bot.posicao.x - a.posicao.x) + Math.abs(bot.posicao.y - a.posicao.y);
                const distB = Math.abs(bot.posicao.x - b.posicao.x) + Math.abs(bot.posicao.y - b.posicao.y);
                if (distA !== distB) return distA - distB;
                return a.vidaAtual - b.vidaAtual;
            });

            const alvoPrimario = alvos[0];
            const distInicial = Math.abs(bot.posicao.x - alvoPrimario.posicao.x) + Math.abs(bot.posicao.y - alvoPrimario.posicao.y);

            if (distInicial <= bot.alcance) {
                this.resolverCombate(bot, alvoPrimario);
                await new Promise(r => setTimeout(r, 1200));
            } else {
                const movs = this.calcularMovimentos(bot);
                if(movs.length > 0) {
                    let melhorMov = movs.reduce((prev, curr) => {
                        const dp = Math.abs(prev.x - alvoPrimario.posicao.x) + Math.abs(prev.y - alvoPrimario.posicao.y);
                        const dc = Math.abs(curr.x - alvoPrimario.posicao.x) + Math.abs(curr.y - alvoPrimario.posicao.y);
                        return (dc < dp) ? curr : prev;
                    }, movs[0]);

                    bot.posicao = melhorMov;
                    bot.jaMoveu = true;
                    this.render();

                    await new Promise(r => setTimeout(r, 500));
                    
                    const nDist = Math.abs(bot.posicao.x - alvoPrimario.posicao.x) + Math.abs(bot.posicao.y - alvoPrimario.posicao.y);
                    if (nDist <= bot.alcance) {
                        this.resolverCombate(bot, alvoPrimario);
                        await new Promise(r => setTimeout(r, 1200));
                    }
                }
            }
            bot.jaMoveu = true;
            bot.jaAtacou = true;
        }

        if(this.estado.ativo) this.passarTurno();
    }

    passarTurno() {
        if (this.estado.turno === 'jogador') {
            this.estado.turno = 'inimigo';
            this.limparSelecao();
            UI.trocarTurnoUI(false);
            this.processarIA();
        } else {
            this.estado.turno = 'jogador';
            this.estado.unidades.forEach(u => { u.jaMoveu = false; u.jaAtacou = false; });
            UI.trocarTurnoUI(true);
            UI.emitirNotificacao("Seu Turno. Assuma o Comando.", 'var(--accent-blue)');
            this.render();
        }
    }
}

const game = new GameEngine();

let deferredPrompt = null;

window.addEventListener('beforeinstallprompt', (e) => {
    // Impede o Chrome de exibir a barra inferior nativa automaticamente
    e.preventDefault(); 
    // Guarda o evento para ser acionado pelo nosso botão personalizado
    deferredPrompt = e;
    console.log('[PWA] Navegador compatível. Prompt nativo retido na memória.');
});

document.addEventListener('DOMContentLoaded', () => {
    UI.campoDeBatalha.addEventListener('click', (e) => {
        const cell = e.target.closest('.quadrado');
        if (cell) game.interagirGrid(parseInt(cell.dataset.x), parseInt(cell.dataset.y));
    });

    UI.btnFinalizar.addEventListener('click', () => game.passarTurno());
    document.getElementById('btn-reiniciar').addEventListener('click', () => game.iniciar());

    game.iniciar();

    // Lógica do Botão Híbrido PWA
    const btnPWA = document.getElementById('btn-pwa-install');

    btnPWA.addEventListener('click', async () => {
        if (deferredPrompt) {
            // Cenário 1: Navegador Chromium autorizou a instalação
            deferredPrompt.prompt(); 
            const { outcome } = await deferredPrompt.userChoice;
            
            if (outcome === 'accepted') {
                console.log('[PWA] Usuário aceitou a instalação.');
                btnPWA.style.display = 'none'; // Some permanentemente após instalar
            }
            // Limpa o prompt pois ele só pode ser usado uma vez
            deferredPrompt = null; 
        } else {
            // Cenário 2: Fallback (Safari, Firefox, app já instalado ou erro de protocolo)
            // Informa ao usuário como prosseguir manualmente através de uma notificação na própria engine do jogo
            UI.emitirNotificacao(
                "Instalação nativa indisponível. Acesse o menu de opções do seu navegador e selecione 'Adicionar à Tela Inicial' ou 'Instalar Aplicativo'.", 
                "var(--accent-yellow)"
            );
        }
    });

    window.addEventListener('appinstalled', () => {
        // Evento disparado caso a instalação tenha sucesso (mesmo pelo método manual)
        if(btnPWA) btnPWA.style.display = 'none';
        UI.emitirNotificacao("Comunicação Estabelecida. PWA Instalado com Sucesso!", "var(--accent-green)");
    });

    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js')
            .then(reg => console.log('[SW] Service Worker operando no escopo:', reg.scope))
            .catch(err => console.error('[SW] Falha de registro:', err));
    }
});