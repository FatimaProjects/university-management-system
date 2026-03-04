const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Initialize SQLite database
const db = new sqlite3.Database('./university.db', (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to SQLite database');
        initializeDatabase();
    }
});

// Initialize database tables
function initializeDatabase() {
    db.serialize(() => {
        // Departments table
        db.run(`
            CREATE TABLE IF NOT EXISTS departments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                code TEXT NOT NULL,
                building TEXT,
                phone TEXT,
                email TEXT,
                dean TEXT,
                established_year INTEGER
            )
        `);

        // Professors table
        db.run(`
            CREATE TABLE IF NOT EXISTS professors (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                first_name TEXT NOT NULL,
                last_name TEXT NOT NULL,
                email TEXT,
                phone TEXT,
                department_id INTEGER,
                title TEXT,
                office TEXT,
                hire_date TEXT,
                salary REAL,
                specialization TEXT,
                FOREIGN KEY (department_id) REFERENCES departments(id)
            )
        `);

        // Students table
        db.run(`
            CREATE TABLE IF NOT EXISTS students (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                first_name TEXT NOT NULL,
                last_name TEXT NOT NULL,
                student_id TEXT NOT NULL UNIQUE,
                email TEXT,
                phone TEXT,
                department_id INTEGER,
                major TEXT,
                minor TEXT,
                enrollment_year INTEGER,
                date_of_birth TEXT,
                gender TEXT,
                address TEXT,
                enrollment_status TEXT DEFAULT 'active',
                gpa REAL DEFAULT 0.0,
                FOREIGN KEY (department_id) REFERENCES departments(id)
            )
        `);

        // Courses table
        db.run(`
            CREATE TABLE IF NOT EXISTS courses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                code TEXT NOT NULL,
                name TEXT NOT NULL,
                department_id INTEGER,
                credits INTEGER DEFAULT 3,
                description TEXT,
                professor_id INTEGER,
                semester TEXT,
                year INTEGER,
                max_students INTEGER DEFAULT 30,
                FOREIGN KEY (department_id) REFERENCES departments(id),
                FOREIGN KEY (professor_id) REFERENCES professors(id)
            )
        `);

        // Enrollments table
        db.run(`
            CREATE TABLE IF NOT EXISTS enrollments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_id INTEGER NOT NULL,
                course_id INTEGER NOT NULL,
                enrollment_date TEXT,
                status TEXT DEFAULT 'enrolled',
                FOREIGN KEY (student_id) REFERENCES students(id),
                FOREIGN KEY (course_id) REFERENCES courses(id)
            )
        `);

        // Grades table
        db.run(`
            CREATE TABLE IF NOT EXISTS grades (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_id INTEGER NOT NULL,
                course_id INTEGER NOT NULL,
                midterm_grade REAL,
                assignments REAL,
                projects REAL,
                attendance REAL,
                final_grade REAL,
                total_grade REAL,
                letter_grade TEXT,
                semester TEXT,
                year INTEGER,
                FOREIGN KEY (student_id) REFERENCES students(id),
                FOREIGN KEY (course_id) REFERENCES courses(id)
            )
        `);

        // Insert sample data if tables are empty
        insertSampleData();
    });
}

