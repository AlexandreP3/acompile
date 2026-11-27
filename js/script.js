// TRADUÇÕES (PT / EN)
const traducoes = {
    pt: {
        nav_inicio: "Início",
        nav_sobre: "Sobre mim",
        nav_tech: "Tecnologias",
        nav_projetos: "Projetos",
        nav_contato: "Contato",
        hero_boas_vindas: "Olá, seja bem-vindo ao meu universo digital",
        hero_titulo: "Transformando ideias em <span>soluções digitais</span>",
        hero_desc: "Sou estudante de desenvolvimento de sistemas, apaixonado por tecnologia e desenvolvimento web. Estou construindo soluções que unem criatividade, lógica e inovação.",
        btn_projetos: "Conheça meus projetos",
        btn_sobre: "Saiba mais sobre mim",
        sobre_titulo: "Sobre mim",
        sobre_desc: "Minha trajetória une experiência profissional, tecnologia e criatividade. Atualmente estou estudando desenvolvimento de sistemas e aprimorando meus conhecimentos em HTML, CSS e JavaScript.",
        btn_compilar: "▶ Compilar",
        tech_titulo: "Tecnologias",
        tech_desc: "Ferramentas e linguagens que estou estudando",
        proj_titulo: "Meus projetos",
        proj_desc: "Aplicações e experiências desenvolvidas durante minha jornada de aprendizado.",
        helpdesk_desc: "Sistema de gerenciamento de chamados e atendimentos técnicos.",
        helpdesk_status: "Em desenvolvimento",
        github_carregando: "Carregando projetos do GitHub...",
        github_sem_desc: "Projeto desenvolvido no GitHub.",
        github_codigo: "Código",
        github_ver: "Ver no GitHub →",
        github_erro: 'Não foi possível carregar os repositórios agora. <a href="https://github.com/AlexandreP3" target="_blank" rel="noopener noreferrer">Ver no GitHub →</a>',
        btn_github: "💻 Meu GitHub",
        btn_email: "✉ Enviar E-mail",
        contato_titulo: "Vamos conversar?",
        contato_desc: "Estou aberto a oportunidades, conexões profissionais e novos desafios.",
        footer_texto: "© 2026 Acompile. Desenvolvido com dedicação."
    },
    en: {
        nav_inicio: "Home",
        nav_sobre: "About me",
        nav_tech: "Technologies",
        nav_projetos: "Projects",
        nav_contato: "Contact",
        hero_boas_vindas: "Hello, and welcome to my digital world",
        hero_titulo: "Turning ideas into <span>digital solutions</span>",
        hero_desc: "I am a systems development student, passionate about technology and web development. Building solutions that combine creativity, logic, and innovation.",
        btn_projetos: "View my projects",
        btn_sobre: "Learn more about me",
        sobre_titulo: "About me",
        sobre_desc: "My journey combines professional experience, technology, and creativity. I am currently studying systems development and improving my skills in HTML, CSS, and JavaScript.",
        btn_compilar: "▶ Run",
        tech_titulo: "Technologies",
        tech_desc: "Tools and languages I am currently studying",
        proj_titulo: "My projects",
        proj_desc: "Applications and experiences built during my learning journey.",
        helpdesk_desc: "Ticket management and technical support system.",
        helpdesk_status: "In development",
        github_carregando: "Loading GitHub projects...",
        github_sem_desc: "Project developed on GitHub.",
        github_codigo: "Code",
        github_ver: "View on GitHub →",
        github_erro: 'Could not load repositories right now. <a href="https://github.com/AlexandreP3" target="_blank" rel="noopener noreferrer">View on GitHub →</a>',
        btn_github: "💻 My GitHub",
        btn_email: "✉ Send Email",
        contato_titulo: "Let's talk?",
        contato_desc: "I am open to opportunities, professional connections, and new challenges.",
        footer_texto: "© 2026 Acompile. Built with dedication."
    }
};

let idiomaAtual = "pt";
let reposCache = null;
let githubErro = false;
let compilado = false;
let compileTimer = null;

function escapeHtml(texto) {
    return String(texto)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// MENU MOBILE
const menuToggle = document.querySelector("#menu-toggle");
const menuList = document.querySelector("#menu-list");

function fecharMenu() {
    menuList.classList.remove("active");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", idiomaAtual === "pt" ? "Abrir menu" : "Open menu");
}

menuToggle.addEventListener("click", function () {
    menuList.classList.toggle("active");
    const menuAberto = menuList.classList.contains("active");

    menuToggle.setAttribute("aria-expanded", String(menuAberto));
    menuToggle.setAttribute(
        "aria-label",
        menuAberto
            ? (idiomaAtual === "pt" ? "Fechar menu" : "Close menu")
            : (idiomaAtual === "pt" ? "Abrir menu" : "Open menu")
    );
});

menuList.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", fecharMenu);
});

