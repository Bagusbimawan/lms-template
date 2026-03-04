/**
 * Admin Role Module
 * Dashboard overview, manage certifications, view users.
 */

const Admin = {

    renderDashboard: () => {
        App.setPageTitle('Overview', 'Manage your platform from here.');
        App.setActiveNav(document.getElementById('nav-dashboard'));

        const users = DB.get(DB_KEYS.USERS);
        const certs = DB.get(DB_KEYS.CERTIFICATIONS);
        const enrollments = DB.get(DB_KEYS.ENROLLMENTS);
        const students = users.filter(u => u.role === 'student').length;

        const content = `
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                <div class="stat-card">
                    <div class="stat-info">
                        <p>Total Users</p>
                        <h3>${users.length}</h3>
                    </div>
                    <div class="stat-icon teal"><ion-icon name="people"></ion-icon></div>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <p>Students</p>
                        <h3>${students}</h3>
                    </div>
                    <div class="stat-icon green"><ion-icon name="person"></ion-icon></div>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <p>Certifications</p>
                        <h3>${certs.length}</h3>
                    </div>
                    <div class="stat-icon purple"><ion-icon name="ribbon"></ion-icon></div>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <p>Enrollments</p>
                        <h3>${enrollments.length}</h3>
                    </div>
                    <div class="stat-icon yellow"><ion-icon name="trending-up"></ion-icon></div>
                </div>
            </div>

            <div class="card p-6">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="text-lg font-bold text-gray-900">Recent Certifications</h3>
                    <button class="btn btn-primary btn-sm" onclick="Admin.renderCertifications()">View All</button>
                </div>
                ${certs.length === 0 ? App.renderEmptyState('No certifications created yet. Create your first one!') : `
                <div class="overflow-x-auto">
                    <table class="data-table">
                        <thead><tr>
                            <th>Certification</th>
                            <th>Created</th>
                            <th>Pass Score</th>
                        </tr></thead>
                        <tbody>
                            ${certs.slice(-5).map(c => `
                            <tr>
                                <td>
                                    <div class="flex items-center gap-3">
                                        ${c.imageUrl ? `<img src="${c.imageUrl}" style="width:40px;height:40px;border-radius:8px;object-fit:cover;">` : `<div style="width:40px;height:40px;border-radius:8px;background:var(--primary-100);display:flex;align-items:center;justify-content:center;color:var(--primary-600);"><ion-icon name="ribbon"></ion-icon></div>`}
                                        <div>
                                            <p class="font-semibold text-gray-900">${c.title}</p>
                                            <p class="text-xs text-gray-500 truncate" style="max-width:250px;">${c.description}</p>
                                        </div>
                                    </div>
                                </td>
                                <td class="text-sm text-gray-600">${new Date(c.createdAt).toLocaleDateString()}</td>
                                <td><span class="badge badge-teal">${c.passingScore}%</span></td>
                            </tr>`).join('')}
                        </tbody>
                    </table>
                </div>`}
            </div>
        `;
        document.getElementById('mainContent').innerHTML = content;
    },

    renderCertifications: () => {
        App.setPageTitle('Certifications', 'Create and manage certification programs.');
        App.setActiveNav(document.getElementById('nav-certs'));

        const certs = DB.getCertifications();
        const content = `
            <div class="flex justify-between items-center mb-6">
                <p class="text-gray-500">All certification programs</p>
                <button class="btn btn-primary" onclick="Admin.showCreateCertModal()">
                    <ion-icon name="add-circle-outline"></ion-icon> New Certification
                </button>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                ${certs.length === 0 ? `<div class="col-span-full">${App.renderEmptyState('No certifications yet. Create your first one!')}</div>` : certs.map(c => `
                <div class="course-card">
                    <div class="course-image">
                        ${c.imageUrl ? `<img src="${c.imageUrl}" alt="${c.title}">` : `<div style="width:100%;height:100%;background:linear-gradient(135deg,var(--primary-400),var(--primary-600));display:flex;align-items:center;justify-content:center;"><ion-icon name="ribbon" style="font-size:3rem;color:rgba(255,255,255,0.5);"></ion-icon></div>`}
                    </div>
                    <div class="course-body">
                        <span class="badge badge-teal mb-2">Pass: ${c.passingScore}%</span>
                        <h4 class="font-bold text-gray-900 mb-1">${c.title}</h4>
                        <p class="text-sm text-gray-500 line-clamp-2 flex-1">${c.description}</p>
                        <p class="text-xs text-gray-400 mt-3">Created ${new Date(c.createdAt).toLocaleDateString()}</p>
                    </div>
                </div>
                `).join('')}
            </div>
        `;
        document.getElementById('mainContent').innerHTML = content;
    },

    showCreateCertModal: () => {
        const html = `
            <div class="modal-header">
                <h3>Create Certification</h3>
                <button onclick="App.closeModal()" class="btn btn-ghost" style="padding:0.25rem;"><ion-icon name="close" style="font-size:1.5rem;"></ion-icon></button>
            </div>
            <div class="modal-body">
                <form id="createCertForm" class="space-y-4">
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-2">Title</label>
                        <input type="text" id="certTitle" class="input input-square" placeholder="e.g. Advanced Frontend Master" required>
                    </div>
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                        <textarea id="certDesc" class="input input-square" style="height:80px;" placeholder="Brief description..." required></textarea>
                    </div>
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-2">Passing Score (%)</label>
                        <input type="number" id="certScore" class="input input-square" min="1" max="100" value="80" required>
                    </div>
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-2">Cover Image</label>
                        <div class="image-upload-area" id="certImgArea">
                            <ion-icon name="image-outline" style="font-size:2rem;color:var(--gray-400);"></ion-icon>
                            <p class="text-sm text-gray-500 mt-1">Click to upload or drag image</p>
                            <input type="file" id="certImgInput" accept="image/*" style="display:none;">
                        </div>
                    </div>
                    <div class="flex justify-end gap-3" style="padding-top:0.5rem;">
                        <button type="button" class="btn btn-outline" onclick="App.closeModal()">Cancel</button>
                        <button type="submit" class="btn btn-primary">Create</button>
                    </div>
                </form>
            </div>
        `;
        App.showModal(html);

        // Setup image upload
        App.setupImageUpload('certImgArea', 'certImgInput');

        document.getElementById('createCertForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const imgArea = document.getElementById('certImgArea');
            DB.createCertification({
                title: document.getElementById('certTitle').value,
                description: document.getElementById('certDesc').value,
                passingScore: Number.parseInt(document.getElementById('certScore').value),
                creatorId: App.user.id,
                imageUrl: imgArea.dataset.base64 || ''
            });
            App.closeModal();
            Admin.renderCertifications();
        });
    },

    renderUsers: () => {
        App.setPageTitle('Users', 'All registered users on the platform.');
        App.setActiveNav(document.getElementById('nav-users'));

        const users = DB.get(DB_KEYS.USERS);

        const roleColors = { admin: 'badge-red', instructor: 'badge-blue', student: 'badge-green' };

        const content = `
            <div class="card p-0 overflow-hidden">
                <div class="overflow-x-auto">
                    <table class="data-table">
                        <thead><tr>
                            <th>User</th>
                            <th>Email</th>
                            <th>Role</th>
                        </tr></thead>
                        <tbody>
                            ${users.map(u => `
                            <tr>
                                <td>
                                    <div class="flex items-center gap-3">
                                        <div style="width:36px;height:36px;border-radius:50%;overflow:hidden;background:var(--primary-100);display:flex;align-items:center;justify-content:center;color:var(--primary-600);font-weight:700;font-size:0.85rem;flex-shrink:0;">
                                            ${u.avatar ? `<img src="${u.avatar}" style="width:100%;height:100%;object-fit:cover;">` : u.name.charAt(0).toUpperCase()}
                                        </div>
                                        <span class="font-medium text-gray-900">${u.name}</span>
                                    </div>
                                </td>
                                <td class="text-sm text-gray-600">${u.email}</td>
                                <td><span class="badge ${roleColors[u.role] || 'badge-teal'}" style="text-transform:capitalize;">${u.role}</span></td>
                            </tr>`).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        document.getElementById('mainContent').innerHTML = content;
    }
};