// Insert sample data
function insertSampleData() {
    db.get("SELECT COUNT(*) as count FROM departments", (err, row) => {
        if (row.count === 0) {
            // Sample departments
            const departments = [
                { name: 'Computer Science', code: 'CS', building: 'Tech Hall', phone: '555-0101', email: 'cs@university.edu', dean: 'Dr. Smith', year: 1990 },
                { name: 'Mathematics', code: 'MATH', building: 'Science Bldg', phone: '555-0102', email: 'math@university.edu', dean: 'Dr. Johnson', year: 1985 },
                { name: 'Physics', code: 'PHYS', building: 'Science Bldg', phone: '555-0103', email: 'physics@university.edu', dean: 'Dr. Williams', year: 1988 },
                { name: 'English', code: 'ENG', building: 'Arts Building', phone: '555-0104', email: 'eng@university.edu', dean: 'Dr. Brown', year: 1995 },
                { name: 'Business', code: 'BUS', building: 'Business Center', phone: '555-0105', email: 'business@university.edu', dean: 'Dr. Davis', year: 1992 }
            ];

            const deptStmt = db.prepare("INSERT INTO departments (name, code, building, phone, email, dean, established_year) VALUES (?, ?, ?, ?, ?, ?, ?)");
            departments.forEach(dept => {
                deptStmt.run(dept.name, dept.code, dept.building, dept.phone, dept.email, dept.dean, dept.year);
            });
            deptStmt.finalize();

            // Sample professors
            setTimeout(() => {
                const professors = [
                    { first_name: 'John', last_name: 'Anderson', email: 'janderson@university.edu', phone: '555-1001', department_id: 1, title: 'Professor', office: 'TH-301', hire_date: '2010-08-15', salary: 95000, specialization: 'Artificial Intelligence' },
                    { first_name: 'Sarah', last_name: 'Miller', email: 'smiller@university.edu', phone: '555-1002', department_id: 1, title: 'Associate Professor', office: 'TH-302', hire_date: '2015-01-10', salary: 85000, specialization: 'Database Systems' },
                    { first_name: 'Michael', last_name: 'Chen', email: 'mchen@university.edu', phone: '555-1003', department_id: 2, title: 'Professor', office: 'SB-201', hire_date: '2008-08-20', salary: 90000, specialization: 'Linear Algebra' },
                    { first_name: 'Emily', last_name: 'Davis', email: 'edavis@university.edu', phone: '555-1004', department_id: 3, title: 'Assistant Professor', office: 'SB-105', hire_date: '2019-08-25', salary: 75000, specialization: 'Quantum Physics' },
                    { first_name: 'Robert', last_name: 'Wilson', email: 'rwilson@university.edu', phone: '555-1005', department_id: 4, title: 'Professor', office: 'AB-401', hire_date: '2005-01-15', salary: 88000, specialization: 'American Literature' }
                ];

                const profStmt = db.prepare("INSERT INTO professors (first_name, last_name, email, phone, department_id, title, office, hire_date, salary, specialization) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
                professors.forEach(prof => {
                    profStmt.run(prof.first_name, prof.last_name, prof.email, prof.phone, prof.department_id, prof.title, prof.office, prof.hire_date, prof.salary, prof.specialization);
                });
                profStmt.finalize();

                // Sample students
                const students = [
                    { first_name: 'Alice', last_name: 'Johnson', student_id: 'STU001', email: 'ajohnson@student.edu', phone: '555-2001', department_id: 1, major: 'Computer Science', enrollment_year: 2022, enrollment_status: 'active', gpa: 3.8 },
                    { first_name: 'Bob', last_name: 'Smith', student_id: 'STU002', email: 'bsmith@student.edu', phone: '555-2002', department_id: 1, major: 'Computer Science', enrollment_year: 2022, enrollment_status: 'active', gpa: 3.5 },
                    { first_name: 'Carol', last_name: 'Williams', student_id: 'STU003', email: 'cwilliams@student.edu', phone: '555-2003', department_id: 2, major: 'Mathematics', enrollment_year: 2021, enrollment_status: 'active', gpa: 3.9 },
                    { first_name: 'David', last_name: 'Brown', student_id: 'STU004', email: 'dbrown@student.edu', phone: '555-2004', department_id: 3, major: 'Physics', enrollment_year: 2023, enrollment_status: 'active', gpa: 3.6 },
                    { first_name: 'Eva', last_name: 'Martinez', student_id: 'STU005', email: 'emartinez@student.edu', phone: '555-2005', department_id: 4, major: 'English', enrollment_year: 2022, enrollment_status: 'active', gpa: 3.7 }
                ];

                const studentStmt = db.prepare("INSERT INTO students (first_name, last_name, student_id, email, phone, department_id, major, enrollment_year, enrollment_status, gpa) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
                students.forEach(student => {
                    studentStmt.run(student.first_name, student.last_name, student.student_id, student.email, student.phone, student.department_id, student.major, student.enrollment_year, student.enrollment_status, student.gpa);
                });
                studentStmt.finalize();

                // Sample courses
                const courses = [
                    { code: 'CS101', name: 'Introduction to Programming', department_id: 1, credits: 3, description: 'Basic programming concepts', professor_id: 1, semester: 'Fall', year: 2024, max_students: 30 },
                    { code: 'CS201', name: 'Data Structures', department_id: 1, credits: 3, description: 'Arrays, linked lists, trees', professor_id: 2, semester: 'Fall', year: 2024, max_students: 25 },
                    { code: 'MATH101', name: 'Calculus I', department_id: 2, credits: 4, description: 'Limits, derivatives, integrals', professor_id: 3, semester: 'Fall', year: 2024, max_students: 35 },
                    { code: 'PHYS101', name: 'Physics I', department_id: 3, credits: 4, description: 'Mechanics and thermodynamics', professor_id: 4, semester: 'Fall', year: 2024, max_students: 30 },
                    { code: 'ENG101', name: 'English Composition', department_id: 4, credits: 3, description: 'Writing and rhetoric', professor_id: 5, semester: 'Fall', year: 2024, max_students: 25 }
                ];

                const courseStmt = db.prepare("INSERT INTO courses (code, name, department_id, credits, description, professor_id, semester, year, max_students) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
                courses.forEach(course => {
                    courseStmt.run(course.code, course.name, course.department_id, course.credits, course.description, course.professor_id, course.semester, course.year, course.max_students);
                });
                courseStmt.finalize();

                // Sample enrollments
                const enrollments = [
                    { student_id: 1, course_id: 1, enrollment_date: '2024-08-20', status: 'enrolled' },
                    { student_id: 1, course_id: 2, enrollment_date: '2024-08-20', status: 'enrolled' },
                    { student_id: 2, course_id: 1, enrollment_date: '2024-08-20', status: 'enrolled' },
                    { student_id: 3, course_id: 3, enrollment_date: '2024-08-20', status: 'enrolled' },
                    { student_id: 4, course_id: 4, enrollment_date: '2024-08-20', status: 'enrolled' }
                ];

                const enrollStmt = db.prepare("INSERT INTO enrollments (student_id, course_id, enrollment_date, status) VALUES (?, ?, ?, ?)");
                enrollments.forEach(enrollment => {
                    enrollStmt.run(enrollment.student_id, enrollment.course_id, enrollment.enrollment_date, enrollment.status);
                });
                enrollStmt.finalize();

                // Sample grades
                const grades = [
                    { student_id: 1, course_id: 1, midterm_grade: 85, assignments: 90, projects: 88, attendance: 95, final_grade: 87, total_grade: 88, letter_grade: 'B+', semester: 'Fall', year: 2024 },
                    { student_id: 1, course_id: 2, midterm_grade: 80, assignments: 85, projects: 82, attendance: 90, final_grade: 78, total_grade: 82, letter_grade: 'B-', semester: 'Fall', year: 2024 },
                    { student_id: 2, course_id: 1, midterm_grade: 75, assignments: 80, projects: 78, attendance: 85, final_grade: 82, total_grade: 80, letter_grade: 'B-', semester: 'Fall', year: 2024 },
                    { student_id: 3, course_id: 3, midterm_grade: 92, assignments: 95, projects: 90, attendance: 98, final_grade: 94, total_grade: 94, letter_grade: 'A', semester: 'Fall', year: 2024 },
                    { student_id: 4, course_id: 4, midterm_grade: 78, assignments: 82, projects: 75, attendance: 88, final_grade: 80, total_grade: 80, letter_grade: 'B-', semester: 'Fall', year: 2024 }
                ];

                const gradeStmt = db.prepare("INSERT INTO grades (student_id, course_id, midterm_grade, assignments, projects, attendance, final_grade, total_grade, letter_grade, semester, year) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
                grades.forEach(grade => {
                    gradeStmt.run(grade.student_id, grade.course_id, grade.midterm_grade, grade.assignments, grade.projects, grade.attendance, grade.final_grade, grade.total_grade, grade.letter_grade, grade.semester, grade.year);
                });
                gradeStmt.finalize();

                console.log('Sample data inserted successfully');
            }, 100);
        }
    });
}

// Helper function to get department name
function getDepartmentName(id, callback) {
    db.get("SELECT name FROM departments WHERE id = ?", [id], (err, row) => {
        callback(err, row ? row.name : null);
    });
}

// Helper function to get professor name
function getProfessorName(id, callback) {
    db.get("SELECT first_name, last_name FROM professors WHERE id = ?", [id], (err, row) => {
        callback(err, row ? `${row.first_name} ${row.last_name}` : null);
    });
}

// Helper function to get student name
function getStudentName(id, callback) {
    db.get("SELECT first_name, last_name, student_id FROM students WHERE id = ?", [id], (err, row) => {
        callback(err, row ? { name: `${row.first_name} ${row.last_name}`, student_id: row.student_id } : null);
    });
}

// Helper function to get course name
function getCourseName(id, callback) {
    db.get("SELECT name, code FROM courses WHERE id = ?", [id], (err, row) => {
        callback(err, row ? { name: row.name, code: row.code } : null);
    });
}

// API Routes

// Dashboard stats
app.get('/api/dashboard/stats', (req, res) => {
    const stats = {
        totalStudents: 0,
        totalProfessors: 0,
        totalCourses: 0,
        totalDepartments: 0,
        averageGPA: '0.00'
    };

    let completed = 0;
    const totalQueries = 5;

    db.get("SELECT COUNT(*) as count FROM students", (err, row) => {
        stats.totalStudents = row.count;
        completed++;
        if (completed === totalQueries) res.json(stats);
    });

    db.get("SELECT COUNT(*) as count FROM professors", (err, row) => {
        stats.totalProfessors = row.count;
        completed++;
        if (completed === totalQueries) res.json(stats);
    });

    db.get("SELECT COUNT(*) as count FROM courses", (err, row) => {
        stats.totalCourses = row.count;
        completed++;
        if (completed === totalQueries) res.json(stats);
    });

    db.get("SELECT COUNT(*) as count FROM departments", (err, row) => {
        stats.totalDepartments = row.count;
        completed++;
        if (completed === totalQueries) res.json(stats);
    });

    db.get("SELECT AVG(gpa) as avg FROM students", (err, row) => {
        stats.averageGPA = row.avg ? row.avg.toFixed(2) : '0.00';
        completed++;
        if (completed === totalQueries) res.json(stats);
    });
});

// Departments CRUD
app.get('/api/departments', (req, res) => {
    db.all("SELECT * FROM departments ORDER BY name", [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

app.post('/api/departments', (req, res) => {
    const { name, code, building, phone, email, dean, established_year } = req.body;
    db.run("INSERT INTO departments (name, code, building, phone, email, dean, established_year) VALUES (?, ?, ?, ?, ?, ?, ?)", [name, code, building, phone, email, dean, established_year],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ id: this.lastID, message: 'Department added successfully' });
        }
    );
});

app.put('/api/departments/:id', (req, res) => {
    const { name, code, building, phone, email, dean, established_year } = req.body;
    db.run("UPDATE departments SET name = ?, code = ?, building = ?, phone = ?, email = ?, dean = ?, established_year = ? WHERE id = ?", [name, code, building, phone, email, dean, established_year, req.params.id],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ message: 'Department updated successfully' });
        }
    );
});

app.delete('/api/departments/:id', (req, res) => {
    db.run("DELETE FROM departments WHERE id = ?", [req.params.id], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: 'Department deleted successfully' });
    });
});

