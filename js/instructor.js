/**
 * Instructor Role Module
 * Dashboard, Course Management, Lesson Management with Image Upload support.
 */

const Instructor = {

    renderDashboard: () => {
        App.setPageTitle('Overview', 'Manage your courses and content.');
        App.setActiveNav(document.getElementById('nav-dashboard'));

        const allCourses = DB.get(DB_KEYS.COURSES);
        const myCourses = allCourses.filter(c => c.instructorId === App.user.id);
        const myLessons = DB.get(DB_KEYS.LESSONS).filter(l => myCourses.some(c => c.id === l.courseId));

        const content = `
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
                <div class="stat-card">
                    <div class="stat-info">
                        <p>My Courses</p>
                        <h3>${myCourses.length}</h3>
                    </div>
                    <div class="stat-icon teal"><ion-icon name="book"></ion-icon></div>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <p>Total Lessons</p>
                        <h3>${myLessons.length}</h3>
                    </div>
                    <div class="stat-icon green"><ion-icon name="videocam"></ion-icon></div>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <p>Certifications</p>
                        <h3>${DB.getCertifications().length}</h3>
                    </div>
                    <div class="stat-icon purple"><ion-icon name="ribbon"></ion-icon></div>
                </div>
            </div>

            <div class="card p-6">
                <div class="flex justify-between items-center mb-5">
                    <h3 class="text-lg font-bold text-gray-900">My Recent Courses</h3>
                    <button class="btn btn-primary btn-sm" onclick="Instructor.renderCourses()">View All</button>
                </div>
                ${myCourses.length === 0 ? App.renderEmptyState('You haven\'t created any courses yet. Start by creating one!') : `
                <div class="space-y-3">
                    ${myCourses.slice(-5).map(c => {
            const cert = DB.getCertificationById(c.certId);
            const lessonCount = DB.getLessonsByCourseId(c.id).length;
            return `
                        <div class="flex items-center justify-between p-4 rounded-xl bg-gray-50 border border-gray-100 transition-all cursor-pointer" style="transition:all 0.2s;" onclick="Instructor.manageCourse('${c.id}')" onmouseover="this.style.borderColor='var(--primary-300)'" onmouseout="this.style.borderColor=''">
                            <div class="flex items-center gap-4">
                                ${c.imageUrl ? `<img src="${c.imageUrl}" style="width:48px;height:48px;border-radius:10px;object-fit:cover;">` : `<div style="width:48px;height:48px;border-radius:10px;background:linear-gradient(135deg,var(--primary-200),var(--primary-400));display:flex;align-items:center;justify-content:center;color:white;"><ion-icon name="book" style="font-size:1.25rem;"></ion-icon></div>`}
                                <div>
                                    <p class="font-semibold text-gray-900">${c.title}</p>
                                    <p class="text-xs text-gray-500">${cert ? cert.title : 'Unknown'} · ${lessonCount} lessons</p>
                                </div>
                            </div>
                            <button class="btn btn-outline btn-sm">Manage</button>
                        </div>`;
        }).join('')}
                </div>`}
            </div>
        `;
        document.getElementById('mainContent').innerHTML = content;
    },

    renderCourses: () => {
        App.setPageTitle('My Courses', 'Build and manage your course content.');
        App.setActiveNav(document.getElementById('nav-courses'));

        const myCourses = DB.get(DB_KEYS.COURSES).filter(c => c.instructorId === App.user.id);

        const content = `
            <div class="flex justify-between items-center mb-6">
                <p class="text-gray-500">${myCourses.length} course(s) created</p>
                <button class="btn btn-primary" onclick="Instructor.showCreateCourseModal()">
                    <ion-icon name="add-circle-outline"></ion-icon> Create Course
                </button>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                ${myCourses.length === 0 ? `<div class="col-span-full">${App.renderEmptyState('No courses yet. Create one to start building your curriculum!')}</div>` : myCourses.map(c => {
            const cert = DB.getCertificationById(c.certId);
            const lessonCount = DB.getLessonsByCourseId(c.id).length;
            return `
                    <div class="course-card cursor-pointer" onclick="Instructor.manageCourse('${c.id}')">
                        <div class="course-image">
                            ${c.imageUrl ? `<img src="${c.imageUrl}" alt="${c.title}">` : `<div style="width:100%;height:100%;background:linear-gradient(135deg,var(--primary-400),var(--primary-600));display:flex;align-items:center;justify-content:center;"><ion-icon name="book" style="font-size:3rem;color:rgba(255,255,255,0.4);"></ion-icon></div>`}
                        </div>
                        <div class="course-body">
                            <span class="badge badge-teal mb-2">${cert ? cert.title : 'Uncategorized'}</span>
                            <h4 class="font-bold text-gray-900 mb-1 text-lg">${c.title}</h4>
                            <div class="flex items-center gap-3 text-xs text-gray-500 mt-auto">
                                <span class="flex items-center gap-1"><ion-icon name="documents-outline"></ion-icon> ${lessonCount} Lessons</span>
                            </div>
                            <button class="btn btn-outline btn-sm w-full mt-3">Manage Curriculum</button>
                        </div>
                    </div>`;
        }).join('')}
            </div>
        `;
        document.getElementById('mainContent').innerHTML = content;
    },

    showCreateCourseModal: () => {
        const certs = DB.getCertifications();
        if (certs.length === 0) {
            alert("No certifications available. An Admin must create them first.");
            return;
        }

        const html = `
            <div class="modal-header">
                <h3>Create Course</h3>
                <button onclick="App.closeModal()" class="btn btn-ghost" style="padding:0.25rem;"><ion-icon name="close" style="font-size:1.5rem;"></ion-icon></button>
            </div>
            <div class="modal-body">
                <form id="createCourseForm" class="space-y-4">
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-2">Certification</label>
                        <select id="courseCertId" class="input input-square" required>
                            ${certs.map(c => `<option value="${c.id}">${c.title}</option>`).join('')}
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-2">Course Title</label>
                        <input type="text" id="courseTitle" class="input input-square" placeholder="e.g. Introduction to HTML" required>
                    </div>
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-2">Course Cover Image</label>
                        <div class="image-upload-area" id="courseImgArea">
                            <ion-icon name="image-outline" style="font-size:2rem;color:var(--gray-400);"></ion-icon>
                            <p class="text-sm text-gray-500 mt-1">Click to upload image</p>
                            <input type="file" id="courseImgInput" accept="image/*" style="display:none;">
                        </div>
                    </div>
                    <div class="flex justify-end gap-3" style="padding-top:0.5rem;">
                        <button type="button" class="btn btn-outline" onclick="App.closeModal()">Cancel</button>
                        <button type="submit" class="btn btn-primary">Create Course</button>
                    </div>
                </form>
            </div>
        `;
        App.showModal(html);
        App.setupImageUpload('courseImgArea', 'courseImgInput');

        document.getElementById('createCourseForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const imgArea = document.getElementById('courseImgArea');
            DB.createCourse({
                certId: document.getElementById('courseCertId').value,
                title: document.getElementById('courseTitle').value,
                instructorId: App.user.id,
                imageUrl: imgArea.dataset.base64 || ''
            });
            App.closeModal();
            Instructor.renderCourses();
        });
    },

    manageCourse: (courseId) => {
        const course = DB.getCourseById(courseId);
        const cert = DB.getCertificationById(course.certId);
        const lessons = DB.getLessonsByCourseId(courseId);

        App.setPageTitle(course.title, `Part of ${cert ? cert.title : 'Unknown'}`);

        const content = `
            <!-- Breadcrumb -->
            <div class="flex items-center gap-2 text-sm mb-6">
                <a href="#" onclick="Instructor.renderCourses(); return false;" class="text-gray-500" style="transition:color 0.2s;" onmouseover="this.style.color='var(--primary-600)'" onmouseout="this.style.color=''">My Courses</a>
                <ion-icon name="chevron-forward" class="text-gray-400" style="font-size:0.75rem;"></ion-icon>
                <span class="text-gray-900 font-medium">${course.title}</span>
            </div>

            <!-- Course Header -->
            <div class="card p-6 mb-6 flex flex-col md:flex-row gap-6 items-center" style="background:linear-gradient(135deg,var(--primary-50),#fff);border-color:var(--primary-100);">
                ${course.imageUrl ? `<img src="${course.imageUrl}" style="width:120px;height:80px;border-radius:12px;object-fit:cover;">` : `<div style="width:120px;height:80px;border-radius:12px;background:linear-gradient(135deg,var(--primary-300),var(--primary-500));display:flex;align-items:center;justify-content:center;flex-shrink:0;"><ion-icon name="book" style="font-size:2rem;color:white;"></ion-icon></div>`}
                <div class="flex-1">
                    <span class="badge badge-teal mb-2">${cert ? cert.title : ''}</span>
                    <h2 class="text-2xl font-bold text-gray-900">${course.title}</h2>
                    <p class="text-sm text-gray-500 mt-1">${lessons.length} lessons in this course</p>
                </div>
                <button class="btn btn-primary" onclick="Instructor.showAddLessonModal('${courseId}')">
                    <ion-icon name="add"></ion-icon> Add Lesson
                </button>
            </div>

            <!-- Lessons List -->
            <h3 class="text-lg font-bold text-gray-900 mb-4">Curriculum</h3>
            <div class="space-y-3">
                ${lessons.length === 0 ? App.renderEmptyState('No lessons yet. Add your first lesson above!') : lessons.map((l, idx) => `
                <div class="card p-4 flex gap-4 items-start transition-all" style="transition:all 0.2s;" onmouseover="this.style.boxShadow='var(--shadow-md)'" onmouseout="this.style.boxShadow=''">
                    <div style="width:40px;height:40px;border-radius:10px;background:var(--gray-100);display:flex;align-items:center;justify-content:center;color:var(--gray-600);font-weight:700;font-size:0.9rem;flex-shrink:0;">
                        ${idx + 1}
                    </div>
                    <div class="flex-1 min-w-0">
                        <h4 class="font-bold text-gray-900">${l.title}</h4>
                        ${l.videoUrl ? `<a href="${l.videoUrl}" target="_blank" class="text-xs text-primary-600 flex items-center gap-1 mt-1"><ion-icon name="play-circle"></ion-icon> Video Link</a>` : ''}
                        <p class="text-sm text-gray-600 mt-2 bg-gray-50 p-3 rounded-lg border border-gray-100 line-clamp-3">${l.textExplanation}</p>
                    </div>
                </div>`).join('')}
            </div>
        `;
        document.getElementById('mainContent').innerHTML = content;
    },

    showAddLessonModal: (courseId) => {
        const html = `
            <div class="modal-header">
                <h3>Add Lesson</h3>
                <button onclick="App.closeModal()" class="btn btn-ghost" style="padding:0.25rem;"><ion-icon name="close" style="font-size:1.5rem;"></ion-icon></button>
            </div>
            <div class="modal-body">
                <form id="addLessonForm" class="space-y-4">
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-2">Lesson Title</label>
                        <input type="text" id="lessonTitle" class="input input-square" placeholder="e.g. HTML Boilerplate" required>
                    </div>
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-2">Video URL (Optional)</label>
                        <input type="url" id="lessonVideo" class="input input-square" placeholder="https://youtube.com/...">
                    </div>
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-2">Text Explanation</label>
                        <textarea id="lessonText" class="input input-square" style="height:120px;" placeholder="Write lesson content here..." required></textarea>
                    </div>
                    <div class="flex justify-end gap-3" style="padding-top:0.5rem;">
                        <button type="button" class="btn btn-outline" onclick="App.closeModal()">Cancel</button>
                        <button type="submit" class="btn btn-primary">Add Lesson</button>
                    </div>
                </form>
            </div>
        `;
        App.showModal(html);

        document.getElementById('addLessonForm').addEventListener('submit', (e) => {
            e.preventDefault();
            DB.createLesson({
                courseId,
                title: document.getElementById('lessonTitle').value,
                videoUrl: document.getElementById('lessonVideo').value,
                textExplanation: document.getElementById('lessonText').value
            });
            App.closeModal();
            Instructor.manageCourse(courseId);
        });
    }
};
