const areaDoJogo = document.getElementById('area-do-jogo');
let passaro = document.getElementById('passaro');
let fundo = document.getElementById('fundo-jogo');

const pontuacaoDisplay = document.getElementById('pontuacao');
const nivelDisplay = document.getElementById('nivel');
const botaoIniciar = document.getElementById('botao-iniciar');
const gameOverScreen = document.getElementById('game-over');
const pontuacaoFinal = document.getElementById('pontuacao-final');
const botaoReiniciar = document.getElementById('botao-reiniciar');

let posicaoPassaro = 250;
let velocidade = 0;
let gravidade = 0.5;
let forcaPulo = -10;
let canos = [];
let intervaloCanos;
let loopJogo;
let pontuacao = 0;
let nivel = 1;
let fimDeJogo = false;
let espaco = 400; // aumento do espaço inicial entre os canos
let record = 0;
let fundoAtual = 1;

// Sound
const sons = {
    pulo: new Audio('assets/sound/pulo.mp3'),
    ponto: new Audio('assets/sound/ponto.mp3'),
    batida: new Audio('assets/sound/batida.mp3'),
    vento: new Audio('assets/sound/vento.mp3')
};

// Fundo inicial
fundo.style.backgroundImage = `url('assets/img/fundo1.png')`;

// Controles
document.addEventListener('keydown', () => { if(!fimDeJogo) pular(); });
areaDoJogo.addEventListener('click', () => { if(!fimDeJogo) pular(); });

function pular() {
    velocidade = forcaPulo;
    sons.pulo.play();
    sons.vento.play();
}

// Canos
function criarCanos() {
    if(pontuacao % 5 === 0 && pontuacao !== 0 && espaco > 180) espaco -= 10;
    const alturaCano = Math.floor(Math.random() * 180) + 120;

    const canoTopo = document.createElement('div');
    canoTopo.classList.add('cano');
    canoTopo.style.height = alturaCano + 'px';
    canoTopo.style.bottom = (alturaCano + espaco) + 'px';
    canoTopo.style.left = areaDoJogo.clientWidth + 'px';
    areaDoJogo.appendChild(canoTopo);

    const canoBaixo = document.createElement('div');
    canoBaixo.classList.add('cano');
    canoBaixo.style.height = (areaDoJogo.clientHeight - alturaCano - espaco) + 'px';
    canoBaixo.style.bottom = '0px';
    canoBaixo.style.left = areaDoJogo.clientWidth + 'px';
    areaDoJogo.appendChild(canoBaixo);

    canos.push({topo: canoTopo, baixo: canoBaixo, passou: false});
}

// Atualizar fundo (parallax)
function atualizarFundo() {
    let deslocamento = -(pontuacao * 2) % areaDoJogo.clientWidth;
    fundo.style.left = deslocamento + 'px';
}

// Loop principal
function loopDoJogo() {
    velocidade += gravidade;
    posicaoPassaro += velocidade;
    passaro.style.top = posicaoPassaro + 'px';

    if(posicaoPassaro <=0 || posicaoPassaro + passaro.clientHeight >= areaDoJogo.clientHeight) {
        terminarJogo();
    }

    canos.forEach(c => {
        c.topo.style.left = (c.topo.offsetLeft - 2) + 'px';
        c.baixo.style.left = (c.baixo.offsetLeft - 2) + 'px';

        if(!c.passou && c.topo.offsetLeft + c.topo.clientWidth < passaro.offsetLeft) {
            pontuacao++;
            pontuacaoDisplay.textContent = pontuacao;
            c.passou = true;
            sons.ponto.play();
            atualizarNivel();
        }

        if(colidiu(passaro, c.topo) || colidiu(passaro, c.baixo)) {
            terminarJogo();
        }
    });

    canos = canos.filter(c => {
        if(c.topo.offsetLeft + c.topo.clientWidth < 0){
            c.topo.remove();
            c.baixo.remove();
            return false;
        }
        return true;
    });

    atualizarFundo();
}

// Colisão
function colidiu(b, c) {
    const bRect = {
        top: b.offsetTop,
        bottom: b.offsetTop + b.clientHeight,
        left: b.offsetLeft,
        right: b.offsetLeft + b.clientWidth
    };
    const cRect = {
        top: c.offsetTop,
        bottom: c.offsetTop + c.clientHeight,
        left: c.offsetLeft,
        right: c.offsetLeft + c.clientWidth
    };
    return !(bRect.top > cRect.bottom || bRect.bottom < cRect.top || bRect.right < cRect.left || bRect.left > cRect.right);
}

// Partículas
function criarParticulas(x, y, quantidade = 20) {
    for(let i=0; i<quantidade; i++) {
        const p = document.createElement('div');
        p.classList.add('particula');
        const angulo = Math.random() * 2 * Math.PI;
        const distancia = Math.random() * 50;
        const dx = Math.cos(angulo) * distancia;
        const dy = Math.sin(angulo) * distancia;
        p.style.setProperty('--x', dx + 'px');
        p.style.setProperty('--y', dy + 'px');
        p.style.left = x + 'px';
        p.style.top = y + 'px';
        areaDoJogo.appendChild(p);
        setTimeout(() => { p.remove(); }, 500);
    }
}

// Nível e fundo
function atualizarNivel() {
    if(pontuacao % 10 === 0 && pontuacao !== 0) {
        nivel++;
        nivelDisplay.textContent = nivel;
        fundoAtual = fundoAtual === 1 ? 2 : 1;
        fundo.style.backgroundImage = `url('assets/img/fundo${fundoAtual}.png')`;
    }
}

// Iniciar jogo
function iniciarJogo() {
    posicaoPassaro = 250;
    velocidade = 0;
    pontuacao = 0;
    nivel = 1;
    espaco = 400;
    fundoAtual = 1;
    fundo.style.backgroundImage = `url('assets/img/fundo1.png')`;
    fundo.style.left = '0px';
    pontuacaoDisplay.textContent = pontuacao;
    nivelDisplay.textContent = nivel;
    canos.forEach(c => {c.topo.remove(); c.baixo.remove();});
    canos = [];
    fimDeJogo = false;
    gameOverScreen.style.display = 'none';
    document.getElementById('medalha').style.display = 'none';
    loopJogo = setInterval(loopDoJogo, 20);
    intervaloCanos = setInterval(criarCanos, 2000);
}

// Terminar jogo
function terminarJogo() {
    fimDeJogo = true;
    clearInterval(loopJogo);
    clearInterval(intervaloCanos);
    sons.batida.play();

    const x = passaro.offsetLeft + passaro.clientWidth / 2;
    const y = posicaoPassaro + passaro.clientHeight / 2;
    criarParticulas(x, y);

    pontuacaoFinal.textContent = pontuacao;
    gameOverScreen.style.display = 'flex';

    if(pontuacao > record) {
        record = pontuacao;
        document.getElementById('medalha').style.display = 'flex';
    }
}

// Fechar medalha
function fecharMedalha() {
    document.getElementById('medalha').style.display = 'none';
}

// Eventos
botaoIniciar.addEventListener('click', iniciarJogo);
botaoReiniciar.addEventListener('click', iniciarJogo);
