/**
 * Main Application Logic
 * Handles Dashboard initialization, sidebar navigation, and shared helpers.
 */

const App = {
    user: null,

    init: () => {
        if (!window.location.pathname.includes('dashboard.html')) return;
        App.user = Auth.requireAuth();
        if (!App.user) return;

        App.setupUI();
        App.renderSidebar();

        if (App.user.role === 'admin') Admin.renderDashboard();
        else if (App.user.role === 'instructor') Instructor.renderDashboard();
        else Student.renderDashboard();
    },

    setupUI: () => {
        document.getElementById('userNameDisplay').textContent = App.user.name;
        document.getElementById('userRoleDisplay').textContent = App.user.role;

        const avatarContainer = document.getElementById('userAvatarContainer');
        if (App.user.avatar) {
            avatarContainer.innerHTML = `<img src="${App.user.avatar}" alt="Avatar">`;
        } else {
            document.getElementById('userInitial').textContent = App.user.name.charAt(0).toUpperCase();
        }

        // Greeting
        const hour = new Date().getHours();
        let greeting = 'Good morning';
        if (hour >= 12 && hour < 18) greeting = 'Good afternoon';
        else if (hour >= 18) greeting = 'Good evening';
        document.getElementById('greetingText').textContent = `${greeting}, let's learn something new today! 👋`;
    },

    renderSidebar: () => {
        const nav = document.getElementById('sidebarNav');
        let links = [];

        if (App.user.role === 'admin') {
            links = [
                { id: 'nav-dashboard', icon: 'grid-outline', text: 'Overview', action: () => Admin.renderDashboard() },
                { id: 'nav-certs', icon: 'ribbon-outline', text: 'Certifications', action: () => Admin.renderCertifications() },
                { id: 'nav-users', icon: 'people-outline', text: 'Users', action: () => Admin.renderUsers() }
            ];
        } else if (App.user.role === 'instructor') {
            links = [
                { id: 'nav-dashboard', icon: 'grid-outline', text: 'Overview', action: () => Instructor.renderDashboard() },
                { id: 'nav-courses', icon: 'book-outline', text: 'My Courses', action: () => Instructor.renderCourses() }
            ];
        } else {
            links = [
                { id: 'nav-dashboard', icon: 'grid-outline', text: 'Overview', action: () => Student.renderDashboard() },
                { id: 'nav-catalog', icon: 'library-outline', text: 'Catalog', action: () => Student.renderCatalog() },
                { id: 'nav-mycerts', icon: 'ribbon-outline', text: 'Certificates', action: () => Student.renderCertificates() }
            ];
        }

        nav.innerHTML = '';
        links.forEach(l => {
            const a = document.createElement('a');
            a.href = '#';
            a.className = 'nav-link';
            a.id = l.id;
            a.innerHTML = `<ion-icon name="${l.icon}"></ion-icon> <span>${l.text}</span>`;
            a.addEventListener('click', (e) => {
                e.preventDefault();
                App.setActiveNav(a);
                l.action();
            });
            nav.appendChild(a);
        });

        if (nav.firstChild) App.setActiveNav(nav.firstChild);
    },

    setActiveNav: (el) => {
        document.querySelectorAll('.nav-link').forEach(n => n.classList.remove('active'));
        if (el) el.classList.add('active');
    },

    setPageTitle: (title, subtitle) => {
        document.getElementById('pageTitle').textContent = title;
        if (subtitle) document.getElementById('greetingText').textContent = subtitle;
    },

    showModal: (html) => {
        const container = document.getElementById('modalContainer');
        document.getElementById('modalContent').innerHTML = html;
        container.classList.remove('hidden');
    },

    closeModal: () => {
        document.getElementById('modalContainer').classList.add('hidden');
    },

    renderEmptyState: (msg, icon = 'folder-open-outline') => {
        return `<div class="empty-state"><ion-icon name="${icon}"></ion-icon><p>${msg}</p></div>`;
    },

    // Image upload helper for modals
    setupImageUpload: (areaId, inputId) => {
        const area = document.getElementById(areaId);
        const input = document.getElementById(inputId);
        if (!area || !input) return;

        area.addEventListener('click', () => input.click());
        input.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
                area.innerHTML = `<img src="${ev.target.result}" alt="Upload" style="max-height:120px;border-radius:8px;margin:0 auto;">`;
                area.classList.add('has-image');
                area.dataset.base64 = ev.target.result;
            };
            reader.readAsDataURL(file);
        });
    }
};

document.addEventListener('DOMContentLoaded', App.init);