document.addEventListener("keydown", function (evento) {
    if (evento.key === "Escape" && menuList.classList.contains("active")) {
        fecharMenu();
    }
});

// API GITHUB
function renderizarRepositorios() {
    const container = document.querySelector("#github-repos");
    const statusEl = document.querySelector("#github-status");
    const t = traducoes[idiomaAtual];

    container.querySelectorAll("article.repo-card").forEach(function (card) {
        card.remove();
    });

    if (githubErro) {
        if (statusEl) {
            statusEl.hidden = false;
            statusEl.innerHTML = t.github_erro;
        }
        return;
    }

    if (!Array.isArray(reposCache)) {
        return;
    }

    if (statusEl) {
        statusEl.hidden = true;
    }

    reposCache.forEach(function (repo) {
        const card = document.createElement("article");
        card.className = "repo-card";

        const nome = escapeHtml(repo.name);
        const descricao = escapeHtml(repo.description || t.github_sem_desc);
        const linguagem = escapeHtml(repo.language || t.github_codigo);
        const url = escapeHtml(repo.html_url);

        card.innerHTML = `
            <h3>${nome}</h3>
            <p>${descricao}</p>
            <div class="card-footer">
                <span>${linguagem}</span>
                <a href="${url}" target="_blank" rel="noopener noreferrer">${t.github_ver}</a>
            </div>
        `;
        container.appendChild(card);
    });
}

async function carregarRepositorios() {
    try {
        const resposta = await fetch("https://api.github.com/users/AlexandreP3/repos?sort=updated&per_page=12");
        if (!resposta.ok) {
            throw new Error(`HTTP ${resposta.status}`);
        }
        const repos = await resposta.json();
        if (!Array.isArray(repos)) {
            throw new Error("Resposta inesperada da API do GitHub");
        }

        reposCache = repos.filter(function (repo) {
            return !repo.fork;
        });
        githubErro = false;
        renderizarRepositorios();
    } catch (erro) {
        console.error("Erro ao buscar no GitHub", erro);
        githubErro = true;
        renderizarRepositorios();
    }
}

carregarRepositorios();

// BOTÃO COMPILAR PERFIL (SEÇÃO SOBRE)
const compileBtn = document.querySelector("#compile-btn");
const compileOutput = document.querySelector("#compile-output");

function renderizarCompileOutput() {
    if (!compilado) {
        return;
    }
    if (idiomaAtual === "pt") {
        compileOutput.innerHTML = `
            ✅ Build concluído com sucesso!<br>
            👨‍💻 <strong>Alexandre</strong> | Desenvolvedor Web<br>
            ⚡ Status: Pronto para novos desafios 🚀
        `;
    } else {
        compileOutput.innerHTML = `
            ✅ Build completed successfully!<br>
            👨‍💻 <strong>Alexandre</strong> | Web Developer<br>
            ⚡ Status: Ready for new challenges 🚀
        `;
    }
}

compileBtn.addEventListener("click", function () {
    if (compileTimer) {
        clearTimeout(compileTimer);
    }

    compilado = false;
    compileOutput.innerHTML = idiomaAtual === "pt"
        ? "⏳ Compilando alexandre.js..."
        : "⏳ Compiling alexandre.js...";

    compileTimer = setTimeout(function () {
        compilado = true;
        renderizarCompileOutput();
        compileTimer = null;
    }, 800);
});

// TROCA DE IDIOMA (PT / EN)
const langBtn = document.querySelector("#lang-btn");

langBtn.addEventListener("click", function () {
    idiomaAtual = idiomaAtual === "pt" ? "en" : "pt";
    document.documentElement.lang = idiomaAtual === "pt" ? "pt-BR" : "en";
    langBtn.textContent = idiomaAtual === "pt" ? "🇺🇸 EN" : "🇧🇷 PT";

    document.querySelectorAll("[data-i18n]").forEach(function (elemento) {
        const chave = elemento.getAttribute("data-i18n");
        if (traducoes[idiomaAtual][chave]) {
            elemento.innerHTML = traducoes[idiomaAtual][chave];
        }
    });

    renderizarRepositorios();
    renderizarCompileOutput();
});

// ANIMAÇÃO AO ROLAR A PÁGINA (SCROLL REVEAL)
const secoes = document.querySelectorAll("section");

const observador = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) {
            entrada.target.classList.add("visivel");
        }
    });
}, { threshold: 0.15 });

secoes.forEach(function (secao) {
    secao.classList.add("revelar");
    observador.observe(secao);
});