// Professors CRUD
app.get('/api/professors', (req, res) => {
    db.all(`
        SELECT p.*, d.name as department_name 
        FROM professors p 
        LEFT JOIN departments d ON p.department_id = d.id 
        ORDER BY p.last_name
    `, [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

app.post('/api/professors', (req, res) => {
    const { first_name, last_name, email, phone, department_id, title, office, hire_date, salary, specialization } = req.body;
    db.run("INSERT INTO professors (first_name, last_name, email, phone, department_id, title, office, hire_date, salary, specialization) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", [first_name, last_name, email, phone, department_id, title, office, hire_date, salary, specialization],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ id: this.lastID, message: 'Professor added successfully' });
        }
    );
});

app.put('/api/professors/:id', (req, res) => {
    const { first_name, last_name, email, phone, department_id, title, office, hire_date, salary, specialization } = req.body;
    db.run("UPDATE professors SET first_name = ?, last_name = ?, email = ?, phone = ?, department_id = ?, title = ?, office = ?, hire_date = ?, salary = ?, specialization = ? WHERE id = ?", [first_name, last_name, email, phone, department_id, title, office, hire_date, salary, specialization, req.params.id],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ message: 'Professor updated successfully' });
        }
    );
});

app.delete('/api/professors/:id', (req, res) => {
    db.run("DELETE FROM professors WHERE id = ?", [req.params.id], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: 'Professor deleted successfully' });
    });
});

