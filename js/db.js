/**
 * LocalStorage Database Wrapper
 * Handles seeding mock data and providing CRUD methods.
 */

const DB_KEYS = {
    USERS: 'lms_users',
    CERTIFICATIONS: 'lms_certifications',
    COURSES: 'lms_courses',
    LESSONS: 'lms_lessons',
    ENROLLMENTS: 'lms_enrollments',
    CERTIFICATES: 'lms_certificates'
};

const DB = {
    // Utility: Generate unique ID
    generateId: () => '_' + Math.random().toString(36).substr(2, 9),

    // Generic Get/Set
    get: (key) => JSON.parse(localStorage.getItem(key)) || [],
    set: (key, data) => localStorage.setItem(key, JSON.stringify(data)),

    // Initialize/Seed DB if empty
    init: () => {
        if (!localStorage.getItem(DB_KEYS.USERS)) {
            DB.set(DB_KEYS.USERS, []);
            DB.set(DB_KEYS.CERTIFICATIONS, []);
            DB.set(DB_KEYS.COURSES, []);
            DB.set(DB_KEYS.LESSONS, []);
            DB.set(DB_KEYS.ENROLLMENTS, []);
            DB.set(DB_KEYS.CERTIFICATES, []);

            console.log("DB Initialized. Seeding mock data...");
            DB.seedDemoData();
        }
    },

    seedDemoData: () => {
        // 1. Create Users
        const adminId = DB.createUser({ name: 'Admin User', email: 'admin@demo.com', role: 'admin', password: '123' }).id;
        const instructorId = DB.createUser({ name: 'Jane Instructor', email: 'instructor@demo.com', role: 'instructor', password: '123' }).id;
        const studentId = DB.createUser({ name: 'Alice Student', email: 'student@demo.com', role: 'student', password: '123' }).id;

        // 2. Create Certifications
        const cert1 = DB.createCertification({
            title: 'Frontend Web Mastery',
            description: 'Become a highly skilled modern frontend developer. Master HTML, CSS, JavaScript, and responsive layouts.',
            passingScore: 80,
            creatorId: adminId,
            imageUrl: 'https://images.unsplash.com/photo-1593720213428-28a5b9e94613?auto=format&fit=crop&w=600&q=80'
        });

        const cert2 = DB.createCertification({
            title: 'Backend Engineering',
            description: 'Build scalable architectures, grasp database design, and write secure server-side logic.',
            passingScore: 85,
            creatorId: adminId,
            imageUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=600&q=80'
        });

        // 3. Create Courses
        const course1 = DB.createCourse({ certId: cert1.id, title: 'HTML & CSS Fundamentals', instructorId: instructorId });
        const course2 = DB.createCourse({ certId: cert1.id, title: 'Advanced Vanilla JS', instructorId: instructorId });

        // 4. Create Lessons
        const lesson1 = DB.createLesson({
            courseId: course1.id,
            title: 'Building semantic layouts',
            videoUrl: 'https://www.youtube.com/watch?v=kUMe1FH4CGY',
            textExplanation: 'In this lesson, we explore how semantic HTML5 tags like <article>, <section>, and <nav> improve accessibility and SEO.'
        });
        const lesson2 = DB.createLesson({
            courseId: course1.id,
            title: 'Flexbox vs CSS Grid',
            videoUrl: '',
            textExplanation: 'Flexbox is best for 1D layouts. Grid is best for 2D. Together they are unstoppable.'
        });

        const lesson3 = DB.createLesson({
            courseId: course2.id,
            title: 'Promises and Async/Await',
            videoUrl: '',
            textExplanation: 'Modern JavaScript handles asynchronous operations gracefully using standard Promise objects and the syntactic sugar async/await.'
        });

        // 5. Create Enrollments and Progress for Student
        const enrol1 = DB.createEnrollment(studentId, cert1.id);
        // Progress half-way
        DB.updateEnrollment(enrol1.id, { completedLessons: [lesson1.id, lesson2.id] });

        console.log("Seeding complete!");
    },

    // --- Users ---
    createUser: (userData) => {
        const users = DB.get(DB_KEYS.USERS);
        const newUser = { id: DB.generateId(), ...userData };
        users.push(newUser);
        DB.set(DB_KEYS.USERS, users);
        return newUser;
    },
    getUserByEmail: (email) => {
        return DB.get(DB_KEYS.USERS).find(u => u.email === email);
    },
    getUserById: (id) => {
        return DB.get(DB_KEYS.USERS).find(u => u.id === id);
    },

    // --- Certifications ---
    createCertification: (certData) => {
        const certs = DB.get(DB_KEYS.CERTIFICATIONS);
        const newCert = { id: DB.generateId(), createdAt: new Date().toISOString(), ...certData };
        certs.push(newCert);
        DB.set(DB_KEYS.CERTIFICATIONS, certs);
        return newCert;
    },
    getCertifications: () => DB.get(DB_KEYS.CERTIFICATIONS),
    getCertificationById: (id) => DB.get(DB_KEYS.CERTIFICATIONS).find(c => c.id === id),

    // --- Courses ---
    createCourse: (courseData) => {
        const courses = DB.get(DB_KEYS.COURSES);
        const newCourse = { id: DB.generateId(), ...courseData };
        courses.push(newCourse);
        DB.set(DB_KEYS.COURSES, courses);
        return newCourse;
    },
    getCoursesByCertId: (certId) => DB.get(DB_KEYS.COURSES).filter(c => c.certId === certId),
    getCourseById: (id) => DB.get(DB_KEYS.COURSES).find(c => c.id === id),

    // --- Lessons ---
    createLesson: (lessonData) => {
        const lessons = DB.get(DB_KEYS.LESSONS);
        const newLesson = { id: DB.generateId(), ...lessonData };
        lessons.push(newLesson);
        DB.set(DB_KEYS.LESSONS, lessons);
        return newLesson;
    },
    getLessonsByCourseId: (courseId) => DB.get(DB_KEYS.LESSONS).filter(l => l.courseId === courseId),

    // --- Enrollments ---
    createEnrollment: (studentId, certId) => {
        const enrollments = DB.get(DB_KEYS.ENROLLMENTS);
        // Check if already enrolled
        const existing = enrollments.find(e => e.studentId === studentId && e.certId === certId);
        if (existing) return existing;

        const newEnrollment = {
            id: DB.generateId(),
            studentId,
            certId,
            completedLessons: [],
            status: 'active',
            enrolledAt: new Date().toISOString()
        };
        enrollments.push(newEnrollment);
        DB.set(DB_KEYS.ENROLLMENTS, enrollments);
        return newEnrollment;
    },
    getEnrollmentsByStudent: (studentId) => DB.get(DB_KEYS.ENROLLMENTS).filter(e => e.studentId === studentId),
    getEnrollment: (studentId, certId) => DB.get(DB_KEYS.ENROLLMENTS).find(e => e.studentId === studentId && e.certId === certId),
    updateEnrollment: (enrollmentId, updates) => {
        const enrollments = DB.get(DB_KEYS.ENROLLMENTS);
        const index = enrollments.findIndex(e => e.id === enrollmentId);
        if (index !== -1) {
            enrollments[index] = { ...enrollments[index], ...updates };
            DB.set(DB_KEYS.ENROLLMENTS, enrollments);
        }
    },

    // --- Certificates ---
    createCertificate: (studentId, certId) => {
        const certs = DB.get(DB_KEYS.CERTIFICATES);
        const newCert = {
            id: 'CERT-' + Math.random().toString(36).substr(2, 6).toUpperCase(),
            studentId,
            certId,
            issueDate: new Date().toISOString()
        };
        certs.push(newCert);
        DB.set(DB_KEYS.CERTIFICATES, certs);
        return newCert;
    },
    getCertificatesByStudent: (studentId) => DB.get(DB_KEYS.CERTIFICATES).filter(c => c.studentId === studentId),
    getCertificatesByCert: (certId) => DB.get(DB_KEYS.CERTIFICATES).filter(c => c.certId === certId),
};

// Initialize on load
DB.init();
