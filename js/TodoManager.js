/**
 * ToDoリスト管理クラス
 */
class TodoManager {
    constructor(calendar) {
        this.calendar = calendar;
        this.todos = JSON.parse(localStorage.getItem('todos')) || {};
        this.initializeElements();
    }
    
    initializeElements() {
        this.todoInput = document.getElementById('todoInput');
        this.todoDate = document.getElementById('todoDate');
        this.addTodoBtn = document.getElementById('addTodoBtn');
        this.todoList = document.getElementById('todoList');
    }
    
    bindEvents() {
        this.addTodoBtn.addEventListener('click', () => this.addTodo());
        this.todoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addTodo();
            }
        });
    }
    
    /**
     * ToDoの追加
     */
    addTodo() {
        const todoText = this.todoInput.value.trim();
        const dueDate = this.todoDate.value;
        
        if (!todoText) {
            alert('ToDo内容を入力してください');
            return;
        }
        
        if (!dueDate) {
            alert('期限を選択してください');
            return;
        }
        
        const todoId = Date.now().toString();
        const todo = {
            id: todoId,
            text: todoText,
            dueDate: dueDate,
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        if (!this.todos[dueDate]) {
            this.todos[dueDate] = [];
        }
        
        this.todos[dueDate].push(todo);
        this.saveTodos();
        
        // 通知をスケジュール
        if (this.calendar.notificationManager && dueDate) {
            this.calendar.notificationManager.scheduleTodoNotification({
                ...todo,
                dueDate: dueDate
            });
        }
        
        this.renderTodos();
        this.calendar.render(); // カレンダーを更新
        
        // フォームをクリア
        this.todoInput.value = '';
        this.todoDate.value = '';
    }
    
    /**
     * ToDoの完了/未完了切替
     */
    toggleTodoCompletion(todoId, dueDate) {
        const todoList = this.todos[dueDate];
        if (!todoList) return;
        
        const todo = todoList.find(t => t.id === todoId);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveTodos();
            this.renderTodos();
            this.calendar.render(); // カレンダーを更新
        }
    }
    
    /**
     * ToDoの削除
     */
    deleteTodo(todoId, dueDate) {
        if (!confirm('このToDoを削除しますか？')) return;
        
        const todoList = this.todos[dueDate];
        if (!todoList) return;
        
        const index = todoList.findIndex(t => t.id === todoId);
        if (index !== -1) {
            todoList.splice(index, 1);
            
            // 空になった日付は削除
            if (todoList.length === 0) {
                delete this.todos[dueDate];
            }
            
            this.saveTodos();
            this.renderTodos();
            this.calendar.render(); // カレンダーを更新
        }
    }
    
    /**
     * ToDoの保存
     */
    saveTodos() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }
    
    /**
     * ToDoリストの表示
     */
    renderTodos() {
        if (!this.todoList) return;
        
        this.todoList.innerHTML = '';
        
        const today = Utils.dateToString(new Date());
        const allTodos = [];
        
        // すべてのToDoを日付順にソート
        Object.keys(this.todos).sort().forEach(date => {
            this.todos[date].forEach(todo => {
                allTodos.push({ ...todo, dueDate: date });
            });
        });
        
        if (allTodos.length === 0) {
            this.todoList.innerHTML = '<div style="text-align: center; color: #7f8c8d; padding: 20px;">ToDoがありません</div>';
            return;
        }
        
        allTodos.forEach(todo => {
            const todoItem = this.createTodoElement(todo, true);
            this.todoList.appendChild(todoItem);
        });
    }
    
    /**
     * ToDo要素の作成
     */
    createTodoElement(todo, showDelete = false) {
        const todoItem = document.createElement('div');
        todoItem.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        
        const today = Utils.dateToString(new Date());
        const isOverdue = todo.dueDate < today && !todo.completed;
        
        todoItem.innerHTML = `
            <div class="todo-checkbox ${todo.completed ? 'checked' : ''}" 
                 onclick="window.calendar.todoManager.toggleTodoCompletion('${todo.id}', '${todo.dueDate}')"></div>
            <div class="todo-content">
                <div class="todo-title ${todo.completed ? 'completed' : ''}">${todo.text}</div>
                <div class="todo-date ${isOverdue ? 'overdue' : ''}">${Utils.formatDateForDisplay(todo.dueDate)}</div>
            </div>
            ${showDelete ? `<button class="todo-delete" onclick="window.calendar.todoManager.deleteTodo('${todo.id}', '${todo.dueDate}')">削除</button>` : ''}
        `;
        
        return todoItem;
    }
    
    /**
     * 指定された日付のToDoを取得
     */
    getTodosForDate(dateStr) {
        return this.todos[dateStr] || [];
    }
    
    /**
     * ToDoがある日付かどうかチェック
     */
    hasTodoForDate(dateStr) {
        return this.todos[dateStr] && this.todos[dateStr].length > 0;
    }
}