// Students CRUD
app.get('/api/students', (req, res) => {
    db.all(`
        SELECT s.*, d.name as department_name 
        FROM students s 
        LEFT JOIN departments d ON s.department_id = d.id 
        ORDER BY s.last_name
    `, [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

app.post('/api/students', (req, res) => {
    const { first_name, last_name, student_id, email, phone, department_id, major, minor, enrollment_year, date_of_birth, gender, address, enrollment_status, gpa } = req.body;
    db.run("INSERT INTO students (first_name, last_name, student_id, email, phone, department_id, major, minor, enrollment_year, date_of_birth, gender, address, enrollment_status, gpa) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", [first_name, last_name, student_id, email, phone, department_id, major, minor, enrollment_year, date_of_birth, gender, address, enrollment_status || 'active', gpa || 0.0],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ id: this.lastID, message: 'Student added successfully' });
        }
    );
});

app.put('/api/students/:id', (req, res) => {
    const { first_name, last_name, student_id, email, phone, department_id, major, minor, enrollment_year, date_of_birth, gender, address, enrollment_status, gpa } = req.body;
    db.run("UPDATE students SET first_name = ?, last_name = ?, student_id = ?, email = ?, phone = ?, department_id = ?, major = ?, minor = ?, enrollment_year = ?, date_of_birth = ?, gender = ?, address = ?, enrollment_status = ?, gpa = ? WHERE id = ?", [first_name, last_name, student_id, email, phone, department_id, major, minor, enrollment_year, date_of_birth, gender, address, enrollment_status, gpa, req.params.id],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ message: 'Student updated successfully' });
        }
    );
});

