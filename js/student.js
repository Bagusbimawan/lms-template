/**
 * Student Role Module
 * Dashboard, Catalog, Enrollment, Lesson Viewer, Quiz, Certificates.
 */

const Student = {

    renderDashboard: () => {
        App.setPageTitle('Overview', 'Track your learning progress.');
        App.setActiveNav(document.getElementById('nav-dashboard'));

        const enrollments = DB.getEnrollmentsByStudent(App.user.id);
        const certificates = DB.getCertificatesByStudent(App.user.id);
        const activeEnrollments = enrollments.filter(e => e.status === 'active');

        const content = `
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                <div class="stat-card">
                    <div class="stat-info">
                        <p>Total Enrolled</p>
                        <h3>${enrollments.length}</h3>
                    </div>
                    <div class="stat-icon teal"><ion-icon name="laptop"></ion-icon></div>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <p>Completed</p>
                        <h3>${enrollments.filter(e => e.status === 'completed').length}</h3>
                    </div>
                    <div class="stat-icon green"><ion-icon name="checkmark-circle"></ion-icon></div>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <p>Certificates</p>
                        <h3>${certificates.length}</h3>
                    </div>
                    <div class="stat-icon purple"><ion-icon name="ribbon"></ion-icon></div>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <p>Active</p>
                        <h3>${activeEnrollments.length}</h3>
                    </div>
                    <div class="stat-icon yellow"><ion-icon name="hourglass"></ion-icon></div>
                </div>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <!-- Continue Learning -->
                <div class="lg:col-span-2">
                    <div class="flex justify-between items-center mb-4">
                        <h3 class="text-lg font-bold text-gray-900">Continue Learning</h3>
                        <button class="text-primary-600 text-sm font-semibold" onclick="Student.renderCatalog()">Browse Catalog →</button>
                    </div>
                    <div class="space-y-3">
                        ${activeEnrollments.length === 0 ? App.renderEmptyState('You\'re not enrolled in any active program yet. Browse the catalog!') : activeEnrollments.map(enrol => {
            const cert = DB.getCertificationById(enrol.certId);
            if (!cert) return '';
            const courses = DB.getCoursesByCertId(cert.id);
            const totalLessons = courses.flatMap(c => DB.getLessonsByCourseId(c.id)).length;
            const completed = (enrol.completedLessons || []).length;
            const progress = totalLessons === 0 ? 0 : Math.round((completed / totalLessons) * 100);
            return `
                            <div class="card p-5 flex flex-col md:flex-row gap-5 items-center cursor-pointer transition-all" onclick="Student.viewCertification('${cert.id}')" style="transition:all 0.2s;" onmouseover="this.style.borderColor='var(--primary-300)'" onmouseout="this.style.borderColor=''">
                                <div class="flex items-center gap-4 flex-1 w-full min-w-0">
                                    ${cert.imageUrl ? `<img src="${cert.imageUrl}" style="width:56px;height:56px;border-radius:12px;object-fit:cover;flex-shrink:0;">` : `<div style="width:56px;height:56px;border-radius:12px;flex-shrink:0;background:linear-gradient(135deg,var(--primary-200),var(--primary-400));display:flex;align-items:center;justify-content:center;color:white;"><ion-icon name="ribbon" style="font-size:1.5rem;"></ion-icon></div>`}
                                    <div class="flex-1 min-w-0">
                                        <h4 class="font-bold text-gray-900 truncate">${cert.title}</h4>
                                        <p class="text-xs text-gray-500 mb-2">${completed} of ${totalLessons} lessons · ${progress}%</p>
                                        <div class="progress-bar"><div class="progress-fill" style="width:${progress}%"></div></div>
                                    </div>
                                </div>
                                <button class="btn btn-primary btn-sm shrink-0" style="pointer-events:none;">Continue</button>
                            </div>`;
        }).join('')}
                    </div>
                </div>

                <!-- Recent Certs -->
                <div>
                    <h3 class="text-lg font-bold text-gray-900 mb-4">Recent Certificates</h3>
                    <div class="card p-0 overflow-hidden">
                        ${certificates.length === 0 ? `<div class="p-6">${App.renderEmptyState('No certificates yet.', 'ribbon-outline')}</div>` : certificates.slice(-3).map(c => {
            const cert = DB.getCertificationById(c.certId);
            return `
                            <div class="flex gap-3 items-center p-4 cursor-pointer transition-colors" style="border-bottom:1px solid var(--gray-100);transition:background 0.2s;" onmouseover="this.style.background='var(--gray-50)'" onmouseout="this.style.background=''" onclick="Student.viewCertificate('${c.id}')">
                                <div style="width:40px;height:40px;border-radius:10px;background:var(--warning-light);display:flex;align-items:center;justify-content:center;color:var(--warning);flex-shrink:0;"><ion-icon name="document-text" style="font-size:1.15rem;"></ion-icon></div>
                                <div class="flex-1 min-w-0">
                                    <p class="font-semibold text-gray-900 text-sm truncate">${cert ? cert.title : 'Certificate'}</p>
                                    <p class="text-xs text-gray-500">${new Date(c.issueDate).toLocaleDateString()}</p>
                                </div>
                                <ion-icon name="chevron-forward" class="text-gray-400"></ion-icon>
                            </div>`;
        }).join('')}
                    </div>
                </div>
            </div>
        `;
        document.getElementById('mainContent').innerHTML = content;
    },

    renderCatalog: () => {
        App.setPageTitle('Catalog', 'Browse and enroll in certification programs.');
        App.setActiveNav(document.getElementById('nav-catalog'));

        const certs = DB.getCertifications();
        const enrollments = DB.getEnrollmentsByStudent(App.user.id);

        const content = `
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                ${certs.length === 0 ? `<div class="col-span-full">${App.renderEmptyState('No certifications available yet.')}</div>` : certs.map(cert => {
            const isEnrolled = enrollments.find(e => e.certId === cert.id);
            const courseCount = DB.getCoursesByCertId(cert.id).length;
            return `
                    <div class="course-card">
                        <div class="course-image">
                            ${cert.imageUrl ? `<img src="${cert.imageUrl}" alt="${cert.title}">` : `<div style="width:100%;height:100%;background:linear-gradient(135deg,var(--primary-400),var(--primary-700));display:flex;align-items:center;justify-content:center;"><ion-icon name="ribbon" style="font-size:3rem;color:rgba(255,255,255,0.4);"></ion-icon></div>`}
                        </div>
                        <div class="course-body">
                            <div class="flex items-center gap-2 mb-2 flex-wrap">
                                <span class="badge badge-teal">${courseCount} Courses</span>
                                <span class="badge badge-yellow">Min ${cert.passingScore}%</span>
                            </div>
                            <h4 class="font-bold text-gray-900 mb-1 text-lg">${cert.title}</h4>
                            <p class="text-sm text-gray-500 line-clamp-2 flex-1 mb-4">${cert.description}</p>
                            ${isEnrolled
                    ? `<button class="btn btn-outline w-full" onclick="Student.viewCertification('${cert.id}')">Go to Program</button>`
                    : `<button class="btn btn-primary w-full" onclick="Student.enroll('${cert.id}')">Enroll Now</button>`
                }
                        </div>
                    </div>`;
        }).join('')}
            </div>
        `;
        document.getElementById('mainContent').innerHTML = content;
    },

    enroll: (certId) => {
        DB.createEnrollment(App.user.id, certId);
        Student.renderDashboard();
    },

    viewCertification: (certId) => {
        const cert = DB.getCertificationById(certId);
        const courses = DB.getCoursesByCertId(certId);
        const enrollment = DB.getEnrollment(App.user.id, certId);

        App.setPageTitle(cert.title, 'Complete all lessons to unlock the exam.');

        const completedArr = enrollment.completedLessons || [];
        const totalLessons = courses.flatMap(c => DB.getLessonsByCourseId(c.id)).length;
        const isEligibleForQuiz = totalLessons === 0 || completedArr.length >= totalLessons;
        const hasPassed = enrollment.status === 'completed';
        const progressPct = totalLessons ? Math.round((completedArr.length / totalLessons) * 100) : 0;

        const content = `
            <!-- Breadcrumb -->
            <div class="flex items-center gap-2 text-sm mb-6">
                <a href="#" onclick="Student.renderDashboard(); return false;" class="text-gray-500" style="transition:color 0.2s;" onmouseover="this.style.color='var(--primary-600)'" onmouseout="this.style.color=''">Dashboard</a>
                <ion-icon name="chevron-forward" class="text-gray-400" style="font-size:0.75rem;"></ion-icon>
                <span class="font-medium text-gray-900">${cert.title}</span>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <!-- Left: Course List -->
                <div class="lg:col-span-2 space-y-4">
                    ${courses.length === 0 ? App.renderEmptyState('No courses added to this certification yet.') : courses.map(course => {
            const lessons = DB.getLessonsByCourseId(course.id);
            return `
                        <div class="card overflow-hidden">
                            <div class="flex items-center justify-between px-5 py-4 bg-gray-50" style="border-bottom:1px solid var(--gray-100);">
                                <h3 class="font-bold text-gray-900">${course.title}</h3>
                                <span class="text-xs text-gray-500 font-medium">${lessons.length} Lessons</span>
                            </div>
                            <div>
                                ${lessons.map(lesson => {
                const isDone = completedArr.includes(lesson.id);
                return `
                                    <div class="flex gap-3 items-center p-4 transition-colors" style="border-bottom:1px solid var(--gray-50);transition:background 0.2s;" onmouseover="this.style.background='var(--gray-50)'" onmouseout="this.style.background=''">
                                        <button onclick="Student.toggleLessonComplete('${enrollment.id}', '${lesson.id}')" style="width:28px;height:28px;border-radius:50%;border:2px solid ${isDone ? 'var(--primary-500)' : 'var(--gray-300)'};background:${isDone ? 'var(--primary-500)' : 'transparent'};display:flex;align-items:center;justify-content:center;cursor:pointer;transition:all 0.2s;flex-shrink:0;">
                                            ${isDone ? '<ion-icon name="checkmark" style="color:white;font-size:0.85rem;"></ion-icon>' : ''}
                                        </button>
                                        <div class="flex-1 min-w-0 cursor-pointer" onclick="Student.viewLesson('${lesson.id}', '${enrollment.id}')">
                                            <p class="font-medium ${isDone ? 'text-gray-500' : 'text-gray-900'}" style="${isDone ? 'text-decoration:line-through;' : ''}">${lesson.title}</p>
                                        </div>
                                        <button class="btn btn-ghost btn-sm" onclick="Student.viewLesson('${lesson.id}', '${enrollment.id}')">
                                            <ion-icon name="eye-outline"></ion-icon>
                                        </button>
                                    </div>`;
            }).join('')}
                                ${lessons.length === 0 ? '<div class="p-4 text-center text-sm text-gray-500">No lessons in this course yet.</div>' : ''}
                            </div>
                        </div>`;
        }).join('')}
                </div>

                <!-- Right: Sidebar Status -->
                <div>
                    <div class="card p-6 sticky top-6">
                        <h3 class="font-bold text-gray-900 mb-4">Certification Status</h3>
                        
                        <!-- Progress -->
                        <div class="mb-5">
                            <div class="flex justify-between text-sm mb-1">
                                <span class="text-gray-500">Progress</span>
                                <span class="font-bold text-gray-900">${completedArr.length} / ${totalLessons}</span>
                            </div>
                            <div class="progress-bar"><div class="progress-fill" style="width:${progressPct}%"></div></div>
                        </div>

                        ${hasPassed ? `
                        <div style="background:var(--success-light);border:1px solid #a7f3d0;border-radius:var(--radius-md);padding:1rem;margin-bottom:1rem;">
                            <p class="font-bold text-sm flex items-center gap-2" style="color:#065f46;"><ion-icon name="checkmark-circle"></ion-icon> Program Completed!</p>
                            <p class="text-xs mt-1" style="color:#065f46;">You have earned your certificate.</p>
                        </div>
                        <button class="btn btn-primary w-full" onclick="Student.viewCertificateByCert('${certId}')">
                            <ion-icon name="document-text"></ion-icon> View Certificate
                        </button>` : `
                        <div class="mb-4">
                            <p class="text-sm font-semibold text-gray-700 mb-2">Exam Requirements</p>
                            <ul class="space-y-2 text-sm">
                                <li class="flex items-center gap-2 text-gray-600">
                                    <ion-icon name="${isEligibleForQuiz ? 'checkmark-circle' : 'ellipse-outline'}" style="color:${isEligibleForQuiz ? 'var(--success)' : 'var(--gray-300)'};font-size:1.1rem;"></ion-icon>
                                    Complete all lessons
                                </li>
                                <li class="flex items-center gap-2 text-gray-600">
                                    <ion-icon name="ellipse-outline" style="color:var(--gray-300);font-size:1.1rem;"></ion-icon>
                                    Score ${cert.passingScore}% or higher
                                </li>
                            </ul>
                        </div>
                        <button class="btn btn-primary w-full" ${isEligibleForQuiz ? `onclick="Student.takeQuiz('${certId}', '${enrollment.id}')"` : `disabled style="opacity:0.5;cursor:not-allowed;"`}>
                            Take Certification Exam
                        </button>`}
                    </div>
                </div>
            </div>
        `;
        document.getElementById('mainContent').innerHTML = content;
    },

    toggleLessonComplete: (enrollmentId, lessonId) => {
        const enrollments = DB.get(DB_KEYS.ENROLLMENTS);
        const idx = enrollments.findIndex(e => e.id === enrollmentId);
        if (idx === -1) return;
        let completed = enrollments[idx].completedLessons || [];
        if (completed.includes(lessonId)) completed = completed.filter(id => id !== lessonId);
        else completed.push(lessonId);
        DB.updateEnrollment(enrollmentId, { completedLessons: completed });
        Student.viewCertification(enrollments[idx].certId);
    },

    viewLesson: (lessonId, enrollmentId) => {
        let lesson = null, cTitle = '';
        DB.get(DB_KEYS.COURSES).forEach(c => {
            const l = DB.getLessonsByCourseId(c.id).find(x => x.id === lessonId);
            if (l) { lesson = l; cTitle = c.title; }
        });
        if (!lesson) return;

        const enrollment = DB.get(DB_KEYS.ENROLLMENTS).find(e => e.id === enrollmentId);
        const isDone = (enrollment.completedLessons || []).includes(lessonId);

        const html = `
            <div class="modal-header">
                <div>
                    <span class="text-xs font-bold text-primary-600 uppercase tracking-wider">${cTitle}</span>
                    <h3 class="text-lg font-bold text-gray-900">${lesson.title}</h3>
                </div>
                <button onclick="App.closeModal()" class="btn btn-ghost" style="padding:0.25rem;"><ion-icon name="close" style="font-size:1.5rem;"></ion-icon></button>
            </div>
            <div class="modal-body">
                ${lesson.videoUrl ? `
                <div class="mb-5 p-4 rounded-xl bg-gray-50 border border-gray-200 flex flex-col items-center text-center">
                    <ion-icon name="logo-youtube" style="font-size:3rem;color:#ef4444;margin-bottom:0.5rem;"></ion-icon>
                    <p class="font-medium text-gray-800 text-sm">Video Content</p>
                    <a href="${lesson.videoUrl}" target="_blank" class="text-sm text-primary-600 mt-1 font-medium">Open Video →</a>
                </div>` : ''}
                <div class="text-gray-700 leading-relaxed whitespace-pre-wrap" style="font-size:0.95rem;">${lesson.textExplanation}</div>
                <div class="flex justify-end mt-6 pt-4" style="border-top:1px solid var(--gray-100);">
                    <button class="btn ${isDone ? 'btn-outline' : 'btn-primary'}" onclick="Student.toggleLessonComplete('${enrollmentId}', '${lesson.id}'); App.closeModal();">
                        <ion-icon name="checkmark-circle"></ion-icon>
                        ${isDone ? 'Mark Incomplete' : 'Mark Complete'}
                    </button>
                </div>
            </div>
        `;
        App.showModal(html);
    },

    takeQuiz: (certId, enrollmentId) => {
        const cert = DB.getCertificationById(certId);
        const questions = [
            { q: `What is the primary purpose of ${cert.title}?`, options: ['To confuse people', 'To validate professional skills', 'To waste time'], a: 1 },
            { q: `A certified individual in ${cert.title} should demonstrate:`, options: ['Core concepts and practical skills', 'Nothing significant', 'Only theoretical knowledge'], a: 0 },
            { q: `Passing this certification exam means:`, options: ['You paid a fee', 'You met the required competency threshold', 'You are finished learning'], a: 1 }
        ];

        const html = `
            <div class="modal-header">
                <h3>Exam: ${cert.title}</h3>
                <button onclick="App.closeModal()" class="btn btn-ghost" style="padding:0.25rem;"><ion-icon name="close" style="font-size:1.5rem;"></ion-icon></button>
            </div>
            <div class="modal-body">
                <div style="background:var(--primary-50);border:1px solid var(--primary-200);border-radius:var(--radius-md);padding:0.75rem 1rem;margin-bottom:1.5rem;" class="flex gap-2 items-start">
                    <ion-icon name="information-circle" style="color:var(--primary-600);font-size:1.25rem;flex-shrink:0;margin-top:2px;"></ion-icon>
                    <p class="text-sm text-gray-700">Answer ${questions.length} questions. You need <strong>${cert.passingScore}%</strong> to pass.</p>
                </div>

                <form id="quizForm" class="space-y-5">
                    ${questions.map((q, qi) => `
                    <div class="card p-4" style="background:var(--gray-50);border-color:var(--gray-100);">
                        <p class="font-bold text-gray-900 mb-3">${qi + 1}. ${q.q}</p>
                        <div class="space-y-2">
                            ${q.options.map((opt, oi) => `
                            <label class="flex items-center gap-3 p-3 rounded-lg border border-gray-200 cursor-pointer bg-white transition-colors" style="transition:all 0.15s;" onmouseover="this.style.borderColor='var(--primary-300)'" onmouseout="this.style.borderColor=''">
                                <input type="radio" name="q${qi}" value="${oi}" required style="accent-color:var(--primary-500);width:18px;height:18px;">
                                <span class="text-sm text-gray-700">${opt}</span>
                            </label>`).join('')}
                        </div>
                    </div>`).join('')}

                    <div class="flex justify-end pt-2" style="border-top:1px solid var(--gray-100);">
                        <button type="submit" class="btn btn-primary btn-lg">Submit Exam</button>
                    </div>
                </form>
            </div>
        `;
        App.showModal(html);

        document.getElementById('quizForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            let score = 0;
            questions.forEach((q, i) => { if (Number.parseInt(fd.get(`q${i}`)) === q.a) score++; });
            const pct = Math.round((score / questions.length) * 100);

            if (pct >= cert.passingScore) {
                DB.updateEnrollment(enrollmentId, { status: 'completed' });
                const newCert = DB.createCertificate(App.user.id, certId);
                App.closeModal();
                Student.viewCertificate(newCert.id);
            } else {
                alert(`You scored ${pct}%. You need ${cert.passingScore}% to pass. Try again!`);
                App.closeModal();
            }
        });
    },

    renderCertificates: () => {
        App.setPageTitle('My Certificates', 'Your earned certifications.');
        App.setActiveNav(document.getElementById('nav-mycerts'));

        const certs = DB.getCertificatesByStudent(App.user.id);
        const content = `
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                ${certs.length === 0 ? `<div class="col-span-full">${App.renderEmptyState('No certificates earned yet. Complete a program to get your first one!')}</div>` : certs.map(c => {
            const certDef = DB.getCertificationById(c.certId);
            return `
                    <div class="card p-6 text-center cursor-pointer transition-all" style="transition:all 0.3s;" onmouseover="this.style.transform='translateY(-4px)';this.style.boxShadow='var(--shadow-lg)'" onmouseout="this.style.transform='';this.style.boxShadow=''" onclick="Student.viewCertificate('${c.id}')">
                        <div style="width:64px;height:64px;border-radius:50%;margin:0 auto 1rem;background:var(--warning-light);display:flex;align-items:center;justify-content:center;border:3px solid white;box-shadow:var(--shadow-sm);">
                            <ion-icon name="ribbon" style="font-size:1.75rem;color:var(--warning);"></ion-icon>
                        </div>
                        <h3 class="font-bold text-gray-900">${certDef ? certDef.title : 'Certificate'}</h3>
                        <p class="text-xs text-gray-500 mt-1">${new Date(c.issueDate).toLocaleDateString()}</p>
                        <p class="text-xs text-primary-600 font-semibold mt-3 flex items-center justify-center gap-1">View Certificate <ion-icon name="arrow-forward"></ion-icon></p>
                    </div>`;
        }).join('')}
            </div>
        `;
        document.getElementById('mainContent').innerHTML = content;
    },

    viewCertificateByCert: (certId) => {
        const cert = DB.getCertificatesByStudent(App.user.id).find(c => c.certId === certId);
        if (cert) Student.viewCertificate(cert.id);
    },

    viewCertificate: (certificateId) => {
        const certRecord = DB.get(DB_KEYS.CERTIFICATES).find(c => c.id === certificateId);
        if (!certRecord) return;
        const certDef = DB.getCertificationById(certRecord.certId);

        const html = `
            <div class="cert-view-card">
                <div style="width:72px;height:72px;border-radius:50%;margin:0 auto 1.5rem;background:linear-gradient(135deg,var(--primary-500),var(--primary-600));display:flex;align-items:center;justify-content:center;color:white;box-shadow:0 4px 14px rgba(78,205,196,0.4);position:relative;z-index:10;">
                    <ion-icon name="school" style="font-size:2rem;"></ion-icon>
                </div>

                <h2 style="font-size:1.75rem;font-weight:800;color:var(--gray-900);position:relative;z-index:10;">Certificate of Completion</h2>
                <p class="text-gray-500 mt-2" style="position:relative;z-index:10;">This certifies that</p>
                <h3 style="font-size:1.5rem;font-weight:700;color:var(--primary-700);font-style:italic;margin:0.5rem 0;position:relative;z-index:10;">${App.user.name}</h3>
                <p class="text-gray-500" style="position:relative;z-index:10;">has successfully completed</p>
                <h4 style="font-size:1.15rem;font-weight:700;color:var(--gray-900);margin:0.75rem 0;position:relative;z-index:10;">${certDef.title}</h4>
                
                <div style="width:80px;height:3px;background:var(--primary-300);margin:1rem auto;border-radius:3px;position:relative;z-index:10;"></div>
                
                <div class="flex justify-between" style="max-width:320px;margin:0.75rem auto 0;position:relative;z-index:10;">
                    <div class="text-left">
                        <p class="text-xs text-gray-500">Date</p>
                        <p class="text-sm font-semibold text-gray-900">${new Date(certRecord.issueDate).toLocaleDateString()}</p>
                    </div>
                    <div class="text-right">
                        <p class="text-xs text-gray-500">Certificate ID</p>
                        <p class="text-sm font-semibold text-gray-900">${certRecord.id}</p>
                    </div>
                </div>
            </div>
            <div class="flex justify-end gap-3 p-4" style="background:white;border-top:1px solid var(--gray-100);">
                <button class="btn btn-outline" onclick="App.closeModal()">Close</button>
                <button class="btn btn-primary" onclick="window.print()"><ion-icon name="print"></ion-icon> Print</button>
            </div>
        `;
        App.showModal(html);
    }
};
