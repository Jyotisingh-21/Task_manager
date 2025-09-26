// Task Manager Application
class TaskManager {
    constructor() {
        this.tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        this.projects = JSON.parse(localStorage.getItem('projects')) || [];
        this.currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
        this.currentView = 'dashboard';
        this.editingTaskId = null;
        this.editingProjectId = null;
        this.currentDate = new Date();
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.checkAuthStatus();
        this.loadProjects();
        this.loadTasks();
        this.renderCalendar();
        this.setupDragAndDrop();
        
        // Set initial theme
        const savedTheme = localStorage.getItem('theme') || 'light';
        this.setTheme(savedTheme);
    }
    
    setupEventListeners() {
        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => {
            this.toggleTheme();
        });
        
        // Auth modal
        const authModal = document.getElementById('authModal');
        const closeAuthModal = authModal.querySelector('.close');
        closeAuthModal.addEventListener('click', () => {
            authModal.style.display = 'none';
        });
        
        // Auth tabs
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tab = e.target.getAttribute('data-tab');
                this.switchAuthTab(tab);
            });
        });
        
        // Auth forms
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });
        
        document.getElementById('signupForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSignup();
        });
        
        // OAuth buttons
        document.querySelector('.oauth-btn.google').addEventListener('click', () => {
            this.handleOAuth('google');
        });
        
        document.querySelector('.oauth-btn.github').addEventListener('click', () => {
            this.handleOAuth('github');
        });
        
        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const view = e.target.getAttribute('data-view');
                this.switchView(view);
            });
        });
        
        // Logout
        document.getElementById('logoutBtn').addEventListener('click', () => {
            this.handleLogout();
        });
        
        // Task modals
        const taskModal = document.getElementById('taskModal');
        const closeTaskModal = taskModal.querySelector('.close');
        closeTaskModal.addEventListener('click', () => {
            taskModal.style.display = 'none';
        });
        
        document.getElementById('cancelTaskBtn').addEventListener('click', () => {
            taskModal.style.display = 'none';
        });
        
        // Add task buttons
        document.getElementById('addTaskBtn').addEventListener('click', () => {
            this.openTaskModal();
        });
        
        document.getElementById('addTaskBtn2').addEventListener('click', () => {
            this.openTaskModal();
        });
        
        // Task form
        document.getElementById('taskForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveTask();
        });
        
        // Project modal
        const projectModal = document.getElementById('projectModal');
        const closeProjectModal = projectModal.querySelector('.close');
        closeProjectModal.addEventListener('click', () => {
            projectModal.style.display = 'none';
            this.editingProjectId = null;
        });
        
        document.getElementById('cancelProjectBtn').addEventListener('click', () => {
            projectModal.style.display = 'none';
            this.editingProjectId = null;
        });
        
        // Add project button
        document.getElementById('addProjectBtn').addEventListener('click', () => {
            this.openProjectModal();
        });
        
        // Project form
        document.getElementById('projectForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveProject();
        });
        
        // Calendar controls
        document.getElementById('prevMonth').addEventListener('click', () => {
            this.currentDate.setMonth(this.currentDate.getMonth() - 1);
            this.renderCalendar();
        });
        
        document.getElementById('nextMonth').addEventListener('click', () => {
            this.currentDate.setMonth(this.currentDate.getMonth() + 1);
            this.renderCalendar();
        });
        
        // Task filter
        document.getElementById('taskFilter').addEventListener('change', (e) => {
            this.filterTasks(e.target.value);
        });
        
        // Close modals when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
                this.editingTaskId = null;
                this.editingProjectId = null;
            }
        });
    }
    
    checkAuthStatus() {
        if (!this.currentUser) {
            document.getElementById('authModal').style.display = 'block';
            document.querySelector('.app-container').style.display = 'none';
        } else {
            document.getElementById('authModal').style.display = 'none';
            document.querySelector('.app-container').style.display = 'flex';
        }
    }
    
    switchAuthTab(tab) {
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        document.querySelectorAll('.auth-form').forEach(form => {
            form.classList.remove('active');
        });
        
        document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
        document.getElementById(`${tab}Form`).classList.add('active');
    }
    
    handleLogin() {
        // In a real app, this would validate against a backend
        const email = document.querySelector('#loginForm input[type="email"]').value;
        const password = document.querySelector('#loginForm input[type="password"]').value;
        
        // Simple validation
        if (email && password) {
            this.currentUser = {
                id: 1,
                name: 'Demo User',
                email: email
            };
            
            localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
            this.checkAuthStatus();
            
            // Show welcome notification
            this.showNotification(`Welcome back, ${this.currentUser.name}!`, 'success');
        } else {
            this.showNotification('Please enter valid credentials', 'error');
        }
    }
    
    handleSignup() {
        const name = document.querySelector('#signupForm input[type="text"]').value;
        const email = document.querySelector('#signupForm input[type="email"]').value;
        const password = document.querySelector('#signupForm input[type="password"]').value;
        
        if (name && email && password) {
            this.currentUser = {
                id: 1,
                name: name,
                email: email
            };
            
            localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
            this.checkAuthStatus();
            
            // Show welcome notification
            this.showNotification(`Account created successfully! Welcome, ${this.currentUser.name}!`, 'success');
        } else {
            this.showNotification('Please fill all fields', 'error');
        }
    }
    
    handleOAuth(provider) {
        // In a real app, this would redirect to OAuth provider
        this.currentUser = {
            id: 1,
            name: 'Demo User',
            email: `user@${provider}.com`
        };
        
        localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
        this.checkAuthStatus();
        
        this.showNotification(`Signed in with ${provider}`, 'success');
    }
    
    handleLogout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        this.checkAuthStatus();
        
        this.showNotification('You have been logged out', 'info');
    }
    
    switchView(view) {
        // Update navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        
        document.querySelector(`[data-view="${view}"]`).classList.add('active');
        
        // Update views
        document.querySelectorAll('.view').forEach(viewEl => {
            viewEl.classList.remove('active');
        });
        
        document.getElementById(`${view}View`).classList.add('active');
        
        this.currentView = view;
        
        // Refresh view-specific content
        if (view === 'dashboard') {
            this.updateDashboard();
        } else if (view === 'tasks') {
            this.renderTasks();
        } else if (view === 'kanban') {
            this.renderKanban();
        } else if (view === 'calendar') {
            this.renderCalendar();
        }
    }
    
    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        
        this.setTheme(newTheme);
    }
    
    setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        
        // Update theme toggle icon
        const icon = document.querySelector('#themeToggle i');
        icon.className = theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
    }
    
    openTaskModal(taskId = null) {
        const modal = document.getElementById('taskModal');
        const title = document.getElementById('taskModalTitle');
        const form = document.getElementById('taskForm');
        
        if (taskId) {
            // Editing existing task
            title.textContent = 'Edit Task';
            this.editingTaskId = taskId;
            this.populateTaskForm(taskId);
        } else {
            // Creating new task
            title.textContent = 'Add New Task';
            this.editingTaskId = null;
            form.reset();
        }
        
        modal.style.display = 'block';
    }
    
    openProjectModal(projectId = null) {
        const modal = document.getElementById('projectModal');
        const title = modal.querySelector('h2');
        const form = document.getElementById('projectForm');
        
        if (projectId) {
            // Editing existing project
            title.textContent = 'Edit Project';
            this.editingProjectId = projectId;
            this.populateProjectForm(projectId);
        } else {
            // Creating new project
            title.textContent = 'Add New Project';
            this.editingProjectId = null;
            form.reset();
            document.getElementById('projectColor').value = '#4f46e5';
        }
        
        modal.style.display = 'block';
    }
    
    populateTaskForm(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;
        
        document.getElementById('taskTitle').value = task.title;
        document.getElementById('taskDescription').value = task.description || '';
        document.getElementById('taskDueDate').value = task.dueDate || '';
        document.getElementById('taskPriority').value = task.priority || 'medium';
        document.getElementById('taskProject').value = task.projectId || '';
        document.getElementById('taskLabels').value = task.labels ? task.labels.join(', ') : '';
    }
    
    populateProjectForm(projectId) {
        const project = this.projects.find(p => p.id === projectId);
        if (!project) return;
        
        document.getElementById('projectName').value = project.name;
        document.getElementById('projectColor').value = project.color;
    }
    
    saveTask() {
        const title = document.getElementById('taskTitle').value;
        const description = document.getElementById('taskDescription').value;
        const dueDate = document.getElementById('taskDueDate').value;
        const priority = document.getElementById('taskPriority').value;
        const projectId = document.getElementById('taskProject').value;
        const labels = document.getElementById('taskLabels').value.split(',').map(l => l.trim()).filter(l => l);
        
        if (!title) {
            this.showNotification('Task title is required', 'error');
            return;
        }
        
        if (this.editingTaskId) {
            // Update existing task
            const taskIndex = this.tasks.findIndex(t => t.id === this.editingTaskId);
            if (taskIndex !== -1) {
                this.tasks[taskIndex] = {
                    ...this.tasks[taskIndex],
                    title,
                    description,
                    dueDate,
                    priority,
                    projectId: projectId || null,
                    labels,
                    updatedAt: new Date().toISOString()
                };
            }
        } else {
            // Create new task
            const newTask = {
                id: Date.now().toString(),
                title,
                description,
                dueDate,
                priority,
                projectId: projectId || null,
                labels,
                status: 'todo',
                completed: false,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                userId: this.currentUser.id
            };
            
            this.tasks.push(newTask);
        }
        
        this.saveTasks();
        this.renderTasks();
        this.renderKanban();
        this.renderCalendar();
        this.updateDashboard();
        
        document.getElementById('taskModal').style.display = 'none';
        
        this.showNotification(
            this.editingTaskId ? 'Task updated successfully' : 'Task created successfully',
            'success'
        );
        
        this.editingTaskId = null;
    }
    
    deleteTask(taskId) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.tasks = this.tasks.filter(t => t.id !== taskId);
            this.saveTasks();
            this.renderTasks();
            this.renderKanban();
            this.renderCalendar();
            this.updateDashboard();
            
            this.showNotification('Task deleted successfully', 'success');
        }
    }
    
    deleteProject(projectId) {
        if (confirm('Are you sure you want to delete this project? All tasks in this project will be moved to "No Project".')) {
            // Remove project reference from tasks
            this.tasks.forEach(task => {
                if (task.projectId === projectId) {
                    task.projectId = null;
                }
            });
            
            // Delete the project
            this.projects = this.projects.filter(p => p.id !== projectId);
            this.saveProjects();
            this.saveTasks();
            this.loadProjects();
            this.renderTasks();
            this.renderKanban();
            this.updateDashboard();
            
            this.showNotification('Project deleted successfully', 'success');
        }
    }
    
    toggleTaskCompletion(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            task.status = task.completed ? 'done' : 'todo';
            task.updatedAt = new Date().toISOString();
            
            this.saveTasks();
            this.renderTasks();
            this.renderKanban();
            this.updateDashboard();
            
            // Add animation to completed task
            const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
            if (taskElement) {
                taskElement.classList.add('task-completed');
                setTimeout(() => {
                    taskElement.classList.remove('task-completed');
                }, 500);
            }
            
            this.showNotification(
                task.completed ? 'Task marked as completed!' : 'Task marked as incomplete',
                'success'
            );
        }
    }
    
    filterTasks(filter) {
        const tasksList = document.getElementById('tasksList');
        const taskItems = tasksList.querySelectorAll('.task-item');
        
        taskItems.forEach(item => {
            const taskId = item.getAttribute('data-task-id');
            const task = this.tasks.find(t => t.id === taskId);
            
            let show = true;
            
            if (filter === 'completed' && !task.completed) {
                show = false;
            } else if (filter === 'pending' && task.completed) {
                show = false;
            } else if (filter === 'overdue') {
                const today = new Date();
                const dueDate = task.dueDate ? new Date(task.dueDate) : null;
                if (!dueDate || dueDate >= today || task.completed) {
                    show = false;
                }
            }
            
            item.style.display = show ? 'flex' : 'none';
        });
    }
    
    saveProject() {
        const name = document.getElementById('projectName').value;
        const color = document.getElementById('projectColor').value;
        
        if (!name) {
            this.showNotification('Project name is required', 'error');
            return;
        }
        
        if (this.editingProjectId) {
            // Update existing project
            const projectIndex = this.projects.findIndex(p => p.id === this.editingProjectId);
            if (projectIndex !== -1) {
                this.projects[projectIndex] = {
                    ...this.projects[projectIndex],
                    name,
                    color,
                    updatedAt: new Date().toISOString()
                };
            }
        } else {
            // Create new project
            const newProject = {
                id: Date.now().toString(),
                name,
                color,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                userId: this.currentUser.id
            };
            
            this.projects.push(newProject);
        }
        
        this.saveProjects();
        this.loadProjects();
        
        document.getElementById('projectModal').style.display = 'none';
        document.getElementById('projectForm').reset();
        
        this.showNotification(
            this.editingProjectId ? 'Project updated successfully' : 'Project created successfully',
            'success'
        );
        
        this.editingProjectId = null;
    }
    
    loadProjects() {
        const projectsList = document.getElementById('projectsList');
        const projectSelect = document.getElementById('taskProject');
        
        // Clear existing options except the first one
        projectsList.innerHTML = '';
        while (projectSelect.children.length > 1) {
            projectSelect.removeChild(projectSelect.lastChild);
        }
        
        this.projects.forEach(project => {
            // Add to sidebar
            const projectItem = document.createElement('li');
            projectItem.className = 'project-item';
            projectItem.innerHTML = `
                <div class="project-color" style="background-color: ${project.color}"></div>
                <span class="project-name">${project.name}</span>
                <div class="project-actions">
                    <button class="task-action-btn" onclick="app.openProjectModal('${project.id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="task-action-btn" onclick="app.deleteProject('${project.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            projectsList.appendChild(projectItem);
            
            // Add to task form dropdown
            const option = document.createElement('option');
            option.value = project.id;
            option.textContent = project.name;
            projectSelect.appendChild(option);
        });
    }
    
    loadTasks() {
        this.renderTasks();
        this.renderKanban();
        this.updateDashboard();
    }
    
    renderTasks() {
        const tasksList = document.getElementById('tasksList');
        const recentTasksList = document.getElementById('recentTasksList');
        
        tasksList.innerHTML = '';
        recentTasksList.innerHTML = '';
        
        const userTasks = this.tasks.filter(task => task.userId === this.currentUser.id);
        const sortedTasks = userTasks.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        
        // Recent tasks (last 5)
        const recentTasks = sortedTasks.slice(0, 5);
        
        recentTasks.forEach(task => {
            const taskElement = this.createTaskElement(task, true);
            recentTasksList.appendChild(taskElement);
        });
        
        // All tasks
        sortedTasks.forEach(task => {
            const taskElement = this.createTaskElement(task);
            tasksList.appendChild(taskElement);
        });
    }
    
    createTaskElement(task, isCompact = false) {
        const dueDate = task.dueDate ? new Date(task.dueDate) : null;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        let dueText = '';
        let dueClass = '';
        
        if (dueDate) {
            dueDate.setHours(0, 0, 0, 0);
            const diffTime = dueDate.getTime() - today.getTime();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            
            if (diffDays === 0) {
                dueText = 'Today';
            } else if (diffDays === 1) {
                dueText = 'Tomorrow';
            } else if (diffDays === -1) {
                dueText = 'Yesterday';
                dueClass = 'overdue';
            } else if (diffDays < 0) {
                dueText = `${Math.abs(diffDays)} days ago`;
                dueClass = 'overdue';
            } else {
                dueText = `In ${diffDays} days`;
            }
        }
        
        const project = task.projectId ? this.projects.find(p => p.id === task.projectId) : null;
        
        const taskElement = document.createElement('div');
        taskElement.className = `task-item ${task.priority} ${isCompact ? 'compact' : ''}`;
        taskElement.setAttribute('data-task-id', task.id);
        
        taskElement.innerHTML = `
            <div class="task-checkbox ${task.completed ? 'checked' : ''}" onclick="app.toggleTaskCompletion('${task.id}')">
                ${task.completed ? '<i class="fas fa-check"></i>' : ''}
            </div>
            <div class="task-content">
                <div class="task-title">${task.title}</div>
                ${!isCompact ? `
                <div class="task-meta">
                    ${project ? `<span class="task-project" style="color: ${project.color}">${project.name}</span>` : ''}
                    ${dueDate ? `<span class="task-due ${dueClass}"><i class="far fa-calendar"></i> ${dueText}</span>` : ''}
                    <span class="task-priority ${task.priority}">${task.priority}</span>
                </div>
                ` : ''}
            </div>
            <div class="task-actions">
                <button class="task-action-btn" onclick="app.openTaskModal('${task.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="task-action-btn" onclick="app.deleteTask('${task.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        return taskElement;
    }
    
    renderKanban() {
        const columns = {
            todo: document.querySelector('[data-status="todo"]'),
            inprogress: document.querySelector('[data-status="inprogress"]'),
            done: document.querySelector('[data-status="done"]')
        };
        
        // Clear columns
        Object.values(columns).forEach(column => {
            column.innerHTML = '';
        });
        
        // Count tasks per column
        const counts = { todo: 0, inprogress: 0, done: 0 };
        
        this.tasks.forEach(task => {
            if (task.userId !== this.currentUser.id) return;
            
            counts[task.status]++;
            
            const kanbanTask = document.createElement('div');
            kanbanTask.className = 'kanban-task';
            kanbanTask.setAttribute('draggable', 'true');
            kanbanTask.setAttribute('data-task-id', task.id);
            
            const dueDate = task.dueDate ? new Date(task.dueDate) : null;
            let dueText = '';
            
            if (dueDate) {
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                dueDate.setHours(0, 0, 0, 0);
                
                const diffTime = dueDate.getTime() - today.getTime();
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                
                if (diffDays === 0) dueText = 'Today';
                else if (diffDays === 1) dueText = 'Tomorrow';
                else if (diffDays < 0) dueText = 'Overdue';
                else dueText = `Due in ${diffDays} days`;
            }
            
            kanbanTask.innerHTML = `
                <h4>${task.title}</h4>
                ${task.description ? `<p>${task.description}</p>` : ''}
                <div class="task-meta">
                    ${dueDate ? `<span class="task-due"><i class="far fa-calendar"></i> ${dueText}</span>` : ''}
                </div>
            `;
            
            columns[task.status].appendChild(kanbanTask);
        });
        
        // Update counts
        document.querySelectorAll('.task-count').forEach((el, index) => {
            const status = Object.keys(counts)[index];
            el.textContent = counts[status];
        });
    }
    
    renderCalendar() {
        const calendarGrid = document.getElementById('calendarGrid');
        const currentMonthEl = document.getElementById('currentMonth');
        
        // Set current month text
        const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'];
        
        currentMonthEl.textContent = `${monthNames[this.currentDate.getMonth()]} ${this.currentDate.getFullYear()}`;
        
        // Clear calendar
        calendarGrid.innerHTML = '';
        
        // Get first day of month and last day of month
        const firstDay = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth(), 1);
        const lastDay = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + 1, 0);
        
        // Get day of week for first day (0 = Sunday, 6 = Saturday)
        let firstDayOfWeek = firstDay.getDay();
        
        // Get number of days in previous month
        const prevMonthLastDay = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth(), 0).getDate();
        
        // Create calendar days
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        // Previous month days
        for (let i = firstDayOfWeek - 1; i >= 0; i--) {
            const day = document.createElement('div');
            day.className = 'calendar-day other-month';
            day.innerHTML = `<div class="day-number">${prevMonthLastDay - i}</div>`;
            calendarGrid.appendChild(day);
        }
        
        // Current month days
        for (let i = 1; i <= lastDay.getDate(); i++) {
            const dayDate = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth(), i);
            dayDate.setHours(0, 0, 0, 0);
            
            const day = document.createElement('div');
            day.className = 'calendar-day';
            
            if (dayDate.getTime() === today.getTime()) {
                day.classList.add('today');
            }
            
            day.innerHTML = `<div class="day-number">${i}</div>`;
            
            // Add tasks for this day
            const dayTasks = this.tasks.filter(task => {
                if (task.userId !== this.currentUser.id) return false;
                
                if (!task.dueDate) return false;
                
                const taskDueDate = new Date(task.dueDate);
                taskDueDate.setHours(0, 0, 0, 0);
                
                return taskDueDate.getTime() === dayDate.getTime();
            });
            
            dayTasks.forEach(task => {
                const taskEl = document.createElement('div');
                taskEl.className = 'calendar-task';
                taskEl.textContent = task.title;
                taskEl.title = task.title;
                taskEl.addEventListener('click', () => {
                    this.openTaskModal(task.id);
                });
                
                day.appendChild(taskEl);
            });
            
            calendarGrid.appendChild(day);
        }
        
        // Next month days
        const totalCells = 42; // 6 rows x 7 days
        const daysSoFar = firstDayOfWeek + lastDay.getDate();
        const nextMonthDays = totalCells - daysSoFar;
        
        for (let i = 1; i <= nextMonthDays; i++) {
            const day = document.createElement('div');
            day.className = 'calendar-day other-month';
            day.innerHTML = `<div class="day-number">${i}</div>`;
            calendarGrid.appendChild(day);
        }
    }
    
    updateDashboard() {
        const userTasks = this.tasks.filter(task => task.userId === this.currentUser.id);
        
        const completedTasks = userTasks.filter(task => task.completed).length;
        const pendingTasks = userTasks.filter(task => !task.completed).length;
        
        // Calculate overdue tasks
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const overdueTasks = userTasks.filter(task => {
            if (task.completed) return false;
            
            if (!task.dueDate) return false;
            
            const dueDate = new Date(task.dueDate);
            dueDate.setHours(0, 0, 0, 0);
            
            return dueDate < today;
        }).length;
        
        // Update stats
        document.querySelector('.stat-card:nth-child(1) .stat-value').textContent = completedTasks;
        document.querySelector('.stat-card:nth-child(2) .stat-value').textContent = pendingTasks;
        document.querySelector('.stat-card:nth-child(3) .stat-value').textContent = overdueTasks;
        
        // Calculate streak (simplified)
        // In a real app, this would track actual completion history
        const completedToday = userTasks.filter(task => {
            if (!task.completed) return false;
            const completedDate = new Date(task.updatedAt);
            completedDate.setHours(0, 0, 0, 0);
            return completedDate.getTime() === today.getTime();
        }).length;
        
        const streak = completedToday > 0 ? 5 : 0; // Simplified for demo
        document.querySelector('.stat-card:nth-child(4) .stat-value').textContent = `${streak} days`;
        
        // Update charts
        this.renderProductivityChart();
        this.renderPriorityChart();
    }
    
    renderProductivityChart() {
        const chartContainer = document.querySelector('.chart-placeholder');
        chartContainer.innerHTML = '';
        
        // Create canvas for chart
        const canvas = document.createElement('canvas');
        canvas.id = 'productivityChart';
        canvas.width = 600;
        canvas.height = 300;
        chartContainer.appendChild(canvas);
        
        // Get completion data for the last 7 days
        const completionData = this.getWeeklyCompletionData();
        
        // Draw chart using Canvas API
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        const padding = 40;
        const chartWidth = width - 2 * padding;
        const chartHeight = height - 2 * padding;
        
        // Clear canvas
        ctx.clearRect(0, 0, width, height);
        
        // Draw axes
        ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-muted');
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padding, padding);
        ctx.lineTo(padding, height - padding);
        ctx.lineTo(width - padding, height - padding);
        ctx.stroke();
        
        // Draw grid lines and labels
        const maxValue = Math.max(...completionData.map(d => d.completed), 5);
        const yStep = chartHeight / maxValue;
        const xStep = chartWidth / (completionData.length - 1);
        
        // Y-axis labels
        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-secondary');
        ctx.font = '12px Arial';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        
        for (let i = 0; i <= maxValue; i += Math.ceil(maxValue / 5)) {
            const y = height - padding - i * yStep;
            ctx.fillText(i, padding - 5, y);
            
            // Grid line
            ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--border-color');
            ctx.setLineDash([5, 3]);
            ctx.beginPath();
            ctx.moveTo(padding, y);
            ctx.lineTo(width - padding, y);
            ctx.stroke();
            ctx.setLineDash([]);
        }
        
        // X-axis labels (days)
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        completionData.forEach((day, i) => {
            const x = padding + i * xStep;
            ctx.fillText(day.label, x, height - padding + 10);
        });
        
        // Draw line
        ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--primary-color');
        ctx.lineWidth = 3;
        ctx.beginPath();
        
        completionData.forEach((day, i) => {
            const x = padding + i * xStep;
            const y = height - padding - day.completed * yStep;
            
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });
        
        ctx.stroke();
        
        // Draw points
        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--primary-color');
        completionData.forEach((day, i) => {
            const x = padding + i * xStep;
            const y = height - padding - day.completed * yStep;
            
            ctx.beginPath();
            ctx.arc(x, y, 5, 0, 2 * Math.PI);
            ctx.fill();
        });
        
        // Add chart title
        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-primary');
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Tasks Completed This Week', width / 2, 20);
    }
    
    renderPriorityChart() {
        // Create a second chart for priority distribution
        const priorityChartContainer = document.createElement('div');
        priorityChartContainer.className = 'priority-chart';
        priorityChartContainer.innerHTML = '<h3>Tasks by Priority</h3><canvas id="priorityChart" width="300" height="200"></canvas>';
        
        const chartContainer = document.querySelector('.chart-container');
        chartContainer.appendChild(priorityChartContainer);
        
        const userTasks = this.tasks.filter(task => task.userId === this.currentUser.id);
        const priorityCounts = {
            high: userTasks.filter(task => task.priority === 'high').length,
            medium: userTasks.filter(task => task.priority === 'medium').length,
            low: userTasks.filter(task => task.priority === 'low').length
        };
        
        const canvas = document.getElementById('priorityChart');
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(width, height) / 2 - 10;
        
        const total = Object.values(priorityCounts).reduce((sum, count) => sum + count, 0);
        if (total === 0) return;
        
        const colors = {
            high: getComputedStyle(document.documentElement).getPropertyValue('--danger-color'),
            medium: getComputedStyle(document.documentElement).getPropertyValue('--warning-color'),
            low: getComputedStyle(document.documentElement).getPropertyValue('--success-color')
        };
        
        let startAngle = 0;
        
        // Draw pie chart
        Object.entries(priorityCounts).forEach(([priority, count]) => {
            if (count === 0) return;
            
            const sliceAngle = (count / total) * 2 * Math.PI;
            
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
            ctx.closePath();
            
            ctx.fillStyle = colors[priority];
            ctx.fill();
            
            // Draw label
            const labelAngle = startAngle + sliceAngle / 2;
            const labelX = centerX + (radius / 2) * Math.cos(labelAngle);
            const labelY = centerY + (radius / 2) * Math.sin(labelAngle);
            
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 12px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(`${Math.round((count / total) * 100)}%`, labelX, labelY);
            
            startAngle += sliceAngle;
        });
        
        // Add legend
        const legend = document.createElement('div');
        legend.className = 'chart-legend';
        legend.innerHTML = `
            <div><span style="color: ${colors.high}">■</span> High Priority: ${priorityCounts.high}</div>
            <div><span style="color: ${colors.medium}">■</span> Medium Priority: ${priorityCounts.medium}</div>
            <div><span style="color: ${colors.low}">■</span> Low Priority: ${priorityCounts.low}</div>
        `;
        priorityChartContainer.appendChild(legend);
    }
    
    getWeeklyCompletionData() {
        const userTasks = this.tasks.filter(task => task.userId === this.currentUser.id);
        const completedTasks = userTasks.filter(task => task.completed);
        
        // Get dates for the last 7 days
        const dates = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            date.setHours(0, 0, 0, 0);
            dates.push(date);
        }
        
        // Count completions for each day
        return dates.map(date => {
            const completions = completedTasks.filter(task => {
                const completedDate = new Date(task.updatedAt);
                completedDate.setHours(0, 0, 0, 0);
                return completedDate.getTime() === date.getTime();
            }).length;
            
            // Format label (e.g., "Mon", "Tue")
            const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
            const label = dayNames[date.getDay()];
            
            return {
                date,
                label,
                completed: completions
            };
        });
    }
    
    setupDragAndDrop() {
        const kanbanColumns = document.querySelectorAll('.kanban-column');
        
        kanbanColumns.forEach(column => {
            column.addEventListener('dragover', (e) => {
                e.preventDefault();
            });
            
            column.addEventListener('drop', (e) => {
                e.preventDefault();
                const taskId = e.dataTransfer.getData('text/plain');
                const newStatus = column.querySelector('.column-content').getAttribute('data-status');
                
                this.moveTaskToStatus(taskId, newStatus);
            });
        });
        
        // Add dragstart event to tasks (delegated)
        document.addEventListener('dragstart', (e) => {
            if (e.target.classList.contains('kanban-task')) {
                e.dataTransfer.setData('text/plain', e.target.getAttribute('data-task-id'));
            }
        });
    }
    
    moveTaskToStatus(taskId, newStatus) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.status = newStatus;
            task.completed = newStatus === 'done';
            task.updatedAt = new Date().toISOString();
            
            this.saveTasks();
            this.renderKanban();
            this.renderTasks();
            this.updateDashboard();
            
            this.showNotification(`Task moved to ${newStatus}`, 'success');
        }
    }
    
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-message">${message}</span>
                <button class="notification-close">&times;</button>
            </div>
        `;
        
        // Add styles if not already added
        if (!document.querySelector('#notification-styles')) {
            const styles = document.createElement('style');
            styles.id = 'notification-styles';
            styles.textContent = `
                .notification {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    z-index: 10000;
                    min-width: 300px;
                    background: var(--card-color);
                    border-radius: var(--border-radius);
                    box-shadow: var(--shadow);
                    transform: translateX(400px);
                    transition: transform 0.3s ease;
                }
                
                .notification.show {
                    transform: translateX(0);
                }
                
                .notification-content {
                    padding: 15px 20px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                
                .notification-message {
                    flex-grow: 1;
                }
                
                .notification-close {
                    background: none;
                    border: none;
                    font-size: 20px;
                    cursor: pointer;
                    color: var(--text-muted);
                }
                
                .notification.success {
                    border-left: 4px solid var(--success-color);
                }
                
                .notification.error {
                    border-left: 4px solid var(--danger-color);
                }
                
                .notification.info {
                    border-left: 4px solid var(--primary-color);
                }
            `;
            document.head.appendChild(styles);
        }
        
        document.body.appendChild(notification);
        
        // Show notification
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);
        
        // Close button
        notification.querySelector('.notification-close').addEventListener('click', () => {
            notification.classList.remove('show');
            setTimeout(() => {
                notification.remove();
            }, 300);
        });
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.classList.remove('show');
                setTimeout(() => {
                    notification.remove();
                }, 300);
            }
        }, 5000);
    }
    
    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }
    
    saveProjects() {
        localStorage.setItem('projects', JSON.stringify(this.projects));
    }
}

// Initialize the application
const app = new TaskManager();

// Add some sample data for demo purposes
if (!localStorage.getItem('tasks')) {
    const sampleTasks = [
        {
            id: '1',
            title: 'Complete project proposal',
            description: 'Finish the proposal document and send to client',
            dueDate: '2023-10-15',
            priority: 'high',
            status: 'todo',
            completed: false,
            createdAt: new Date('2023-09-20').toISOString(),
            updatedAt: new Date('2023-09-20').toISOString(),
            userId: 1
        },
        {
            id: '2',
            title: 'Team meeting preparation',
            description: 'Prepare agenda and materials for weekly team meeting',
            dueDate: '2023-09-28',
            priority: 'medium',
            status: 'inprogress',
            completed: false,
            createdAt: new Date('2023-09-22').toISOString(),
            updatedAt: new Date('2023-09-22').toISOString(),
            userId: 1
        },
        {
            id: '3',
            title: 'Update website content',
            description: 'Add new blog posts and update product pages',
            dueDate: '2023-09-25',
            priority: 'medium',
            status: 'done',
            completed: true,
            createdAt: new Date('2023-09-18').toISOString(),
            updatedAt: new Date('2023-09-23').toISOString(),
            userId: 1
        },
        {
            id: '4',
            title: 'Research new technologies',
            description: 'Look into emerging frameworks and tools',
            dueDate: '2023-10-05',
            priority: 'low',
            status: 'todo',
            completed: false,
            createdAt: new Date('2023-09-24').toISOString(),
            updatedAt: new Date('2023-09-24').toISOString(),
            userId: 1
        },
        {
            id: '5',
            title: 'Design user interface mockups',
            description: 'Create wireframes and mockups for the new feature',
            dueDate: '2023-09-30',
            priority: 'medium',
            status: 'todo',
            completed: false,
            createdAt: new Date('2023-09-25').toISOString(),
            updatedAt: new Date('2023-09-25').toISOString(),
            userId: 1
        },
        {
            id: '6',
            title: 'Fix critical bug in login system',
            description: 'Address security vulnerability in authentication',
            dueDate: '2023-09-26',
            priority: 'high',
            status: 'inprogress',
            completed: false,
            createdAt: new Date('2023-09-23').toISOString(),
            updatedAt: new Date('2023-09-23').toISOString(),
            userId: 1
        }
    ];
    
    localStorage.setItem('tasks', JSON.stringify(sampleTasks));
}

if (!localStorage.getItem('projects')) {
    const sampleProjects = [
        {
            id: '1',
            name: 'Website Redesign',
            color: '#4f46e5',
            createdAt: new Date('2023-09-01').toISOString(),
            updatedAt: new Date('2023-09-01').toISOString(),
            userId: 1
        },
        {
            id: '2',
            name: 'Marketing Campaign',
            color: '#10b981',
            createdAt: new Date('2023-09-10').toISOString(),
            updatedAt: new Date('2023-09-10').toISOString(),
            userId: 1
        },
        {
            id: '3',
            name: 'Product Launch',
            color: '#f59e0b',
            createdAt: new Date('2023-09-15').toISOString(),
            updatedAt: new Date('2023-09-15').toISOString(),
            userId: 1
        }
    ];
    
    localStorage.setItem('projects', JSON.stringify(sampleProjects));
}

// Register service worker for PWA functionality
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/service-worker.js')
            .then((registration) => {
                console.log('SW registered: ', registration);
            })
            .catch((registrationError) => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}