app.delete('/api/students/:id', (req, res) => {
    db.run("DELETE FROM students WHERE id = ?", [req.params.id], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: 'Student deleted successfully' });
    });
});

// Courses CRUD
app.get('/api/courses', (req, res) => {
    db.all(`
        SELECT c.*, d.name as department_name, 
               p.first_name || ' ' || p.last_name as professor_name,
               (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id) as enrolled_count
        FROM courses c 
        LEFT JOIN departments d ON c.department_id = d.id 
        LEFT JOIN professors p ON c.professor_id = p.id
        ORDER BY c.code
    `, [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

app.post('/api/courses', (req, res) => {
    const { code, name, department_id, credits, description, professor_id, semester, year, max_students } = req.body;
    db.run("INSERT INTO courses (code, name, department_id, credits, description, professor_id, semester, year, max_students) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)", [code, name, department_id, credits, description, professor_id, semester, year, max_students],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ id: this.lastID, message: 'Course added successfully' });
        }
    );
});

app.put('/api/courses/:id', (req, res) => {
    const { code, name, department_id, credits, description, professor_id, semester, year, max_students } = req.body;
    db.run("UPDATE courses SET code = ?, name = ?, department_id = ?, credits = ?, description = ?, professor_id = ?, semester = ?, year = ?, max_students = ? WHERE id = ?", [code, name, department_id, credits, description, professor_id, semester, year, max_students, req.params.id],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ message: 'Course updated successfully' });
        }
    );
});

