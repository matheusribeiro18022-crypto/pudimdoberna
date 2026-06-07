// Aguarda o HTML carregar
document.addEventListener('DOMContentLoaded', function () {

    // ========== MENU MOBILE ==========
    const mobileMenu = document.querySelector('.mobile-menu');
    const navMenu = document.querySelector('.nav-menu');

    if (mobileMenu) {
        mobileMenu.addEventListener('click', function () {
            navMenu.classList.toggle('active');
        });
    }

    // Fecha o menu ao clicar em um link
    document.querySelectorAll('.nav-menu a').forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
        });
    });

    // ========== SCROLL SUAVE ==========
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // ========== QUANTIDADE NOS CARDS ========== 
    const botoesQtd = document.querySelectorAll('.btn-qtd');
    const inputsQtd = document.querySelectorAll('.input-qtd');

    botoesQtd.forEach(btn => {
        btn.addEventListener('click', function () {
            const input = this.parentElement.querySelector('.input-qtd');
            let valor = parseInt(input.value);

            if (this.classList.contains('btn-menos')) {
                if (valor > 0) valor--;
            } else if (this.classList.contains('btn-mais')) {
                if (valor < 1000000) valor++;
            }

            input.value = valor;
        });
    });

    inputsQtd.forEach(input => {
        input.addEventListener('change', function () {
            if (this.value < 0) this.value = 0;
            if (this.value > 1000000) this.value = 1000000;
        });
    });

    // ========== FORMULÁRIO DE CONTATO / PEDIDO ==========
    const formContato = document.getElementById('formContato');

    if (formContato) {
        const saborSelect = document.getElementById('saborSelect');
        const saborOutro = document.getElementById('saborOutro');
        const localizacaoSelect = document.getElementById('localizacao');
        const cardsPage = document.querySelectorAll('.card-pagamento');

        function atualizarFrete() {
            if (!localizacaoSelect) return;
            const frete = parseFloat(localizacaoSelect.selectedOptions[0]?.dataset.frete || 0);
            document.getElementById('freteValor').textContent = `R$ ${frete.toFixed(2)}`;
        }

        if (localizacaoSelect) {
            localizacaoSelect.addEventListener('change', atualizarFrete);
            atualizarFrete();
        }

        // Mostrar/ocultar campo 'Outro sabor'
        if (saborSelect && saborOutro) {
            saborSelect.addEventListener('change', function () {
                if (this.value === 'Outro') {
                    saborOutro.style.display = 'block';
                    saborOutro.required = true;
                } else {
                    saborOutro.style.display = 'none';
                    saborOutro.required = false;
                }
            });
        }

        // Interatividade dos cartões de pagamento
        cardsPage.forEach(card => {
            card.addEventListener('click', function () {
                // Remove classe ativa de todos os cartões
                cardsPage.forEach(c => c.classList.remove('card-ativo'));
                // Adiciona classe ativa ao cartão clicado
                this.classList.add('card-ativo');
                // Marca o radio como selecionado
                const radio = this.querySelector('input[type="radio"]');
                radio.checked = true;
            });
        });

        formContato.addEventListener('submit', function (e) {
            e.preventDefault();

            const nome = document.getElementById('nome').value;
            const email = document.getElementById('email').value;
            const mensagem = document.getElementById('mensagem').value;

            if (!nome || !email) {
                alert('❌ Por favor, preencha seu nome e e-mail.');
                return;
            }

            // Calcular total
            let totalPedido = 0;
            const inputsQtd = document.querySelectorAll('.input-qtd');
            inputsQtd.forEach(input => {
                const preco = parseFloat(input.getAttribute('data-preco'));
                const quantidade = parseInt(input.value);
                totalPedido += preco * quantidade;
            });

            if (!localizacaoSelect || !localizacaoSelect.value) {
                alert('❌ Selecione sua localização para calcular o frete.');
                return;
            }

            const frete = parseFloat(localizacaoSelect.selectedOptions[0].dataset.frete || 0);
            totalPedido += frete;

            if (totalPedido === frete) {
                alert('❌ Selecione pelo menos 1 item para continuar.');
                return;
            }

            // Armazenar dados do pedido globalmente
            window.pedidoAtual = {
                nome: nome,
                email: email,
                mensagem: mensagem,
                localizacao: localizacaoSelect ? localizacaoSelect.value : 'Não informado',
                frete: frete.toFixed(2),
                sabor: saborSelect ? saborSelect.value : 'Tradicional',
                total: totalPedido.toFixed(2),
                itens: []
            };

            inputsQtd.forEach(input => {
                const sabor = input.getAttribute('data-sabor');
                const preco = input.getAttribute('data-preco');
                const quantidade = parseInt(input.value);
                if (quantidade > 0) {
                    const totalItem = (quantidade * parseFloat(preco)).toFixed(2);
                    window.pedidoAtual.itens.push(`${quantidade}x ${sabor} (R$ ${preco},00 = R$ ${totalItem})`);
                }
            });

            // Obter forma de pagamento selecionada
            const pagamentoEl = document.querySelector('input[name="pagamento"]:checked');
            const pagamento = pagamentoEl ? pagamentoEl.value : 'Dinheiro';

            // Guardar dados e abrir modal apropriado
            window.pedidoAtual.pagamento = pagamento;
            window.emailConfirmacao = email;

            if (pagamento === 'PIX') {
                abrirModalPix(totalPedido.toFixed(2));
            } else {
                abrirModalDinheiro(totalPedido.toFixed(2));
            }
        });
    }

    // ========== FUNÇÕES DE PAGAMENTO ==========
    window.abrirModalPix = function (total) {
        const chavePix = '5519997757285'; // Chave PIX em formato internacional para QR code
        const chaveExibicao = '+55 19 99775-7285';
        const valorFormatado = parseFloat(total).toFixed(2).replace('.', ',');
        const pixPayload = `pix:${chavePix}?amount=${total}`;

        document.getElementById('qrCodePix').innerHTML = '';
        if (window.QRCode) {
            new QRCode(document.getElementById('qrCodePix'), {
                text: pixPayload,
                width: 220,
                height: 220
            });
        } else {
            document.getElementById('qrCodePix').textContent = 'QR Code indisponível';
        }

        document.getElementById('chavePix').value = chaveExibicao;
        document.getElementById('totalPixE').textContent = `R$ ${valorFormatado}`;
        document.getElementById('modalPix').style.display = 'block';
    };

    window.abrirModalCartao = function (total) {
        document.getElementById('formCartao').reset();
        document.getElementById('totalCartaoE').textContent = `R$ ${total}`;
        document.getElementById('modalCartao').style.display = 'block';
    };

    window.abrirModalDinheiro = function (total) {
        document.getElementById('totalDinheiroE').textContent = `R$ ${total}`;
        document.getElementById('emailConfirmacao').textContent = window.emailConfirmacao || 'seu email';
        document.getElementById('modalDinheiro').style.display = 'block';
    };

    // iFood removed — delivery via iFood no longer supported

    // Fechar modais
    document.querySelectorAll('.close').forEach(btn => {
        btn.addEventListener('click', function () {
            this.closest('.modal').style.display = 'none';
        });
    });

    window.addEventListener('click', function (event) {
        if (event.target.classList.contains('modal')) {
            event.target.style.display = 'none';
        }
    });

    // Copiar Chave PIX
    window.copiarChavePix = function () {
        const chave = document.getElementById('chavePix');
        chave.select();
        document.execCommand('copy');
        alert('✅ Chave PIX copiada!');
    };

    // Confirmar Pagamento PIX
    window.confirmarPagamentoPix = function () {
        if (window.pedidoAtual) {
            alert('✅ Pagamento PIX confirmado! Abrindo WhatsApp com seu pedido...');
            enviarPedidoWhatsApp('PIX');
            document.getElementById('modalPix').style.display = 'none';
        }
    };

    // Validar Cartão
    document.getElementById('numeroCartao')?.addEventListener('input', function (e) {
        let valor = e.target.value.replace(/\s/g, '');
        valor = valor.replace(/(\d{4})(?=\d)/g, '$1 ');
        e.target.value = valor;
    });

    document.getElementById('validadeCartao')?.addEventListener('input', function (e) {
        let valor = e.target.value.replace(/\D/g, '');
        if (valor.length >= 2) {
            valor = valor.substring(0, 2) + '/' + valor.substring(2, 4);
        }
        e.target.value = valor;
    });

    document.getElementById('cvvCartao')?.addEventListener('input', function (e) {
        e.target.value = e.target.value.replace(/\D/g, '').substring(0, 4);
    });

    // Processar Pagamento com Cartão
    document.getElementById('formCartao')?.addEventListener('submit', function (e) {
        e.preventDefault();

        const numeroCartao = document.getElementById('numeroCartao').value.replace(/\s/g, '');
        const validadeCartao = document.getElementById('validadeCartao').value;
        const cvvCartao = document.getElementById('cvvCartao').value;

        // Validação básica
        if (numeroCartao.length !== 16 || validadeCartao.length !== 5 || cvvCartao.length < 3) {
            alert('❌ Dados do cartão inválidos!');
            return;
        }

        alert('✅ Pagamento processado com sucesso!\n\nNota: Este é um simulador. Em produção, integre com Stripe ou MercadoPago.');
        enviarPedidoWhatsApp('Cartão');
        document.getElementById('modalCartao').style.display = 'none';
    });

    // Confirmar Dinheiro
    window.confirmarPagamentoDinheiro = function () {
        if (window.pedidoAtual) {
            alert('✅ Pedido confirmado!\nO pagamento será realizado na entrega.');
            enviarPedidoWhatsApp('Dinheiro');
            document.getElementById('modalDinheiro').style.display = 'none';
        }
    };

    // Enviar Pedido via WhatsApp
    function enviarPedidoWhatsApp(metodoPagamento) {
        if (!window.pedidoAtual) return;

        const p = window.pedidoAtual;
        const whatsappNumber = '5519997757285';
        const itensTxt = p.itens.join('\n');

        const textoPedido = `*✅ PEDIDO CONFIRMADO - Pudim do Berna*\n\n` +
            `👤 *Cliente:* ${p.nome}\n` +
            `📧 *E-mail:* ${p.email}\n` +
            `� *Localização:* ${p.localizacao}\n` +
            `🚚 *Frete:* R$ ${p.frete}\n` +
            `�🍮 *Sabor:* ${p.sabor}\n\n` +
            `🛒 *Itens:*\n${itensTxt}\n\n` +
            `💰 *Total:* R$ ${p.total}\n` +
            `💳 *Pagamento:* ${metodoPagamento}\n` +
            `${p.mensagem ? `\n💬 *Mensagem:* ${p.mensagem}` : ''}`;

        const whatsappURL = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(textoPedido)}`;

        // Enviar confirmação por WhatsApp e limpar formulário
        window.open(whatsappURL, '_blank');
        document.getElementById('formContato').reset();

        // Restaurar estado inicial
        if (saborOutro) saborOutro.style.display = 'none';
        cardsPage.forEach(c => c.classList.remove('card-ativo'));
        if (cardsPage[0]) cardsPage[0].classList.add('card-ativo');

        // Reseta quantidades
        document.querySelectorAll('.input-qtd').forEach(input => input.value = 1);
    }

    // Lógica do modal de adicionar depoimento
    const btnAdicionarDepoimento = document.getElementById('btnAdicionarDepoimento');
    const modalDepoimento = document.getElementById('modalDepoimento');
    const formDepoimento = document.getElementById('formDepoimento');

    if (btnAdicionarDepoimento && modalDepoimento && formDepoimento) {
        btnAdicionarDepoimento.addEventListener('click', function () {
            modalDepoimento.style.display = 'block';
        });

        formDepoimento.addEventListener('submit', function (e) {
            e.preventDefault();
            const nome = document.getElementById('nomeDepoimento').value.trim();
            const texto = document.getElementById('textoDepoimento').value.trim();
            const estrelas = document.getElementById('estrelasDepoimento').value;

            if (!nome || !texto) {
                alert('Por favor, preencha seu nome e comentário.');
                return;
            }

            const card = document.createElement('div');
            card.className = 'card-depoimento';
            card.innerHTML = `
                <i class="fas fa-quote-left"></i>
                <p>"${texto}"</p>
                <div class="cliente">
                    <strong>${nome}</strong>
                    <div class="estrelas">${'⭐'.repeat(estrelas)}</div>
                </div>
            `;

            const depoimentosContainer = document.querySelector('.cards-depoimentos');
            depoimentosContainer.appendChild(card);
            formDepoimento.reset();
            modalDepoimento.style.display = 'none';
        });
    }

    // ========== ANIMAÇÃO AO SCROLL ==========
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function (entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Aplica animação nas seções
    document.querySelectorAll('.card-sabor, .diferencial, .card-depoimento').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'all 0.6s ease';
        observer.observe(el);
    });

    // ========== NAVBAR FIXA COM SCROLL ==========
    window.addEventListener('scroll', function () {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 100) {
            navbar.style.padding = '10px 0';
            navbar.style.backgroundColor = 'var(--cor-caramelo-escuro)';
        } else {
            navbar.style.padding = '15px 0';
            navbar.style.backgroundColor = 'var(--cor-caramelo)';
        }
    });

    console.log('✅ Landing page do Pudim Delícia carregada com sucesso!');
    console.log('🎉 Site 100% responsivo e profissional');
});