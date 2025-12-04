document.addEventListener('DOMContentLoaded', function () {
    // --- CONEXÃO COM O SERVIDOR (SOCKET.IO) ---
    const socket = io(); 

    // 1. Elementos Globais
    const stepName = document.getElementById('step-name');
    const stepStart = document.getElementById('step-start');
    const questionContainer = document.getElementById('question-container');
    const quizCard = document.getElementById('quiz-card');
    
    // 2. Elementos de Entrada
    const playerNameInput = document.getElementById('playerName');
    const confirmNameBtn = document.getElementById('confirm-name-btn');
    const displayPlayerName = document.getElementById('display-player-name');
    const changeNameBtn = document.getElementById('change-name-btn');
    
    // 3. Elementos do Quiz
    const startBtn = document.getElementById('start-btn');
    const nextBtn = document.getElementById('next-btn');
    const questionText = document.getElementById('question-text');
    const optionsContainer = document.getElementById('options-container');
    const resultContainer = document.getElementById('result-container');
    const scoreText = document.getElementById('score-text');
    const prizeText = document.getElementById('prize-text');
    const postCredits = document.getElementById('post-credits');
    const rankingContainer = document.getElementById('ranking-container');
    const rankingList = document.getElementById('ranking-list');
    const restartBtn = document.getElementById('restart-btn');

    // Variáveis de Estado
    let score = 0;
    let currentPlayerName = "";
    let timerInterval; 
    
    const API_URL = 'https://jubilant-space-disco-5prgp4rvr9qcrxg-3000.app.github.dev/api';

    // Inicialização Visual
    if(postCredits) postCredits.style.display = 'none';
    if(rankingContainer) rankingContainer.classList.add('hide');
    
    // Esconde botões de controle (Admin controla)
    if(nextBtn) nextBtn.style.display = 'none';
    if(startBtn) startBtn.style.display = 'none';

    // --- LISTA DE PERGUNTAS ---
    const questions = [
        {
            question: "A taxa de desemprego em um país mede:",
            options: ["O número de trabalhadores informais.", "A quantidade de empresas fechadas.", "A proporção de pessoas que desejam trabalhar e não encontram emprego.", "O total de jovens empregados."],
            answer: 2, 
            funFact: "É um indicador crucial da saúde do mercado de trabalho e é medida pela PNAD Contínua no Brasil."
        },
        {
            question: "O PIB (Produto Interno Bruto) representa:",
            options: ["A soma das exportações de um país.", "A riqueza acumulada desde a fundação do país.", "A soma de todos os bens e serviços finais produzidos em determinado período.", "A quantidade de moeda em circulação."],
            answer: 2,
            funFact: "O PIB é o principal indicador para medir a atividade econômica de um país."
        },
        {
            question: "A inflação é caracterizada por:",
            options: ["Redução contínua do desemprego.", "Aumento generalizado e contínuo dos preços.", "Aumento do PIB real.", "Queda na taxa de juros."],
            answer: 1,
            funFact: "O IPCA é o indicador oficial da inflação no Brasil."
        },
        {
            question: "Uma política fiscal expansionista ocorre quando o governo:",
            options: ["Aumenta impostos e reduz gastos.", "Reduz impostos ou aumenta gastos públicos.", "Reduz exportações.", "Diminui a taxa de câmbio."],
            answer: 1,
            funFact: "O objetivo é estimular a demanda agregada e o crescimento econômico."
        },
        {
            question: "O que é taxa SELIC?",
            options: ["Taxa cobrada em empréstimos internacionais.", "Taxa de juros básica da economia brasileira.", "Taxa de desemprego dos estados.", "Índice de pobreza."],
            answer: 1,
            funFact: "A SELIC é o principal instrumento do Banco Central para controlar a inflação."
        },
        {
            question: "A balança comercial registra:",
            options: ["Apenas importações.", "Apenas exportações.", "Importações e exportações.", "Gastos públicos e privados."],
            answer: 2,
            funFact: "O resultado da balança comercial impacta as reservas internacionais."
        },
        {
            question: "Um aumento na taxa de juros geralmente provoca:",
            options: ["Maior consumo imediato.", "Menor incentivo à poupança.", "Redução do crédito e do consumo.", "Aumento da inflação."],
            answer: 2,
            funFact: "O aumento dos juros encarece o crédito e esfria a economia."
        },
        {
            question: "O Índice de Gini mede:",
            options: ["A produtividade das empresas.", "O crescimento econômico.", "A desigualdade de renda.", "O nível de investimento estrangeiro."],
            answer: 2,
            funFact: "O índice varia de 0 (igualdade) a 1 (desigualdade)."
        },
        {
            question: "O que contribui para a desvalorização de uma moeda?",
            options: ["Aumento das taxas de juros.", "Crescimento nas exportações.", "Forte entrada de capital externo.", "Inflação elevada e incerteza econômica."],
            answer: 3,
            funFact: "A desvalorização favorece exportações mas pressiona a inflação."
        },
        {
            question: "O que caracteriza o 'déficit público'?",
            options: ["Governo arrecada mais do que gasta.", "Governo investe em infraestrutura.", "Governo gasta mais do que arrecada.", "Dívida paga."],
            answer: 2,
            funFact: "Para cobrir o déficit, o governo emite dívida pública."
        },
        {
            question: "Custo de oportunidade é:",
            options: ["Benefícios garantidos.", "A melhor alternativa sacrificada ao fazer uma escolha.", "Custos fixos.", "Impostos."],
            answer: 1,
            funFact: "Toda escolha implica uma renúncia."
        },
        {
            question: "Desemprego estrutural é causado por:",
            options: ["Falta de vagas.", "Sazonalidade.", "Mudanças tecnológicas ou na estrutura produtiva.", "Impostos."],
            answer: 2,
            funFact: "Exige requalificação profissional."
        },
        {
            question: "Output gap positivo significa:",
            options: ["Economia abaixo do potencial.", "Inflação controlada.", "Economia produzindo acima da capacidade potencial.", "Desemprego zero."],
            answer: 2,
            funFact: "Sinal de superaquecimento e risco de inflação."
        },
        {
            question: "Curva de Phillips relaciona inversamente:",
            options: ["Juros e consumo.", "PIB e exportações.", "Inflação e desemprego.", "Dívida e crescimento."],
            answer: 2,
            funFact: "Sugere troca entre inflação e desemprego no curto prazo."
        },
        {
            question: "Estagflação é:",
            options: ["Crescimento com inflação.", "Queda da inflação.", "Estagnação econômica com inflação elevada.", "Exportações altas."],
            answer: 2,
            funFact: "Cenário difícil pois combater a inflação piora o desemprego."
        }
    ];

    // --- LÓGICA DO NOME ---
    function registerName() {
        const name = playerNameInput.value.trim();
        if (name.length > 0) {
            currentPlayerName = name;
            displayPlayerName.textContent = name;
            
            socket.emit('player_join', currentPlayerName);

            stepName.classList.add('hide');
            stepStart.classList.remove('hide');
            
            if(startBtn) startBtn.style.display = 'none';
            if(changeNameBtn) changeNameBtn.style.display = 'none';

            let waitMsg = document.getElementById('wait-msg');
            if(!waitMsg) {
                waitMsg = document.createElement('div');
                waitMsg.id = 'wait-msg';
                waitMsg.innerHTML = '<h3 style="color:#e67e22; animation: pulse 1.5s infinite; margin-top: 2rem;">⏳ Aguardando o organizador...</h3><p>Fique atento à tela!</p>';
                stepStart.appendChild(waitMsg);
            }
        } else {
            alert("Por favor, digite seu nome para continuar! 😊");
        }
    }

    confirmNameBtn.addEventListener('click', registerName);
    playerNameInput.addEventListener('keypress', function (e) {
        if (e.key === 'Enter') registerName();
    });

    // --- SOCKET LISTENERS ---
    
    socket.on('show_question', (index) => {
        stepStart.classList.add('hide');
        questionContainer.classList.remove('hide');
        if(quizCard) quizCard.style.paddingTop = "1rem"; 
        
        resultContainer.classList.add('hide');
        rankingContainer.classList.add('hide');
        if(postCredits) postCredits.style.display = 'none';

        showQuestion(index);
    });

    socket.on('show_result', () => {
        showResult();
    });

    // --- FUNÇÕES DO JOGO ---

    // Função que gerencia o tempo limite
    function startClientTimer(currentQuestionIndex) {
        if(timerInterval) clearInterval(timerInterval);
        
        let timeLeft = 30;
        const timerSpan = document.getElementById('client-timer');
        
        timerInterval = setInterval(() => {
            timeLeft--;
            if(timerSpan) timerSpan.textContent = `${timeLeft}s`;
            
            // SE O TEMPO ACABAR
            if(timeLeft <= 0) {
                clearInterval(timerInterval);
                if(timerSpan) timerSpan.textContent = "0s";
                
                // Chama função que bloqueia tudo e revela a resposta
                handleTimeUp(currentQuestionIndex);
            }
        }, 1000);
    }

    // Função que roda quando o tempo acaba (sem o usuário responder)
    function handleTimeUp(index) {
        const correctIndex = questions[index].answer;
        const optionBtns = optionsContainer.querySelectorAll('.option-btn');

        // 1. Bloqueia todos os botões
        optionBtns.forEach(btn => {
            btn.style.pointerEvents = 'none'; // Impede clique
        });

        // 2. Revela a resposta certa (para quem não respondeu ver)
        if(optionBtns[correctIndex]) {
            optionBtns[correctIndex].classList.add('correct');
        }

        // 3. Mostra mensagem de tempo esgotado
        const timeUpMsg = document.createElement('div');
        timeUpMsg.innerHTML = '<h4 style="color:#e74c3c; margin-top:10px;">⏰ Tempo Esgotado!</h4>';
        optionsContainer.appendChild(timeUpMsg);

        // 4. Mostra a curiosidade (Fun Fact) para o professor explicar
        const funFact = document.createElement('div');
        funFact.classList.add('fun-fact');
        funFact.textContent = `💡 Explicação: ${questions[index].funFact}`;
        optionsContainer.appendChild(funFact);
        
        // (Opcional) Poderia enviar um score update zerado só para garantir sincronia, mas não é obrigatório
    }

    function showQuestion(index) {
        if(!questions[index]) return;

        const question = questions[index];
        
        questionText.innerHTML = `
            <span class="question-mark">?</span> 
            ${question.question} 
            <span id="client-timer" class="timer-badge">30s</span>
        `;
        
        optionsContainer.innerHTML = '';
        const oldWait = document.getElementById('wait-next-msg');
        if(oldWait) oldWait.remove();

        question.options.forEach((option, i) => {
            const optionBtn = document.createElement('button');
            optionBtn.classList.add('option-btn', 'float');
            optionBtn.innerHTML = `<span class="option-number">${String.fromCharCode(65 + i)}</span> ${option}`;
            // Passamos o index da pergunta para validar
            optionBtn.addEventListener('click', () => checkAnswer(i, index));
            optionsContainer.appendChild(optionBtn);
            optionBtn.style.animationDelay = `${i * 0.1}s`;
        });

        // Inicia o timer passando o índice da pergunta (para saber qual bloquear depois)
        startClientTimer(index);
    }

    function checkAnswer(selectedIndex, currentQuestionIndex) {
        // Se o usuário respondeu, paramos o timer dele imediatamente
        if(timerInterval) clearInterval(timerInterval);

        const correctIndex = questions[currentQuestionIndex].answer;
        const optionBtns = optionsContainer.querySelectorAll('.option-btn');
        
        // Bloqueia cliques
        optionBtns.forEach(btn => {
            btn.style.pointerEvents = 'none';
        });
        
        if (selectedIndex === correctIndex) {
            optionBtns[selectedIndex].classList.add('correct');
            score++;
            const confetti = document.createElement('div');
            confetti.classList.add('confetti');
            confetti.innerHTML = '🎉';
            optionBtns[selectedIndex].appendChild(confetti);
        } else {
            optionBtns[selectedIndex].classList.add('wrong');
            // Mostra a correta para o aluno aprender
            optionBtns[correctIndex].classList.add('correct');
        }
        
        // Mostra curiosidade
        const funFact = document.createElement('div');
        funFact.classList.add('fun-fact');
        funFact.textContent = `💡 Explicação: ${questions[currentQuestionIndex].funFact}`;
        optionsContainer.appendChild(funFact);
        
        // Envia pontuação atualizada
        socket.emit('player_update_score', {
            score: score,
            total: currentQuestionIndex + 1 
        });

        const waitNext = document.createElement('div');
        waitNext.id = 'wait-next-msg';
        waitNext.style.textAlign = 'center';
        waitNext.style.marginTop = '20px';
        waitNext.innerHTML = '<h4 style="color:#0066cc;">Resposta enviada! Aguarde a explicação... 👨‍🏫</h4>';
        optionsContainer.appendChild(waitNext);
    }

    function showResult() {
        // Para o timer visual se ainda estiver rodando
        if(typeof timerInterval !== 'undefined') clearInterval(timerInterval);
        
        questionContainer.classList.add('hide');
        resultContainer.classList.remove('hide');
        if(postCredits) postCredits.style.display = 'block';
        
        const totalQuestions = questions.length;
        const percentage = Math.round((score / totalQuestions) * 100);
        
        // --- DESIGN NOVO: HTML DO PLACAR ---
        scoreText.innerHTML = `
            <div class="score-circle">
                <span class="score-number">${score}</span>
                <span class="score-total">de ${totalQuestions}</span>
            </div>
            <h3 style="color:var(--gerar-blue); margin-top:10px;">${currentPlayerName}</h3>
            <p>Você acertou <strong>${percentage}%</strong> do quiz!</p>
        `;

        let prizeMessage = "";
        if (percentage >= 80) prizeMessage = "🌟 <strong>Incrível!</strong> Você domina a economia!";
        else if (percentage >= 50) prizeMessage = "📚 <strong>Muito bom!</strong> Continue estudando para chegar no topo.";
        else prizeMessage = "💪 <strong>Bom esforço!</strong> A economia é complexa, continue praticando.";

        prizeText.innerHTML = prizeMessage;
        
        // Salva e carrega o ranking
        saveScore(currentPlayerName, score, totalQuestions);
        loadRanking();
    }

    async function loadRanking() {
        if(rankingList) rankingList.innerHTML = '<li style="text-align:center; padding:20px;">Carregando Ranking... 🔄</li>';
        if(rankingContainer) rankingContainer.classList.remove('hide');
        
        try {
            const response = await fetch(`${API_URL}/ranking`);
            if (!response.ok) throw new Error('Falha ao buscar ranking');
            
            const scores = await response.json();
            if(rankingList) rankingList.innerHTML = '';
            
            if(scores.length === 0) {
                rankingList.innerHTML = '<li style="text-align:center; padding:10px;">Seja o primeiro a pontuar!</li>';
                return;
            }

            scores.forEach((item, index) => {
                const li = document.createElement('li');
                
                // Define classes para os Top 3
                let rankClass = '';
                let rankIcon = `#${index + 1}`;
                
                if (index === 0) { 
                    rankClass = 'rank-1'; 
                    rankIcon = '🥇'; 
                } else if (index === 1) { 
                    rankClass = 'rank-2'; 
                    rankIcon = '🥈'; 
                } else if (index === 2) { 
                    rankClass = 'rank-3'; 
                    rankIcon = '🥉'; 
                }

                // Monta o HTML bonitão
                li.className = `ranking-item ${rankClass}`;
                li.style.animationDelay = `${index * 0.1}s`; // Efeito cascata
                li.innerHTML = `
                    <div class="rank-pos">${rankIcon}</div>
                    <div class="rank-name">${item.name}</div>
                    <div class="rank-score">${item.score}/${item.total}</div>
                `;
                
                if(rankingList) rankingList.appendChild(li);
            });
            
        } catch (error) {
            console.error('Erro ao carregar ranking:', error);
            if(rankingList) rankingList.innerHTML = '<li style="color:red; text-align:center;">Erro ao carregar ranking.</li>';
        }
    }

    async function saveScore(name, score, total) {
        try {
            await fetch(`${API_URL}/save-score`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, score, total })
            });
        } catch (error) {
            console.error('Erro ao salvar pontuação:', error);
        }
    }

    async function loadRanking() {
        if(rankingList) rankingList.innerHTML = '<li>Carregando Ranking Final...</li>';
        if(rankingContainer) rankingContainer.classList.remove('hide');
        
        try {
            const response = await fetch(`${API_URL}/ranking`);
            if (!response.ok) throw new Error('Falha ao buscar ranking');
            
            const scores = await response.json();
            if(rankingList) rankingList.innerHTML = '';
            
            scores.forEach((item, index) => {
                const li = document.createElement('li');
                li.innerHTML = `<strong>${index + 1}º</strong> ${item.name}: ${item.score}/${item.total}`;
                
                if (index < 3) {
                    li.style.color = (index === 0) ? '#FFD700' : (index === 1) ? '#C0C0C0' : '#CD7F32';
                    li.style.fontWeight = 'bold';
                }
                if(rankingList) rankingList.appendChild(li);
            });
            
        } catch (error) {
            console.error('Erro ao carregar ranking:', error);
            if(rankingList) rankingList.innerHTML = '<li>Erro ao carregar o ranking.</li>';
        }
    }

    if(restartBtn) {
        restartBtn.addEventListener('click', () => {
            window.location.reload();
        });
    }
    
    // Animação Scroll Reveal
    const elements = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    elements.forEach(el => observer.observe(el));
});