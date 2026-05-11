document.addEventListener('DOMContentLoaded', () => {
    const avatarImg = document.getElementById('avatar-img');
    const profileName = document.getElementById('profile-name');
    const profileDesc = document.getElementById('profile-desc');
    const githubBtn = document.getElementById('github-btn');
    const githubList = document.getElementById('github-list');
    const webList = document.getElementById('web-list');
    const githubSection = document.getElementById('github-section');
    const webSection = document.getElementById('web-section');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const searchInput = document.getElementById('text-search');

    let allData = null;
    let currentCategory = 'all';
    let currentSearch = '';

    // Cargar datos desde data.json
    fetch('data.json')
        .then(response => {
            if (!response.ok) throw new Error('Network response was not ok');
            return response.json();
        })
        .then(data => {
            init(data);
        })
        .catch(error => {
            console.error('Error al cargar data.json, usando fallback local:', error);
            fetchFallbackData();
        });

    function init(data) {
        allData = data;
        renderProfile(data.profile);
        filterAndRender();
    }

    function filterAndRender() {
        if (!allData) return;

        const searchTerm = currentSearch.toLowerCase();

        // Filtrar GitHub Projects
        const filteredGithub = allData.github_projects.filter(p => 
            p.title.toLowerCase().includes(searchTerm) || 
            p.description.toLowerCase().includes(searchTerm)
        );

        // Filtrar Webs
        const filteredWebs = allData.webs.filter(w => 
            w.title.toLowerCase().includes(searchTerm) || 
            w.description.toLowerCase().includes(searchTerm)
        );

        // Renderizar listas
        renderGithubProjects(filteredGithub);
        renderWebs(filteredWebs);

        // Controlar visibilidad de secciones por categoría
        if (currentCategory === 'all') {
            githubSection.classList.remove('hidden');
            webSection.classList.remove('hidden');
        } else if (currentCategory === 'github') {
            githubSection.classList.remove('hidden');
            webSection.classList.add('hidden');
        } else if (currentCategory === 'webs') {
            githubSection.classList.add('hidden');
            webSection.classList.remove('hidden');
        }

        // Si no hay resultados en una sección visible, podrías mostrar un mensaje, 
        // pero por ahora simplemente se verá vacía.

        applyAnimations();
    }

    function applyAnimations() {
        const visibleSections = document.querySelectorAll('section:not(.hidden)');
        visibleSections.forEach(sec => {
            sec.style.animation = 'none';
            sec.offsetHeight; // trigger reflow
            sec.style.animation = 'slideUp 0.8s cubic-bezier(0.22, 1, 0.36, 1) forwards';
        });
    }

    function fetchFallbackData() {
        const fallbackData = {
            "profile": {
                "name": "Alumno C",
                "description": "Especialista en marketing de contenidos interesado en la IA para automatizar tareas y mejorar resultados.",
                "avatar": "avatar.png",
                "github_url": "https://github.com/pruebasdeapps"
            },
            "github_projects": [
                { "title": "Escandallo KB", "description": "Herramienta profesional para la gestión de escandallos.", "url": "https://github.com/pruebasdeapps/escandallo-kb" },
                { "title": "Optimizador", "description": "Herramienta de IA para SEO y calidad de contenido.", "url": "https://github.com/pruebasdeapps/optimizador" }
            ],
            "webs": [
                { "title": "Estamos trabajando en esta web", "description": "Módulo de despliegue en curso. Próximamente disponible.", "url": "#" },
                { "title": "Estamos trabajando en esta web", "description": "Sincronizando assets. Próximamente disponible.", "url": "#" }
            ]
        };
        init(fallbackData);
    }

    function renderProfile(profile) {
        avatarImg.src = `${profile.avatar}?t=${new Date().getTime()}`;
        profileName.textContent = profile.name;
        profileDesc.textContent = profile.description;
        githubBtn.href = profile.github_url;
        
        avatarImg.onerror = () => {
            avatarImg.src = 'https://ui-avatars.com/api/?name=Sebastian+Canal&background=c2410c&color=fff';
        };
    }

    function renderGithubProjects(projects) {
        githubList.innerHTML = projects.map((project, index) => createListItem(project, `GH-${index + 1}`)).join('');
    }

    function renderWebs(webs) {
        webList.innerHTML = webs.map((web, index) => createListItem(web, `WEB-${index + 1}`)).join('');
    }

    function createListItem(item, id) {
        const isWorking = item.url === '#';
        const actionText = isWorking ? 'PENDING' : 'EXECUTE ->';
        
        return `
            <a href="${item.url}" class="list-item ${isWorking ? 'disabled' : ''}" target="${isWorking ? '' : '_blank'}">
                <div class="item-id">${id}</div>
                <div class="item-content">
                    <h3>${item.title}</h3>
                    <p>${item.description}</p>
                </div>
                <div class="item-action">
                    ${actionText}
                </div>
            </a>
        `;
    }

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentCategory = btn.getAttribute('data-filter');
            filterAndRender();
        });
    });

    searchInput.addEventListener('input', (e) => {
        currentSearch = e.target.value;
        filterAndRender();
    });
});
