document.addEventListener('DOMContentLoaded', () => {
    const todoForm = document.getElementById('todo-form');
    const todoInput = document.getElementById('todo-input');
    const todoList = document.getElementById('todo-list');
    const filterBtns = document.querySelectorAll('.filter-btn');

    let todos = JSON.parse(localStorage.getItem('todos')) || [];
    let currentFilter = 'all'; // 'all', 'active', 'completed'

    // Save to local storage
    const saveTodos = () => {
        localStorage.setItem('todos', JSON.stringify(todos));
    };

    // Utility to prevent XSS
    const escapeHTML = (str) => {
        const div = document.createElement('div');
        div.innerText = str;
        return div.innerHTML;
    };

    // Render the list
    const renderTodos = () => {
        todoList.innerHTML = '';
        
        let filteredTodos = todos;
        if (currentFilter === 'active') {
            filteredTodos = todos.filter(todo => !todo.completed);
        } else if (currentFilter === 'completed') {
            filteredTodos = todos.filter(todo => todo.completed);
        }

        if (todos.length === 0) {
            todoList.innerHTML = `<div class="empty-state">Your beautiful day awaits. Add your first task!</div>`;
            return;
        } else if (filteredTodos.length === 0) {
            todoList.innerHTML = `<div class="empty-state">No ${currentFilter} tasks found.</div>`;
            return;
        }

        filteredTodos.forEach((todo, index) => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            li.style.animationDelay = `${index * 0.05}s`;

            li.innerHTML = `
                <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''} data-id="${todo.id}" aria-label="Mark completed">
                <span class="todo-text">${escapeHTML(todo.text)}</span>
                <button class="delete-btn" aria-label="Delete" data-id="${todo.id}">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M19 7L18.1327 19.1425C18.0579 20.1891 17.187 21 16.1378 21H7.86224C6.81296 21 5.94208 20.1891 5.86732 19.1425L5 7M10 11V17M14 11V17M15 7V4C15 3.44772 14.5523 3 14 3H10C9.44772 3 9 3.44772 9 4V7M4 7H20" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </button>
            `;
            todoList.appendChild(li);
        });
    };

    // Add new todo
    todoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = todoInput.value.trim();
        if (text) {
            const newTodo = {
                id: Date.now().toString(),
                text,
                completed: false
            };
            todos.unshift(newTodo); // Add to beginning of array
            saveTodos();
            
            if (currentFilter === 'completed') {
                document.querySelector('[data-filter="all"]').click();
            } else {
                renderTodos();
            }
            todoInput.value = '';
        }
    });

    // Toggle and Delete delegation
    todoList.addEventListener('click', (e) => {
        // Toggle completed
        if (e.target.classList.contains('todo-checkbox')) {
            const id = e.target.getAttribute('data-id');
            const todo = todos.find(t => t.id === id);
            if (todo) {
                todo.completed = e.target.checked;
                saveTodos();
                
                const li = e.target.closest('.todo-item');
                li.classList.toggle('completed');
                
                if (currentFilter !== 'all') {
                    setTimeout(() => renderTodos(), 300);
                }
            }
        }

        // Delete item
        const deleteBtn = e.target.closest('.delete-btn');
        if (deleteBtn) {
            const id = deleteBtn.getAttribute('data-id');
            const li = deleteBtn.closest('.todo-item');
            
            li.classList.add('fadeOut');
            
            setTimeout(() => {
                todos = todos.filter(t => t.id !== id);
                saveTodos();
                renderTodos();
            }, 300);
        }
    });

    // Filter functionality
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.getAttribute('data-filter');
            renderTodos();
        });
    });

    // Initial render
    renderTodos();
});
