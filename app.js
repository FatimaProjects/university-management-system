// University Management System - Frontend JavaScript

const API_BASE = '/api';

// Global state
let currentPage = 'dashboard';
let editId = null;
let deleteCallback = null;

// Data storage
let departments = [];
let professors = [];
let students = [];
let courses = [];
let enrollments = [];
let grades = [];

// Page configurations
const pageConfigs = {
    dashboard: {
        title: 'Dashboard',
        subtitle: 'Overview of university statistics'
    },
    departments: {
        title: 'Departments',
        subtitle: 'Manage academic departments'
    },
    professors: {
        title: 'Professors',
        subtitle: 'Manage faculty members'
    },
    students: {
        title: 'Students',
        subtitle: 'Manage student records'
    },
    courses: {
        title: 'Courses',
        subtitle: 'Manage course offerings'
    },
    enrollments: {
        title: 'Enrollments',
        subtitle: 'Manage student enrollments'
    },
    grades: {
        title: 'Grades',
        subtitle: 'Manage student grades'
    }
};

// Form configurations
const formConfigs = {
    department: {
        title: 'Department',
        fields: [
            { name: 'name', label: 'Department Name', type: 'text', required: true },
            { name: 'code', label: 'Department Code', type: 'text', required: true },
            { name: 'building', label: 'Building', type: 'text' },
            { name: 'phone', label: 'Phone', type: 'text' },
            { name: 'email', label: 'Email', type: 'email' },
            { name: 'dean', label: 'Dean', type: 'text' },
            { name: 'established_year', label: 'Established Year', type: 'number' }
        ],
        endpoint: 'departments'
    },
    professor: {
        title: 'Professor',
        fields: [
            { name: 'first_name', label: 'First Name', type: 'text', required: true },
            { name: 'last_name', label: 'Last Name', type: 'text', required: true },
            { name: 'email', label: 'Email', type: 'email' },
            { name: 'phone', label: 'Phone', type: 'text' },
            { name: 'department_id', label: 'Department', type: 'select', options: [], required: true },
            { name: 'title', label: 'Title', type: 'text' },
            { name: 'office', label: 'Office', type: 'text' },
            { name: 'hire_date', label: 'Hire Date', type: 'date' },
            { name: 'salary', label: 'Salary', type: 'number' },
            { name: 'specialization', label: 'Specialization', type: 'text' }
        ],
        endpoint: 'professors'
    },
    student: {
        title: 'Student',
        fields: [
            { name: 'first_name', label: 'First Name', type: 'text', required: true },
            { name: 'last_name', label: 'Last Name', type: 'text', required: true },
            { name: 'student_id', label: 'Student ID', type: 'text', required: true },
            { name: 'email', label: 'Email', type: 'email' },
            { name: 'phone', label: 'Phone', type: 'text' },
            { name: 'department_id', label: 'Department', type: 'select', options: [] },
            { name: 'major', label: 'Major', type: 'text' },
            { name: 'minor', label: 'Minor', type: 'text' },
            { name: 'enrollment_year', label: 'Enrollment Year', type: 'number' },
            { name: 'date_of_birth', label: 'Date of Birth', type: 'date' },
            { name: 'gender', label: 'Gender', type: 'select', options: ['Male', 'Female', 'Other'] },
            { name: 'address', label: 'Address', type: 'text' },
            { name: 'enrollment_status', label: 'Status', type: 'select', options: ['active', 'graduated', 'suspended', 'dropped'], default: 'active' }
        ],
        endpoint: 'students'
    },
    course: {
        title: 'Course',
        fields: [
            { name: 'code', label: 'Course Code', type: 'text', required: true },
            { name: 'name', label: 'Course Name', type: 'text', required: true },
            { name: 'department_id', label: 'Department', type: 'select', options: [] },
            { name: 'credits', label: 'Credits', type: 'number' },
            { name: 'description', label: 'Description', type: 'textarea' },
            { name: 'professor_id', label: 'Professor', type: 'select', options: [] },
            { name: 'semester', label: 'Semester', type: 'select', options: ['Fall', 'Spring', 'Summer', 'Winter'] },
            { name: 'year', label: 'Year', type: 'number' },
            { name: 'max_students', label: 'Max Students', type: 'number' }
        ],
        endpoint: 'courses'
    },
    enrollment: {
        title: 'Enrollment',
        fields: [
            { name: 'student_id', label: 'Student', type: 'select', options: [], required: true },
            { name: 'course_id', label: 'Course', type: 'select', options: [], required: true },
            { name: 'enrollment_date', label: 'Enrollment Date', type: 'date' },
            { name: 'status', label: 'Status', type: 'select', options: ['enrolled', 'completed', 'dropped', 'withdrawn'], default: 'enrolled' }
        ],
        endpoint: 'enrollments'
    },
    grade: {
        title: 'Grade',
        fields: [
            { name: 'student_id', label: 'Student', type: 'select', options: [], required: true },
            { name: 'course_id', label: 'Course', type: 'select', options: [], required: true },
            { name: 'midterm_grade', label: 'Midterm Grade', type: 'number' },
            { name: 'assignments', label: 'Assignments', type: 'number' },
            { name: 'projects', label: 'Projects', type: 'number' },
            { name: 'attendance', label: 'Attendance', type: 'number' },
            { name: 'final_grade', label: 'Final Exam', type: 'number' },
            { name: 'total_grade', label: 'Total Grade', type: 'number' },
            { name: 'letter_grade', label: 'Letter Grade', type: 'select', options: ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'D-', 'F'] },
            { name: 'semester', label: 'Semester', type: 'select', options: ['Fall', 'Spring', 'Summer', 'Winter'] },
            { name: 'year', label: 'Year', type: 'number' }
        ],
        endpoint: 'grades'
    }
};

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

