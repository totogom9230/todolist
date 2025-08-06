class TodoApp {
    constructor() {
        this.todos = this.loadTodos();
        this.currentView = 'list';
        this.currentDate = new Date();
        this.editingTodo = null;
        
        this.initializeElements();
        this.bindEvents();
        this.renderCurrentView();
        this.setTodayAsDefault();
        
        // 페이지 로드 시 모달이 확실히 닫혀있도록 보장
        this.closeModal();
    }

    initializeElements() {
        // 뷰 전환 버튼
        this.listViewBtn = document.getElementById('listViewBtn');
        this.calendarViewBtn = document.getElementById('calendarViewBtn');
        
        // 뷰 컨테이너
        this.listView = document.getElementById('listView');
        this.calendarView = document.getElementById('calendarView');
        
        // 할 일 추가 폼
        this.todoInput = document.getElementById('todoInput');
        this.todoDate = document.getElementById('todoDate');
        this.addBtn = document.getElementById('addBtn');
        
        // 리스트 뷰 요소
        this.todoList = document.getElementById('todoList');
        this.filterBtns = document.querySelectorAll('.filter-btn');
        
        // 달력 뷰 요소
        this.calendar = document.getElementById('calendar');
        this.currentMonthEl = document.getElementById('currentMonth');
        this.prevMonthBtn = document.getElementById('prevMonth');
        this.nextMonthBtn = document.getElementById('nextMonth');
        
        // 모달 요소
        this.editModal = document.getElementById('editModal');
        this.editInput = document.getElementById('editInput');
        this.editDate = document.getElementById('editDate');
        this.saveEditBtn = document.getElementById('saveEdit');
        this.cancelEditBtn = document.getElementById('cancelEdit');
    }

    bindEvents() {
        // 뷰 전환
        this.listViewBtn.addEventListener('click', () => this.switchView('list'));
        this.calendarViewBtn.addEventListener('click', () => this.switchView('calendar'));
        
        // 할 일 추가
        this.addBtn.addEventListener('click', () => this.addTodo());
        this.todoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTodo();
        });
        
        // 필터 버튼
        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', () => this.setFilter(btn.dataset.filter));
        });
        
        // 달력 네비게이션
        this.prevMonthBtn.addEventListener('click', () => this.previousMonth());
        this.nextMonthBtn.addEventListener('click', () => this.nextMonth());
        
        // 모달 이벤트
        this.saveEditBtn.addEventListener('click', () => this.saveEdit());
        this.cancelEditBtn.addEventListener('click', () => this.closeModal());
        this.editModal.addEventListener('click', (e) => {
            if (e.target === this.editModal) this.closeModal();
        });
        
        // ESC 키로 모달 닫기
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') this.closeModal();
        });
    }

    setTodayAsDefault() {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        const dateString = `${year}-${month}-${day}`;
        this.todoDate.value = dateString;
    }

    // 로컬 스토리지 관리
    loadTodos() {
        const saved = localStorage.getItem('todos');
        return saved ? JSON.parse(saved) : [];
    }

    saveTodos() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }

    // 할 일 CRUD 기능
    addTodo() {
        const text = this.todoInput.value.trim();
        const date = this.todoDate.value;
        
        if (!text) {
            alert('할 일을 입력해주세요!');
            return;
        }
        if (!date) {
            alert('날짜를 선택해주세요!');
            return;
        }
        // 입력값을 수정 모달에 채우고, 새 할 일 추가 모드로 모달 오픈
        this.editingTodo = null;
        this.editInput.value = text;
        this.editDate.value = date;
        this.editModal.classList.remove('hidden');
        this.editInput.focus();
    }

    deleteTodo(id) {
        if (confirm('정말로 삭제하시겠습니까?')) {
            this.todos = this.todos.filter(todo => todo.id !== id);
            this.saveTodos();
            this.renderCurrentView();
            this.showToast('할 일이 삭제되었습니다!', 'warning');
        }
    }

    toggleComplete(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveTodos();
            this.renderCurrentView();
            
            const message = todo.completed ? '할 일을 완료했습니다!' : '할 일을 미완료로 변경했습니다!';
            this.showToast(message, todo.completed ? 'success' : 'info');
        }
    }

    editTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            this.editingTodo = todo;
            this.editInput.value = todo.text;
            this.editDate.value = todo.date;
            this.editModal.classList.remove('hidden');
            this.editInput.focus();
        }
    }

    saveEdit() {
        const newText = this.editInput.value.trim();
        const newDate = this.editDate.value;
        if (!newText) {
            alert('할 일을 입력해주세요!');
            return;
        }
        if (!newDate) {
            alert('날짜를 선택해주세요!');
            return;
        }
        if (!this.editingTodo) {
            // 새 할 일 추가
            const todo = {
                id: Date.now(),
                text: newText,
                date: newDate,
                completed: false,
                createdAt: new Date().toISOString()
            };
            this.todos.push(todo);
            this.saveTodos();
            this.todoInput.value = '';
            this.renderCurrentView();
            this.closeModal();
            this.showToast('할 일이 추가되었습니다!', 'success');
        } else {
            // 기존 할 일 수정
            this.editingTodo.text = newText;
            this.editingTodo.date = newDate;
            this.saveTodos();
            this.closeModal();
            this.renderCurrentView();
            this.showToast('할 일이 수정되었습니다!', 'success');
        }
    }

    closeModal() {
        this.editModal.classList.add('hidden');
        this.editingTodo = null;
    }

    // 뷰 관리
    switchView(view) {
        this.currentView = view;
        
        if (view === 'list') {
            this.listView.classList.remove('hidden');
            this.calendarView.classList.add('hidden');
            this.listViewBtn.classList.add('active');
            this.calendarViewBtn.classList.remove('active');
        } else {
            this.listView.classList.add('hidden');
            this.calendarView.classList.remove('hidden');
            this.listViewBtn.classList.remove('active');
            this.calendarViewBtn.classList.add('active');
        }
        
        this.renderCurrentView();
    }

    renderCurrentView() {
        if (this.currentView === 'list') {
            this.renderList();
        } else {
            this.renderCalendar();
        }
    }

    // 리스트 뷰 렌더링
    renderList(filter = 'all') {
        let filteredTodos = this.todos;
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        const todayString = `${year}-${month}-${day}`;
        
        switch (filter) {
            case 'today':
                filteredTodos = this.todos.filter(todo => todo.date === todayString);
                break;
            case 'upcoming':
                filteredTodos = this.todos.filter(todo => todo.date > todayString);
                break;
        }
        
        // 날짜순으로 정렬 (오래된 것부터)
        filteredTodos.sort((a, b) => new Date(a.date) - new Date(b.date));
        
        this.todoList.innerHTML = '';
        
        if (filteredTodos.length === 0) {
            this.todoList.innerHTML = '<li class="no-todos">할 일이 없습니다.</li>';
            return;
        }

        filteredTodos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            
            const dateObj = new Date(todo.date);
            const formattedDate = dateObj.toLocaleDateString('ko-KR', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                weekday: 'short'
            });
            
            li.innerHTML = `
                <div class="todo-content">
                    <div class="todo-text">${this.escapeHtml(todo.text)}</div>
                    <div class="todo-date">${formattedDate}</div>
                </div>
                <div class="todo-actions">
                    <button class="complete-btn" onclick="app.toggleComplete(${todo.id})">
                        ${todo.completed ? '취소' : '완료'}
                    </button>
                    <button class="edit-btn" onclick="app.editTodo(${todo.id})">수정</button>
                    <button class="delete-btn" onclick="app.deleteTodo(${todo.id})">삭제</button>
                </div>
            `;
            
            this.todoList.appendChild(li);
        });
    }

    setFilter(filter) {
        this.filterBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
        this.renderList(filter);
    }

    // 달력 뷰 렌더링
    renderCalendar() {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        
        // 월 표시 업데이트
        this.currentMonthEl.textContent = `${year}년 ${month + 1}월`;
        
        // 달력 생성
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startDate = new Date(firstDay);
        startDate.setDate(startDate.getDate() - firstDay.getDay());
        
        this.calendar.innerHTML = '';
        
        // 요일 헤더 추가
        const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
        weekdays.forEach(day => {
            const dayEl = document.createElement('div');
            dayEl.className = 'weekday';
            dayEl.textContent = day;
            this.calendar.appendChild(dayEl);
        });
        
        // 달력 날짜 생성 (6주 = 42일)
        const today = new Date();
        const todayYear = today.getFullYear();
        const todayMonth = String(today.getMonth() + 1).padStart(2, '0');
        const todayDay = String(today.getDate()).padStart(2, '0');
        const todayString = `${todayYear}-${todayMonth}-${todayDay}`;
        
        for (let i = 0; i < 42; i++) {
            const cellDate = new Date(startDate);
            cellDate.setDate(startDate.getDate() + i);
            
            const dayEl = document.createElement('div');
            dayEl.className = 'calendar-day';
            
            const isCurrentMonth = cellDate.getMonth() === month;
            const cellYear = cellDate.getFullYear();
            const cellMonth = String(cellDate.getMonth() + 1).padStart(2, '0');
            const cellDay = String(cellDate.getDate()).padStart(2, '0');
            const dateString = `${cellYear}-${cellMonth}-${cellDay}`;
            const isToday = dateString === todayString;
            
            if (!isCurrentMonth) {
                dayEl.classList.add('other-month');
            }
            
            if (isToday) {
                dayEl.classList.add('today');
            }
            
            // 날짜 번호
            const dayNumber = document.createElement('div');
            dayNumber.className = 'day-number';
            dayNumber.textContent = cellDate.getDate();
            dayEl.appendChild(dayNumber);
            
            // 해당 날짜의 할 일들
            const dayTodos = this.todos.filter(todo => todo.date === dateString);
            
            if (dayTodos.length > 0) {
                const todosContainer = document.createElement('div');
                todosContainer.className = 'day-todos';
                
                dayTodos.forEach(todo => {
                    const todoEl = document.createElement('div');
                    todoEl.className = 'day-todo-item';
                    todoEl.textContent = todo.text;
                    todoEl.title = todo.text;
                    todoEl.addEventListener('click', () => this.editTodo(todo.id));
                    
                    if (todo.completed) {
                        todoEl.style.opacity = '0.6';
                        todoEl.style.textDecoration = 'line-through';
                    }
                    
                    todosContainer.appendChild(todoEl);
                });
                
                dayEl.appendChild(todosContainer);
            }
            
            this.calendar.appendChild(dayEl);
        }
    }

    previousMonth() {
        this.currentDate.setMonth(this.currentDate.getMonth() - 1);
        this.renderCalendar();
    }

    nextMonth() {
        this.currentDate.setMonth(this.currentDate.getMonth() + 1);
        this.renderCalendar();
    }

    // 유틸리티 함수
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    showToast(message, type = 'info') {
        // 간단한 토스트 메시지 (기존 토스트가 있으면 제거)
        const existingToast = document.querySelector('.toast');
        if (existingToast) {
            existingToast.remove();
        }

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? 'var(--success-color)' : 
                        type === 'warning' ? 'var(--warning-color)' : 
                        'var(--secondary-color)'};
            color: ${type === 'success' ? '#2d5a3d' : 
                    type === 'warning' ? '#5a2d2d' : 
                    '#2d4a5a'};
            padding: 15px 20px;
            border-radius: 10px;
            box-shadow: var(--shadow);
            z-index: 1001;
            font-weight: 500;
            animation: slideIn 0.3s ease;
        `;
        
        // CSS 애니메이션 추가
        if (!document.querySelector('#toast-style')) {
            const style = document.createElement('style');
            style.id = 'toast-style';
            style.textContent = `
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slideOut {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(100%); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
        
        document.body.appendChild(toast);
        
        // 3초 후 자동 제거
        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
}

// CSS 추가 스타일
const additionalStyle = document.createElement('style');
additionalStyle.textContent = `
    .no-todos {
        text-align: center;
        color: #999;
        font-style: italic;
        padding: 40px;
        background: #f9f9f9;
        border-radius: 15px;
        border: 2px dashed #ddd;
    }
`;
document.head.appendChild(additionalStyle);

// 애플리케이션 초기화
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new TodoApp();
});