app.delete('/api/courses/:id', (req, res) => {
    db.run("DELETE FROM courses WHERE id = ?", [req.params.id], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: 'Course deleted successfully' });
    });
});

// Enrollments CRUD
app.get('/api/enrollments', (req, res) => {
    db.all(`
        SELECT e.*, 
               s.first_name || ' ' || s.last_name as student_name,
               s.student_id as student_number,
               c.name as course_name,
               c.code as course_code
        FROM enrollments e 
        LEFT JOIN students s ON e.student_id = s.id 
        LEFT JOIN courses c ON e.course_id = c.id
        ORDER BY e.enrollment_date DESC
    `, [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

app.post('/api/enrollments', (req, res) => {
    const { student_id, course_id, enrollment_date, status } = req.body;
    db.run("INSERT INTO enrollments (student_id, course_id, enrollment_date, status) VALUES (?, ?, ?, ?)", [student_id, course_id, enrollment_date || new Date().toISOString().split('T')[0], status || 'enrolled'],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ id: this.lastID, message: 'Enrollment added successfully' });
        }
    );
});

app.put('/api/enrollments/:id', (req, res) => {
    const { student_id, course_id, enrollment_date, status } = req.body;
    db.run("UPDATE enrollments SET student_id = ?, course_id = ?, enrollment_date = ?, status = ? WHERE id = ?", [student_id, course_id, enrollment_date, status, req.params.id],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ message: 'Enrollment updated successfully' });
        }
    );
});

app.delete('/api/enrollments/:id', (req, res) => {
    db.run("DELETE FROM enrollments WHERE id = ?", [req.params.id], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: 'Enrollment deleted successfully' });
    });
});

// Grades CRUD
app.get('/api/grades', (req, res) => {
    db.all(`
        SELECT g.*, 
               s.first_name || ' ' || s.last_name as student_name,
               s.student_id as student_number,
               c.name as course_name
        FROM grades g 
        LEFT JOIN students s ON g.student_id = s.id 
        LEFT JOIN courses c ON g.course_id = c.id
        ORDER BY g.semester, g.year
    `, [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

app.post('/api/grades', (req, res) => {
    const { student_id, course_id, midterm_grade, assignments, projects, attendance, final_grade, total_grade, letter_grade, semester, year } = req.body;
    db.run("INSERT INTO grades (student_id, course_id, midterm_grade, assignments, projects, attendance, final_grade, total_grade, letter_grade, semester, year) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", [student_id, course_id, midterm_grade, assignments, projects, attendance, final_grade, total_grade, letter_grade, semester, year],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ id: this.lastID, message: 'Grade added successfully' });
        }
    );
});

app.put('/api/grades/:id', (req, res) => {
    const { student_id, course_id, midterm_grade, assignments, projects, attendance, final_grade, total_grade, letter_grade, semester, year } = req.body;
    db.run("UPDATE grades SET student_id = ?, course_id = ?, midterm_grade = ?, assignments = ?, projects = ?, attendance = ?, final_grade = ?, total_grade = ?, letter_grade = ?, semester = ?, year = ? WHERE id = ?", [student_id, course_id, midterm_grade, assignments, projects, attendance, final_grade, total_grade, letter_grade, semester, year, req.params.id],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ message: 'Grade updated successfully' });
        }
    );
});

app.delete('/api/grades/:id', (req, res) => {
    db.run("DELETE FROM grades WHERE id = ?", [req.params.id], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: 'Grade deleted successfully' });
    });
});

// Serve index.html for root route
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});