async function initializeApp() {
    setupSidebar();
    await loadAllData();
    showPage('dashboard');
}

// Setup sidebar navigation
function setupSidebar() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const page = item.dataset.page;
            showPage(page);
        });
    });
}

// Show page
function showPage(page) {
    currentPage = page;
    
    // Update sidebar active state
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.page === page) {
            item.classList.add('active');
        }
    });

    // Update page content
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(`page-${page}`).classList.add('active');

    // Update header
    const config = pageConfigs[page];
    document.getElementById('page-title').textContent = config.title;
    document.getElementById('page-subtitle').textContent = config.subtitle;

    // Load data if needed
    if (page === 'dashboard') {
        loadDashboardStats();
    }
}

// Load all data
async function loadAllData() {
    await Promise.all([
        loadDepartments(),
        loadProfessors(),
        loadStudents(),
        loadCourses(),
        loadEnrollments(),
        loadGrades()
    ]);
}

// Dashboard stats
async function loadDashboardStats() {
    try {
        const response = await fetch(`${API_BASE}/dashboard/stats`);
        const stats = await response.json();
        document.getElementById('stat-students').textContent = stats.totalStudents || 0;
        document.getElementById('stat-professors').textContent = stats.totalProfessors || 0;
        document.getElementById('stat-courses').textContent = stats.totalCourses || 0;
        document.getElementById('stat-departments').textContent = stats.totalDepartments || 0;
        document.getElementById('stat-gpa').textContent = stats.averageGPA || '0.00';
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Load departments
async function loadDepartments() {
    try {
        const response = await fetch(`${API_BASE}/departments`);
        departments = await response.json();
        renderTable('departments-table', departments, [
            'id', 'name', 'code', 'building', 'phone', 'email', 'dean', 'established_year'
        ], 'department');
    } catch (error) {
        console.error('Error loading departments:', error);
    }
}

// Load professors
async function loadProfessors() {
    try {
        const response = await fetch(`${API_BASE}/professors`);
        professors = await response.json();
        renderTable('professors-table', professors, [
            'id', 'first_name', 'last_name', 'email', 'phone', 'department_name', 'title', 'office', 'hire_date', 'salary'
        ], 'professor', ['first_name', 'last_name']);
    } catch (error) {
        console.error('Error loading professors:', error);
    }
}

// Load students
async function loadStudents() {
    try {
        const response = await fetch(`${API_BASE}/students`);
        students = await response.json();
        renderTable('students-table', students, [
            'id', 'student_id', 'first_name', 'last_name', 'email', 'phone', 'department_name', 'major', 'enrollment_year', 'enrollment_status', 'gpa'
        ], 'student', ['first_name', 'last_name']);
    } catch (error) {
        console.error('Error loading students:', error);
    }
}

// Load courses
async function loadCourses() {
    try {
        const response = await fetch(`${API_BASE}/courses`);
        courses = await response.json();
        renderTable('courses-table', courses, [
            'id', 'code', 'name', 'department_name', 'credits', 'professor_name', 'semester', 'year', 'max_students', 'enrolled_count'
        ], 'course');
    } catch (error) {
        console.error('Error loading courses:', error);
    }
}

// Load enrollments
async function loadEnrollments() {
    try {
        const response = await fetch(`${API_BASE}/enrollments`);
        enrollments = await response.json();
        renderTable('enrollments-table', enrollments, [
            'id', 'student_name', 'student_number', 'course_name', 'course_code', 'enrollment_date', 'status'
        ], 'enrollment');
    } catch (error) {
        console.error('Error loading enrollments:', error);
    }
}

// Load grades
async function loadGrades() {
    try {
        const response = await fetch(`${API_BASE}/grades`);
        grades = await response.json();
        renderTable('grades-table', grades, [
            'id', 'student_name', 'student_number', 'course_name', 'midterm_grade', 'final_grade', 'assignments', 'projects', 'attendance', 'total_grade', 'letter_grade', 'semester'
        ], 'grade');
    } catch (error) {
        console.error('Error loading grades:', error);
    }
}

// Render table
function renderTable(tableId, data, fields, entity, nameFields = []) {
    const tbody = document.querySelector(`#${tableId} tbody`);
    tbody.innerHTML = '';

    if (data.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = `<td colspan="${fields.length + 1}" class="empty-message">No data available</td>`;
        tbody.appendChild(row);
        return;
    }

    data.forEach(item => {
        const row = document.createElement('tr');
        
        fields.forEach(field => {
            const cell = document.createElement('td');
            if (nameFields.includes(field)) {
                const fullName = nameFields.map(f => item[f] || '').join(' ');
                cell.textContent = fullName;
            } else if (field === 'id') {
                cell.textContent = item[field];
            } else {
                cell.textContent = item[field] || '-';
            }
            row.appendChild(cell);
        });

        // Actions
        const actionsCell = document.createElement('td');
        actionsCell.className = 'actions-cell';
        actionsCell.innerHTML = `
            <button class="btn-action btn-edit" onclick="edit${capitalize(entity)}(${item.id})" title="Edit">
                <span>✏️</span> Edit
            </button>
            <button class="btn-action btn-delete" onclick="confirmDelete${capitalize(entity)}(${item.id})" title="Delete">
                <span>🗑️</span> Delete
            </button>
        `;
        row.appendChild(actionsCell);

        tbody.appendChild(row);
    });
}

// Capitalize first letter
function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// Modal functions
function showModal(entity, data = null) {
    const modal = document.getElementById('modal');
    const config = formConfigs[entity];
    editId = data ? data.id : null;

    document.getElementById('modal-title').textContent = editId ? `Edit ${config.title}` : `Add ${config.title}`;
    const formFields = document.getElementById('form-fields');
    formFields.innerHTML = '';

    // Add options for select fields
    config.fields.forEach(field => {
        const fieldDiv = document.createElement('div');
        fieldDiv.className = 'form-group';

        const label = document.createElement('label');
        label.textContent = field.label;
        label.setAttribute('for', field.name);
        fieldDiv.appendChild(label);

        let input;
        if (field.type === 'select') {
            input = document.createElement('select');
            input.id = field.name;
            input.name = field.name;
            if (field.required) input.required = true;
            
            input.innerHTML = '<option value="">Select...</option>';
            
            // Load options based on field type
            if (field.name === 'department_id') {
                departments.forEach(dept => {
                    const option = document.createElement('option');
                    option.value = dept.id;
                    option.textContent = dept.name;
                    if (data && data.department_id === dept.id) option.selected = true;
                    input.appendChild(option);
                });
            } else if (field.name === 'professor_id') {
                professors.forEach(prof => {
                    const option = document.createElement('option');
                    option.value = prof.id;
                    option.textContent = `${prof.first_name} ${prof.last_name}`;
                    if (data && data.professor_id === prof.id) option.selected = true;
                    input.appendChild(option);
                });
            } else if (field.name === 'student_id') {
                students.forEach(student => {
                    const option = document.createElement('option');
                    option.value = student.id;
                    option.textContent = `${student.first_name} ${student.last_name} (${student.student_id})`;
                    if (data && data.student_id === student.id) option.selected = true;
                    input.appendChild(option);
                });
            } else if (field.name === 'course_id') {
                courses.forEach(course => {
                    const option = document.createElement('option');
                    option.value = course.id;
                    option.textContent = `${course.code} - ${course.name}`;
                    if (data && data.course_id === course.id) option.selected = true;
                    input.appendChild(option);
                });
            } else if (field.options) {
                field.options.forEach(opt => {
                    const option = document.createElement('option');
                    option.value = opt;
                    option.textContent = opt;
                    if (data && data[field.name] === opt) option.selected = true;
                    input.appendChild(option);
                });
            }
            
            if (field.default && !data) {
                input.value = field.default;
            }
        } else if (field.type === 'textarea') {
            input = document.createElement('textarea');
            input.id = field.name;
            input.name = field.name;
            input.rows = 3;
            if (data) input.value = data[field.name] || '';
        } else {
            input = document.createElement('input');
            input.type = field.type;
            input.id = field.name;
            input.name = field.name;
            if (field.required) input.required = true;
            if (field.default && !data) input.value = field.default;
            if (data) input.value = data[field.name] || '';
        }

        fieldDiv.appendChild(input);
        formFields.appendChild(fieldDiv);
    });

    document.getElementById('modal-form').dataset.entity = entity;
    modal.style.display = 'block';
}

function closeModal() {
    document.getElementById('modal').style.display = 'none';
    editId = null;
}

// Confirm delete dialog
function showConfirmDelete(message, callback) {
    const dialog = document.getElementById('confirm-dialog');
    document.getElementById('confirm-message').textContent = message;
    deleteCallback = callback;
    
    document.getElementById('confirm-delete').onclick = () => {
        if (deleteCallback) {
            deleteCallback();
        }
        closeConfirm();
    };
    
    dialog.style.display = 'block';
}

function closeConfirm() {
    document.getElementById('confirm-dialog').style.display = 'none';
    deleteCallback = null;
}

// Edit functions
async function editDepartment(id) {
    const item = departments.find(d => d.id === id);
    if (!item) return;
    showModal('department', item);
}

async function editProfessor(id) {
    const item = professors.find(p => p.id === id);
    if (!item) return;
    showModal('professor', item);
}

async function editStudent(id) {
    const item = students.find(s => s.id === id);
    if (!item) return;
    showModal('student', item);
}

async function editCourse(id) {
    const item = courses.find(c => c.id === id);
    if (!item) return;
    showModal('course', item);
}

async function editEnrollment(id) {
    const item = enrollments.find(e => e.id === id);
    if (!item) return;
    showModal('enrollment', item);
}

async function editGrade(id) {
    const item = grades.find(g => g.id === id);
    if (!item) return;
    showModal('grade', item);
}

// Delete functions
function confirmDeleteDepartment(id) {
    showConfirmDelete('Are you sure you want to delete this department?', () => {
        deleteItem('departments', id, loadDepartments);
    });
}

function confirmDeleteProfessor(id) {
    showConfirmDelete('Are you sure you want to delete this professor?', () => {
        deleteItem('professors', id, loadProfessors);
    });
}

function confirmDeleteStudent(id) {
    showConfirmDelete('Are you sure you want to delete this student?', () => {
        deleteItem('students', id, loadStudents);
    });
}

function confirmDeleteCourse(id) {
    showConfirmDelete('Are you sure you want to delete this course?', () => {
        deleteItem('courses', id, loadCourses);
    });
}

function confirmDeleteEnrollment(id) {
    showConfirmDelete('Are you sure you want to delete this enrollment?', () => {
        deleteItem('enrollments', id, loadEnrollments);
    });
}

function confirmDeleteGrade(id) {
    showConfirmDelete('Are you sure you want to delete this grade?', () => {
        deleteItem('grades', id, loadGrades);
    });
}

// Delete item
async function deleteItem(endpoint, id, callback) {
    try {
        const response = await fetch(`${API_BASE}/${endpoint}/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            await callback();
            // Reload all data to update stats
            loadDashboardStats();
        } else {
            const error = await response.json();
            alert('Error: ' + error.error);
        }
    } catch (error) {
        console.error('Error deleting item:', error);
        alert('Error deleting item');
    }
}

// Form submission
document.getElementById('modal-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const entity = e.target.dataset.entity;
    const config = formConfigs[entity];
    const formData = new FormData(e.target);
    const data = {};
    
    config.fields.forEach(field => {
        data[field.name] = formData.get(field.name);
    });

    try {
        let url = `${API_BASE}/${config.endpoint}`;
        let method = 'POST';
        
        if (editId) {
            url += `/${editId}`;
            method = 'PUT';
        }

        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        if (response.ok) {
            closeModal();
            // Reload the appropriate data
            switch(entity) {
                case 'department':
                    loadDepartments();
                    break;
                case 'professor':
                    loadProfessors();
                    break;
                case 'student':
                    loadStudents();
                    break;
                case 'course':
                    loadCourses();
                    break;
                case 'enrollment':
                    loadEnrollments();
                    break;
                case 'grade':
                    loadGrades();
                    break;
            }
            // Update dashboard stats
            loadDashboardStats();
        } else {
            const error = await response.json();
            alert('Error: ' + error.error);
        }
    } catch (error) {
        console.error('Error saving item:', error);
        alert('Error saving item');
    }
});

// Close modal on outside click
window.onclick = function(event) {
    const modal = document.getElementById('modal');
    const confirmDialog = document.getElementById('confirm-dialog');
    if (event.target === modal) {
        closeModal();
    }
    if (event.target === confirmDialog) {
        closeConfirm();
    }
};
