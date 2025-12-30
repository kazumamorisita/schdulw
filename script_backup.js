class Calendar {
    constructor() {
        this.currentDate = new Date();
        this.selectedDate = null;
        this.schedules = JSON.parse(localStorage.getItem('schedules')) || {};
        this.jobLabels = JSON.parse(localStorage.getItem('jobLabels')) || {};
        this.todos = JSON.parse(localStorage.getItem('todos')) || {};
        
        this.initializeElements();
        this.bindEvents();
        this.render();
    }
    
    // 日付をYYYY-MM-DD形式の文字列に変換（タイムゾーンの影響を受けない）
    dateToString(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }
    
    // YYYY-MM-DD形式の文字列を日付オブジェクトに変換
    stringToDate(dateStr) {
        const [year, month, day] = dateStr.split('-').map(Number);
        return new Date(year, month - 1, day);
    }
    
    initializeElements() {
        this.calendarDays = document.getElementById('calendarDays');
        this.currentMonthElement = document.getElementById('currentMonth');
        this.prevMonthBtn = document.getElementById('prevMonth');
        this.nextMonthBtn = document.getElementById('nextMonth');
        this.selectedDateElement = document.getElementById('selectedDate');
        this.scheduleList = document.getElementById('scheduleList');
        this.scheduleInput = document.getElementById('scheduleInput');
        this.addScheduleBtn = document.getElementById('addSchedule');
        
        // バーチカルビュー要素
        this.listViewBtn = document.getElementById('listView');
        this.verticalViewBtn = document.getElementById('verticalView');
        this.listViewPanel = document.getElementById('listViewPanel');
        this.verticalViewPanel = document.getElementById('verticalViewPanel');
        this.timeSlots = document.getElementById('timeSlots');
        this.startHour = document.getElementById('startHour');
        this.startMinute = document.getElementById('startMinute');
        this.endHour = document.getElementById('endHour');
        this.endMinute = document.getElementById('endMinute');
        this.timeScheduleInput = document.getElementById('timeScheduleInput');
        this.addTimeScheduleBtn = document.getElementById('addTimeSchedule');
        
        // メモと画像機能の要素
        this.memoInput = document.getElementById('memoInput');
        this.imageInput = document.getElementById('imageInput');
        this.addImageBtn = document.getElementById('addImageBtn');
        this.imagePreview = document.getElementById('imagePreview');
        
        // バイトラベル機能の要素
        this.jobLabelSelect = document.getElementById('jobLabelSelect');
        this.manageLabelsBtn = document.getElementById('manageLabelsBtn');
        this.jobLabelModal = document.getElementById('jobLabelModal');
        this.closeLabelBtn = document.querySelector('.close-label');
        this.labelName = document.getElementById('labelName');
        this.salaryType = document.getElementById('salaryType');
        this.hourlyWage = document.getElementById('hourlyWage');
        this.classWage = document.getElementById('classWage');
        this.adminHourlyWage = document.getElementById('adminHourlyWage');
        this.adminWage = document.getElementById('adminWage');
        this.paymentDay = document.getElementById('paymentDay');
        this.payPeriod = document.getElementById('payPeriod');
        this.addLabelBtn = document.getElementById('addLabelBtn');
        this.labelsList = document.getElementById('labelsList');
        this.closeLabelModalBtn = document.getElementById('closeLabelModal');
        this.editJobLabelSelect = document.getElementById('editJobLabelSelect');
        
        // コマ数入力関連
        this.classCount = document.getElementById('classCount');
        this.classCountSection = document.getElementById('classCountSection');
        this.editClassCount = document.getElementById('editClassCount');
        this.editClassCountSection = document.getElementById('editClassCountSection');
        
        // 給料設定セクション
        this.hourlySettings = document.getElementById('hourlySettings');
        this.classSettings = document.getElementById('classSettings');
        this.adminSettings = document.getElementById('adminSettings');
        
        // DOM要素の存在確認
        if (!this.salaryType) {
            console.error('salaryType要素が見つかりません');
        }
        if (!this.hourlySettings) {
            console.error('hourlySettings要素が見つかりません');
        }
        if (!this.classSettings) {
            console.error('classSettings要素が見つかりません');
        }
        if (!this.adminSettings) {
            console.error('adminSettings要素が見つかりません');
        }
        
        // モーダル要素
        this.modal = document.getElementById('scheduleModal');
        this.modalTitle = document.getElementById('modalTitle');
        this.modalTimeRange = document.getElementById('modalTimeRange');
        this.editTitle = document.getElementById('editTitle');
        this.editStartHour = document.getElementById('editStartHour');
        this.editStartMinute = document.getElementById('editStartMinute');
        this.editEndHour = document.getElementById('editEndHour');
        this.editEndMinute = document.getElementById('editEndMinute');
        this.editMemo = document.getElementById('editMemo');
        this.editImageInput = document.getElementById('editImageInput');
        this.editAddImageBtn = document.getElementById('editAddImageBtn');
        this.removeImageBtn = document.getElementById('removeImageBtn');
        this.editImagePreview = document.getElementById('editImagePreview');
        this.saveScheduleBtn = document.getElementById('saveSchedule');
        this.deleteScheduleModalBtn = document.getElementById('deleteScheduleModal');
        this.cancelEditBtn = document.getElementById('cancelEdit');
        this.closeBtn = document.querySelector('.close');
        
        // 画像拡大表示モーダル要素
        this.imageModal = document.getElementById('imageModal');
        this.expandedImage = document.getElementById('expandedImage');
        this.imageClose = document.querySelector('.image-close');
        this.prevImageBtn = document.getElementById('prevImageBtn');
        this.nextImageBtn = document.getElementById('nextImageBtn');
        this.imageCounter = document.getElementById('imageCounter');
        this.imageName = document.getElementById('imageName');
        
        this.currentView = 'list';
        this.editingScheduleIndex = null;
        this.currentImages = [];
        this.currentImageIndex = 0;
        this.currentImageArray = [];
        
        // スマホナビゲーション要素
        this.mobileNav = document.getElementById('mobileNav');
        this.showCalendarBtn = document.getElementById('showCalendarBtn');
        this.showScheduleBtn = document.getElementById('showScheduleBtn');
        this.showTodoBtn = document.getElementById('showTodoBtn');
        this.calendarContainer = document.getElementById('calendarContainer');
        this.schedulePanel = document.getElementById('schedulePanel');
        this.todoPanel = document.getElementById('todoPanel');
        
        // ToDoリスト関連要素
        this.todoInput = document.getElementById('todoInput');
        this.todoDate = document.getElementById('todoDate');
        this.addTodoBtn = document.getElementById('addTodoBtn');
        this.todoList = document.getElementById('todoList');
        
        // 初期状態の設定
        this.isMobile = window.innerWidth <= 768;
        this.currentMobileView = 'schedule'; // スマホではスケジュールを最初に表示
        
        this.initializeTimeSelects();
        this.initializeEditTimeSelects();
        
        // 今日の日付を初期選択
        this.selectedDate = new Date();
        
        // スマホの初期表示設定
        this.updateMobileView();
        
        // バイトラベル機能の初期化
        this.initializeJobLabels();
        
        // 初期表示の設定
        this.updateJobLabelSelects();
        this.renderJobLabels();
        this.renderTodos();
        this.toggleSalarySettings();
    }
    
    bindEvents() {
        this.prevMonthBtn.addEventListener('click', () => this.previousMonth());
        this.nextMonthBtn.addEventListener('click', () => this.nextMonth());
        this.addScheduleBtn.addEventListener('click', () => this.addSchedule());
        this.scheduleInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addSchedule();
            }
        });
        
        // バーチカルビューのイベント
        this.listViewBtn.addEventListener('click', () => this.switchView('list'));
        this.verticalViewBtn.addEventListener('click', () => this.switchView('vertical'));
        this.addTimeScheduleBtn.addEventListener('click', () => this.addTimeSchedule());
        this.timeScheduleInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addTimeSchedule();
            }
        });
        
        // メモと画像機能のイベント
        this.addImageBtn.addEventListener('click', () => this.imageInput.click());
        this.imageInput.addEventListener('change', (e) => this.handleImageSelect(e));
        
        // モーダルのイベント
        this.closeBtn.addEventListener('click', () => this.closeModal());
        this.cancelEditBtn.addEventListener('click', () => this.closeModal());
        this.saveScheduleBtn.addEventListener('click', () => this.saveEditedSchedule());
        this.deleteScheduleModalBtn.addEventListener('click', () => this.deleteScheduleFromModal());
        this.editAddImageBtn.addEventListener('click', () => this.editImageInput.click());
        this.editImageInput.addEventListener('change', (e) => this.handleEditImageSelect(e));
        this.removeImageBtn.addEventListener('click', () => this.removeCurrentImage());
        
        // モーダル外クリックで閉じる
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.closeModal();
            }
        });
        
        // 画像拡大表示モーダルのイベント
        this.imageClose.addEventListener('click', () => this.closeImageModal());
        this.prevImageBtn.addEventListener('click', () => this.showPreviousImage());
        this.nextImageBtn.addEventListener('click', () => this.showNextImage());
        this.imageModal.addEventListener('click', (e) => {
            if (e.target === this.imageModal) {
                this.closeImageModal();
            }
        });
        
        // キーボードナビゲーション
        document.addEventListener('keydown', (e) => {
            if (this.imageModal.classList.contains('show')) {
                if (e.key === 'Escape') {
                    this.closeImageModal();
                } else if (e.key === 'ArrowLeft') {
                    this.showPreviousImage();
                } else if (e.key === 'ArrowRight') {
                    this.showNextImage();
                }
            }
        });
        
        // スマホナビゲーションのイベント
        this.showCalendarBtn.addEventListener('click', () => this.showMobileCalendar());
        this.showScheduleBtn.addEventListener('click', () => this.showMobileSchedule());
        this.showTodoBtn.addEventListener('click', () => this.showMobileTodo());
        
        // ToDo関連イベント
        this.addTodoBtn.addEventListener('click', () => this.addTodo());
        this.todoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addTodo();
            }
        });
        
        // バイトラベルのイベント
        this.manageLabelsBtn.addEventListener('click', () => this.openJobLabelModal());
        this.closeLabelBtn.addEventListener('click', () => this.closeJobLabelModal());
        this.closeLabelModalBtn.addEventListener('click', () => this.closeJobLabelModal());
        this.addLabelBtn.addEventListener('click', () => this.addJobLabel());
        this.salaryType.addEventListener('change', () => this.toggleSalarySettings());
        this.jobLabelSelect.addEventListener('change', () => this.toggleClassCountSection());
        this.editJobLabelSelect.addEventListener('change', () => this.toggleEditClassCountSection());
        this.jobLabelModal.addEventListener('click', (e) => {
            if (e.target === this.jobLabelModal) {
                this.closeJobLabelModal();
            }
        });
        
        // ウィンドウサイズ変更の監視
        window.addEventListener('resize', () => {
            const wasMobile = this.isMobile;
            this.isMobile = window.innerWidth <= 768;
            
            if (wasMobile !== this.isMobile) {
                this.updateMobileView();
            }
        });
    }
    
    // ========== ToDoリスト関連メソッド ==========
    
    // ToDoの追加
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
        this.renderTodos();
        this.render(); // カレンダーを更新
        
        // フォームをクリア
        this.todoInput.value = '';
        this.todoDate.value = '';
    }
    
    // ToDoの完了/未完了切替
    toggleTodoCompletion(todoId, dueDate) {
        const todoList = this.todos[dueDate];
        if (!todoList) return;
        
        const todo = todoList.find(t => t.id === todoId);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveTodos();
            this.renderTodos();
            this.render(); // カレンダーを更新
        }
    }
    
    // ToDoの削除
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
            this.render(); // カレンダーを更新
        }
    }
    
    // ToDoの保存
    saveTodos() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }
    
    // ToDoリストの表示
    renderTodos() {
        if (!this.todoList) return;
        
        this.todoList.innerHTML = '';
        
        const today = this.dateToString(new Date());
        const allTodos = [];
        
        // すべてのToDoを日付順にソート
        Object.keys(this.todos).sort().forEach(date => {
            this.todos[date].forEach(todo => {
                allTodos.push({ ...todo, dueDate: date });
            });
        });
        
        if (allTodos.length === 0) {
            this.todoList.innerHTML = '<div style=\"text-align: center; color: #7f8c8d; padding: 20px;\">ToDoがありません</div>';
            return;
        }
        
        allTodos.forEach(todo => {
            const todoItem = this.createTodoElement(todo, true);
            this.todoList.appendChild(todoItem);
        });
    }
    
    // ToDo要素の作成
    createTodoElement(todo, showDelete = false) {
        const todoItem = document.createElement('div');
        todoItem.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        
        const today = this.dateToString(new Date());
        const isOverdue = todo.dueDate < today && !todo.completed;
        
        todoItem.innerHTML = `
            <div class=\"todo-checkbox ${todo.completed ? 'checked' : ''}\" 
                 onclick=\"calendar.toggleTodoCompletion('${todo.id}', '${todo.dueDate}')\"></div>
            <div class=\"todo-content\">
                <div class=\"todo-title ${todo.completed ? 'completed' : ''}\">${todo.text}</div>
                <div class=\"todo-date ${isOverdue ? 'overdue' : ''}\">${this.formatDateForDisplay(todo.dueDate)}</div>
            </div>
            ${showDelete ? `<button class=\"todo-delete\" onclick=\"calendar.deleteTodo('${todo.id}', '${todo.dueDate}')\">削除</button>` : ''}
        `;
        
        return todoItem;
    }
    
    // 日付表示用フォーマット
    formatDateForDisplay(dateStr) {
        const date = this.stringToDate(dateStr);
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(today.getDate() + 1);
        
        const dateString = this.dateToString(date);
        const todayString = this.dateToString(today);
        const tomorrowString = this.dateToString(tomorrow);
        
        if (dateString === todayString) {
            return '今日';
        } else if (dateString === tomorrowString) {
            return '明日';
        } else {
            return `${date.getMonth() + 1}/${date.getDate()}`;
        }
    }
    
    // バイトラベル機能の初期化
    initializeJobLabels() {
        // 支給日の選択肢を生成
        for (let day = 1; day <= 31; day++) {
            const option = new Option(`毎月${day}日`, day);
            this.paymentDay.appendChild(option);
        }
        
        this.updateJobLabelSelects();
        this.renderJobLabels();
        this.renderTodos();
        
        // 初期表示設定
        this.toggleSalarySettings();
    }
    
    // ジョブラベル選択肢の更新
    updateJobLabelSelects() {
        // 既存のオプションをクリア（最初の「ラベルなし」以外）
        while (this.jobLabelSelect.children.length > 1) {
            this.jobLabelSelect.removeChild(this.jobLabelSelect.lastChild);
        }
        while (this.editJobLabelSelect.children.length > 1) {
            this.editJobLabelSelect.removeChild(this.editJobLabelSelect.lastChild);
        }
        
        // ラベルを追加
        Object.entries(this.jobLabels).forEach(([id, label]) => {
            const option1 = new Option(label.name, id);
            const option2 = new Option(label.name, id);
            this.jobLabelSelect.appendChild(option1);
            this.editJobLabelSelect.appendChild(option2);
        });
    }
    
    // ジョブラベルリストの描画
    renderJobLabels() {
        this.labelsList.innerHTML = '';
        
        Object.entries(this.jobLabels).forEach(([id, label]) => {
            const labelItem = document.createElement('div');
            labelItem.className = 'label-item';
            
            const payPeriodText = {
                'monthly': '月末締め',
                '15th': '毎月15日締め',
                'weekly': '週末締め'
            }[label.payPeriod] || label.payPeriod;
            
            const salaryTypeText = {
                'hourly': '時給制',
                'class': 'コマ制',
                'admin': '事務制'
            }[label.salaryType] || '時給制';
            
            let salaryDetails = '';
            switch (label.salaryType) {
                case 'class':
                    salaryDetails = `コマ給: ${label.classWage}円 | 事務時給: ${label.adminHourlyWage}円`;
                    break;
                case 'admin':
                case 'hourly':
                default:
                    salaryDetails = `時給: ${label.hourlyWage}円`;
                    break;
            }
            
            labelItem.innerHTML = `
                <div class="label-info">
                    <div class="label-name">${label.name}</div>
                    <div class="label-details">
                        ${salaryTypeText} | ${salaryDetails} | 支給: 毎月${label.paymentDay}日 | ${payPeriodText}
                    </div>
                </div>
                <button class="delete-label-btn" onclick="calendar.deleteJobLabel('${id}')">削除</button>
            `;
            
            this.labelsList.appendChild(labelItem);
        });
    }
    
    // ジョブラベルモーダルの管理
    openJobLabelModal() {
        this.jobLabelModal.classList.add('show');
    }
    
    closeJobLabelModal() {
        this.jobLabelModal.classList.remove('show');
        this.clearLabelForm();
    }
    
    clearLabelForm() {
        this.labelName.value = '';
        this.salaryType.value = 'hourly';
        this.hourlyWage.value = '';
        this.classWage.value = '';
        this.adminHourlyWage.value = '';
        this.adminWage.value = '';
        this.paymentDay.value = '';
        this.payPeriod.value = 'monthly';
        this.toggleSalarySettings();
    }
    
    // ジョブラベルの追加
    addJobLabel() {
        const name = this.labelName.value.trim();
        const salaryType = this.salaryType.value;
        const payDay = parseInt(this.paymentDay.value);
        const payPeriod = this.payPeriod.value;
        
        let salaryConfig = {};
        
        switch (salaryType) {
            case 'hourly':
                const hourlyWage = parseInt(this.hourlyWage.value);
                if (!hourlyWage) {
                    alert('時給を入力してください');
                    return;
                }
                salaryConfig = { hourlyWage };
                break;
                
            case 'class':
                const classWage = parseInt(this.classWage.value);
                const adminHourlyWage = parseInt(this.adminHourlyWage.value);
                if (!classWage || !adminHourlyWage) {
                    alert('コマ給と事務時給を入力してください');
                    return;
                }
                salaryConfig = { classWage, adminHourlyWage };
                break;
                
            case 'admin':
                const adminWage = parseInt(this.adminWage.value);
                if (!adminWage) {
                    alert('事務時給を入力してください');
                    return;
                }
                salaryConfig = { hourlyWage: adminWage };
                break;
        }
        
        if (!name || !payDay) {
            alert('ラベル名と支給日を入力してください');
            return;
        }
        
        const labelId = Date.now().toString();
        this.jobLabels[labelId] = {
            name,
            salaryType,
            paymentDay: payDay,
            payPeriod,
            ...salaryConfig
        };
        
        this.saveJobLabels();
        this.updateJobLabelSelects();
        this.renderJobLabels();
        this.clearLabelForm();
    }
    
    // ジョブラベルの削除
    deleteJobLabel(labelId) {
        if (confirm('このラベルを削除しますか？')) {
            delete this.jobLabels[labelId];
            this.saveJobLabels();
            this.updateJobLabelSelects();
            this.renderJobLabels();
        }
    }
    
    saveJobLabels() {
        localStorage.setItem('jobLabels', JSON.stringify(this.jobLabels));
    }
    
    // 給料期間の範囲を計算
    calculatePayPeriod(year, month, payPeriod) {
        let startDate, endDate;
        
        switch (payPeriod) {
            case 'monthly':
                // 月末締め: 前月1日～当月末日
                startDate = new Date(year, month - 1, 1);
                endDate = new Date(year, month, 0);
                break;
            case '15th':
                // 15日締め: 前月16日～当月15日
                startDate = new Date(year, month - 1, 16);
                endDate = new Date(year, month, 15);
                
                // 1月の場合は前年12月から
                if (month === 1) {
                    startDate = new Date(year - 1, 11, 16); // 12月16日
                    endDate = new Date(year, 0, 15); // 1月15日
                } else {
                    startDate = new Date(year, month - 2, 16); // 前月16日
                    endDate = new Date(year, month - 1, 15); // 当月15日
                }
                break;
            case 'weekly':
                // 簡略化: 月末締めと同じ扱い
                startDate = new Date(year, month - 1, 1);
                endDate = new Date(year, month, 0);
                break;
        }
        
        return { startDate, endDate };
    }
    
    // 支給予定の作成
    createPaymentSchedule(year, month, label, amount) {
        // 支給日の正しい計算
        let paymentDate;
        
        if (label.payPeriod === '15th') {
            // 15日締めの場合、翌月支給
            paymentDate = new Date(year, month, label.paymentDay); // monthは既に0ベースで渡されている
        } else {
            // 月末締めの場合、翌月支給
            paymentDate = new Date(year, month, label.paymentDay); // monthは既に0ベースで渡されている
        }
        
        const dateStr = paymentDate.toISOString().split('T')[0];
        const paymentTitle = `💰 ${label.name} 給料 ${amount.toLocaleString()}円`;
        
        // 既存の支給予定をチェック
        if (!this.schedules[dateStr]) {
            this.schedules[dateStr] = [];
        }
        
        const listSchedules = this.schedules[dateStr];
        const existingPaymentIndex = listSchedules.findIndex(schedule => 
            schedule.includes(label.name) && schedule.includes('給料')
        );
        
        if (existingPaymentIndex !== -1) {
            // 既存の支給予定を上書き
            const oldAmount = listSchedules[existingPaymentIndex].match(/(\d{1,3}(,\d{3})*)/);
            const oldAmountStr = oldAmount ? oldAmount[0] : '0';
            listSchedules[existingPaymentIndex] = paymentTitle;
            console.log(`${this.formatDate(paymentDate)} の支給予定を更新: ${oldAmountStr}円 → ${amount.toLocaleString()}円`);
        } else {
            // 新しい支給予定を追加
            listSchedules.push(paymentTitle);
            console.log(`${this.formatDate(paymentDate)} に支給予定を追加: ${amount.toLocaleString()}円`);
        }
        
        this.saveSchedules();
        this.render(); // カレンダーを更新
    }
    
    // 支給予定の削除
    removePaymentSchedule(year, month, label) {
        const paymentDate = new Date(year, month, label.paymentDay);
        const dateStr = paymentDate.toISOString().split('T')[0];
        
        if (this.schedules[dateStr]) {
            const listSchedules = this.schedules[dateStr];
            const paymentIndex = listSchedules.findIndex(schedule => 
                schedule.includes(label.name) && schedule.includes('給料')
            );
            
            if (paymentIndex !== -1) {
                const removedAmount = listSchedules[paymentIndex].match(/(\d{1,3}(,\d{3})*)/);
                const removedAmountStr = removedAmount ? removedAmount[0] : '0';
                
                listSchedules.splice(paymentIndex, 1);
                
                // 空の日付は削除
                if (listSchedules.length === 0) {
                    delete this.schedules[dateStr];
                }
                
                console.log(`${this.formatDate(paymentDate)} の支給予定を削除: ${removedAmountStr}円`);
                this.saveSchedules();
                this.render();
            }
        }
    }
    
    // 日付フォーマット用ヘルパーメソッド
    formatDate(date) {
        return `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`;
    }
    
    // 給料設定セクションの表示切替
    toggleSalarySettings() {
        const salaryType = this.salaryType.value;
        console.log('toggleSalarySettings called, salaryType:', salaryType);
        
        // DOM要素が存在するかチェック
        if (!this.hourlySettings || !this.classSettings || !this.adminSettings) {
            console.error('給料設定セクションのDOM要素が見つかりません');
            return;
        }
        
        // すべて非表示
        this.hourlySettings.style.display = 'none';
        this.classSettings.style.display = 'none';
        this.adminSettings.style.display = 'none';
        
        // 選択されたタイプのみ表示
        switch (salaryType) {
            case 'hourly':
                this.hourlySettings.style.display = 'block';
                console.log('時給制設定を表示');
                break;
            case 'class':
                this.classSettings.style.display = 'block';
                console.log('コマ制設定を表示');
                break;
            case 'admin':
                this.adminSettings.style.display = 'block';
                console.log('事務制設定を表示');
                break;
        }
    }
    
    // コマ数セクションの表示切替
    toggleClassCountSection() {
        const labelId = this.jobLabelSelect.value;
        if (labelId && this.jobLabels[labelId] && this.jobLabels[labelId].salaryType === 'class') {
            this.classCountSection.style.display = 'block';
        } else {
            this.classCountSection.style.display = 'none';
        }
    }
    
    // 編集モーダルのコマ数セクション表示切替
    toggleEditClassCountSection() {
        const labelId = this.editJobLabelSelect.value;
        if (labelId && this.jobLabels[labelId] && this.jobLabels[labelId].salaryType === 'class') {
            this.editClassCountSection.style.display = 'block';
        } else {
            this.editClassCountSection.style.display = 'none';
        }
    }
    
    // コマ数取得
    getClassCount() {
        const labelId = this.jobLabelSelect.value;
        if (labelId && this.jobLabels[labelId] && this.jobLabels[labelId].salaryType === 'class') {
            return parseInt(this.classCount.value) || 1;
        }
        return null;
    }
    
    // 編集時コマ数取得
    getEditClassCount() {
        const labelId = this.editJobLabelSelect.value;
        if (labelId && this.jobLabels[labelId] && this.jobLabels[labelId].salaryType === 'class') {
            return parseInt(this.editClassCount.value) || 1;
        }
        return null;
    }
    
    // バイトラベル付き予定追加時の自動給料計算
    autoCalculateJobSalary(labelId, scheduleDate) {
        const label = this.jobLabels[labelId];
        if (!label) return;
        
        console.log('自動給料計算開始:', label.name, '予定日:', scheduleDate);
        
        // scheduleDateがDateオブジェクトの文字列表現の場合とISO文字列の場合の両方に対応
        let scheduleDateTime;
        if (typeof scheduleDate === 'string') {
            if (scheduleDate.includes('T')) {
                // ISO形式の場合 (例: "2025-06-05")
                scheduleDateTime = new Date(scheduleDate + 'T00:00:00');
            } else {
                // Date文字列の場合 (例: "Thu Jun 05 2025 00:00:00 GMT+0900 (日本標準時)")
                scheduleDateTime = new Date(scheduleDate);
            }
        } else {
            // Dateオブジェクトの場合
            scheduleDateTime = new Date(scheduleDate);
        }
        
        // 日付が無効な場合のエラーハンドリング
        if (isNaN(scheduleDateTime.getTime())) {
            console.error('無効な日付:', scheduleDate);
            return;
        }
        
        const year = scheduleDateTime.getFullYear();
        const month = scheduleDateTime.getMonth() + 1; // 1ベース
        const day = scheduleDateTime.getDate();
        
        console.log(`予定日時: ${year}年${month}月${day}日`);
        
        // 給料期間を特定
        let targetYear = year;
        let targetMonth = month;
        
        if (label.payPeriod === '15th') {
            // 15日締めの場合
            if (day >= 16) {
                // 16日以降なら翌月の給料期間
                targetMonth = month + 1;
                if (targetMonth > 12) {
                    targetMonth = 1;
                    targetYear = year + 1;
                }
            }
            // 1-15日なら当月の給料期間
        } else {
            // 月末締めの場合は当月の給料期間
        }
        
        console.log(`計算対象期間: ${targetYear}年${targetMonth}月`);
        
        // 給料計算を実行
        this.calculateSalaryForMonth(labelId, targetYear, targetMonth);
    }
    
    // 指定月の給料計算
    calculateSalaryForMonth(labelId, year, month) {
        const label = this.jobLabels[labelId];
        if (!label) return;
        
        // 給料期間の範囲を計算
        const { startDate, endDate } = this.calculatePayPeriod(year, month, label.payPeriod);
        
        console.log(`給料計算期間: ${startDate.toISOString().split('T')[0]} ~ ${endDate.toISOString().split('T')[0]}`);
        
        // 指定期間のバイト予定を収集してコマ制・時給制に対応した計算
        let totalSalary = 0;
        let totalHours = 0;
        let totalClasses = 0;
        
        for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
            const dateStr = d.toISOString().split('T')[0];
            const timeSchedules = this.schedules[dateStr + '_time'] || [];
            
            const daySchedules = timeSchedules.filter(schedule => schedule.jobLabel === labelId);
            
            for (const schedule of daySchedules) {
                const start = this.parseTime(schedule.startTime);
                const end = this.parseTime(schedule.endTime);
                const minutes = (end.hour * 60 + end.minute) - (start.hour * 60 + start.minute);
                const hours = minutes / 60;
                
                switch (label.salaryType) {
                    case 'class':
                        // コマ制（授業）: (コマ給 + 事務給30分) × コマ数
                        const classCount = schedule.classCount || 1;
                        const adminFee = (label.adminHourlyWage / 2); // 30分の事務給
                        const classEarnings = (label.classWage + adminFee) * classCount;
                        totalSalary += classEarnings;
                        totalClasses += classCount;
                        break;
                        
                    case 'admin':
                        // 事務制: 事務時給 × 時間
                        totalSalary += hours * label.hourlyWage;
                        totalHours += hours;
                        break;
                        
                    case 'hourly':
                    default:
                        // 時給制: 時給 × 時間
                        totalSalary += hours * label.hourlyWage;
                        totalHours += hours;
                        break;
                }
            }
        }
        
        totalSalary = Math.floor(totalSalary);
        
        // 計算結果のログ出力
        if (label.salaryType === 'class') {
            console.log(`計算結果: ${totalClasses}コマ, ${totalSalary}円`);
        } else {
            console.log(`計算結果: ${totalHours.toFixed(1)}時間, ${totalSalary}円`);
        }
        
        // 支給月を正しく計算
        let paymentYear = year;
        let paymentMonth = month;
        
        if (label.payPeriod === 'monthly') {
            // 月末締めの場合、翌月支給
            paymentMonth = month + 1;
            if (paymentMonth > 12) {
                paymentMonth = 1;
                paymentYear = year + 1;
            }
        }
        
        console.log(`支給予定日: ${paymentYear}年${paymentMonth}月${label.paymentDay}日`);
        
        // 給料が0円の場合は支給予定を削除、それ以外は作成または更新
        if (totalSalary === 0) {
            this.removePaymentSchedule(paymentYear, paymentMonth - 1, label);
        } else {
            this.createPaymentSchedule(paymentYear, paymentMonth - 1, label, totalSalary); // month-1は0ベースに変換
        }
    }
    
    render() {
        this.renderHeader();
        this.renderCalendar();
        this.renderSchedules();
    }
    
    renderHeader() {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth() + 1;
        this.currentMonthElement.textContent = `${year}年 ${month}月`;
    }
    
    renderCalendar() {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        
        // 月の最初の日と最後の日を取得
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        
        // 月曜日を週の始まりにするため、日曜日を6、月曜日を0に変換
        const firstDayOfWeek = (firstDay.getDay() + 6) % 7;
        const daysInMonth = lastDay.getDate();
        
        // カレンダーの日付要素をクリア
        this.calendarDays.innerHTML = '';
        
        // 前月の日付を表示（月曜日から開始するため）
        const prevMonth = new Date(year, month - 1, 0);
        const prevMonthDays = prevMonth.getDate();
        
        for (let i = firstDayOfWeek - 1; i >= 0; i--) {
            const day = prevMonthDays - i;
            const dayElement = this.createDayElement(day, 'other-month', 
                new Date(year, month - 1, day));
            this.calendarDays.appendChild(dayElement);
        }
        
        // 現在の月の日付を表示
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, month, day);
            const dayElement = this.createDayElement(day, 'current-month', date);
            
            // 今日の日付をハイライト
            if (this.isToday(date)) {
                dayElement.classList.add('today');
            }
            
            // 選択された日付をハイライト
            if (this.selectedDate && this.isSameDate(date, this.selectedDate)) {
                dayElement.classList.add('selected');
            }
            
            // スケジュールがある日にマーク
            if (this.hasSchedule(date)) {
                dayElement.classList.add('has-schedule');
            }
            
            this.calendarDays.appendChild(dayElement);
        }
        
        // 次月の日付を表示（カレンダーを42日（6週）で埋める）
        const totalCells = 42;
        const currentCells = firstDayOfWeek + daysInMonth;
        const nextMonthDays = totalCells - currentCells;
        
        for (let day = 1; day <= nextMonthDays; day++) {
            const dayElement = this.createDayElement(day, 'other-month',
                new Date(year, month + 1, day));
            this.calendarDays.appendChild(dayElement);
        }
    }
    
    createDayElement(day, monthClass, date) {
        const dayElement = document.createElement('div');
        dayElement.className = `day ${monthClass}`;
        dayElement.dataset.date = this.dateToString(date);
        
        // 日付番号を表示
        const dayNumber = document.createElement('div');
        dayNumber.className = 'day-number';
        dayNumber.textContent = day;
        dayElement.appendChild(dayNumber);
        
        // 予定表示エリア
        const schedulesContainer = document.createElement('div');
        schedulesContainer.className = 'day-schedules';
        
        if (monthClass === 'current-month') {
            // この日の予定を取得して表示
            this.renderDaySchedules(schedulesContainer, date);
            dayElement.addEventListener('click', () => this.selectDate(date));
        }
        
        dayElement.appendChild(schedulesContainer);
        return dayElement;
    }
    
    renderDaySchedules(container, date) {
        const dateStr = this.dateToString(date);
        const listSchedules = this.schedules[dateStr] || [];
        const timeSchedules = this.schedules[dateStr + '_time'] || [];
        const todoItems = this.todos[dateStr] || [];
        
        // 最大表示数を制限（カレンダーのサイズを保つ）
        const maxSchedules = 3;
        let scheduleCount = 0;
        
        // 時間指定の予定を優先表示（時間順でソート）
        const sortedTimeSchedules = timeSchedules.sort((a, b) => 
            a.startTime.localeCompare(b.startTime)
        );
        
        for (const schedule of sortedTimeSchedules) {
            if (scheduleCount >= maxSchedules) break;
            
            const miniSchedule = document.createElement('div');
            miniSchedule.className = 'mini-schedule has-time';
            
            if (schedule.memo || (schedule.images && schedule.images.length > 0)) {
                miniSchedule.classList.add('has-extras');
            }
            
            if (schedule.jobLabel) {
                miniSchedule.classList.add('job-schedule');
            }
            
            // 短いタイトルと時間を表示
            const shortTitle = schedule.title.length > 8 ? 
                schedule.title.substring(0, 8) + '...' : schedule.title;
            miniSchedule.textContent = `${schedule.startTime} ${shortTitle}`;
            miniSchedule.title = `${schedule.startTime}-${schedule.endTime} ${schedule.title}`;
            
            container.appendChild(miniSchedule);
            scheduleCount++;
        }
        
        // リストの予定も表示（残りのスペースがあれば）
        for (const schedule of listSchedules) {
            if (scheduleCount >= maxSchedules) break;
            
            const miniSchedule = document.createElement('div');
            miniSchedule.className = 'mini-schedule';
            
            const shortTitle = schedule.length > 10 ? 
                schedule.substring(0, 10) + '...' : schedule;
            miniSchedule.textContent = shortTitle;
            miniSchedule.title = schedule;
            
            container.appendChild(miniSchedule);
            scheduleCount++;
        }
        
        // ToDoアイテムも表示（残りのスペースがあれば）
        for (const todo of todoItems) {
            if (scheduleCount >= maxSchedules) break;
            
            const miniSchedule = document.createElement('div');
            miniSchedule.className = `mini-schedule todo-mini ${todo.completed ? 'completed' : ''}`;
            
            const shortTitle = todo.text.length > 8 ? 
                todo.text.substring(0, 8) + '...' : todo.text;
            miniSchedule.textContent = `✓ ${shortTitle}`;
            miniSchedule.title = `ToDo: ${todo.text}${todo.completed ? ' (完了)' : ''}`;
            
            container.appendChild(miniSchedule);
            scheduleCount++;
        }
        
        // 予定があるが表示しきれない場合の表示
        const totalSchedules = timeSchedules.length + listSchedules.length + todoItems.length;
        if (totalSchedules > maxSchedules) {
            const moreIndicator = document.createElement('div');
            moreIndicator.className = 'mini-schedule';
            moreIndicator.style.background = '#95a5a6';
            moreIndicator.textContent = `+${totalSchedules - maxSchedules}件`;
            moreIndicator.title = `他に${totalSchedules - maxSchedules}件の予定があります`;
            container.appendChild(moreIndicator);
        }
    }
    
    selectDate(date) {
        this.selectedDate = date;
        this.render();
    }
    
    renderSchedules() {
        if (!this.selectedDate) {
            this.selectedDateElement.textContent = '日付を選択してください';
            this.scheduleList.innerHTML = '';
            return;
        }
        
        const dateStr = this.dateToString(this.selectedDate);
        const year = this.selectedDate.getFullYear();
        const month = this.selectedDate.getMonth() + 1;
        const day = this.selectedDate.getDate();
        const weekday = this.getWeekdayName(this.selectedDate.getDay());
        
        this.selectedDateElement.textContent = `${year}年${month}月${day}日 (${weekday})`;
        
        const daySchedules = this.schedules[dateStr] || [];
        const dayTodos = this.todos[dateStr] || [];
        
        let items = [];
        
        // 通常のスケジュールを追加
        daySchedules.forEach((schedule, index) => {
            items.push({
                type: 'schedule',
                content: `
                    <div class="schedule-item">
                        <span class="schedule-text">${schedule}</span>
                        <button class="delete-btn" onclick="calendar.deleteSchedule('${dateStr}', ${index})">削除</button>
                    </div>
                `
            });
        });
        
        // ToDoアイテムを追加
        dayTodos.forEach(todo => {
            items.push({
                type: 'todo',
                content: `
                    <div class="schedule-item todo-schedule-item">
                        <div class="todo-checkbox ${todo.completed ? 'checked' : ''}" 
                             onclick="calendar.toggleTodoCompletion('${todo.id}', '${dateStr}')"></div>
                        <span class="schedule-text todo-text ${todo.completed ? 'completed' : ''}">${todo.text}</span>
                        <span class="todo-label">ToDo</span>
                    </div>
                `
            });
        });
        
        if (items.length === 0) {
            this.scheduleList.innerHTML = '<p style="color: #7f8c8d; text-align: center; padding: 20px;">スケジュールがありません</p>';
        } else {
            this.scheduleList.innerHTML = items.map(item => item.content).join('');
        }
    }
    
    addSchedule() {
        if (!this.selectedDate) {
            alert('日付を選択してください');
            return;
        }
        
        const scheduleText = this.scheduleInput.value.trim();
        if (scheduleText === '') {
            alert('スケジュールを入力してください');
            return;
        }
        
        const dateStr = this.dateToString(this.selectedDate);
        
        if (!this.schedules[dateStr]) {
            this.schedules[dateStr] = [];
        }
        
        this.schedules[dateStr].push(scheduleText);
        this.saveSchedules();
        this.scheduleInput.value = '';
        this.render();
    }
    
    deleteSchedule(dateStr, index) {
        if (this.schedules[dateStr]) {
            this.schedules[dateStr].splice(index, 1);
            
            if (this.schedules[dateStr].length === 0) {
                delete this.schedules[dateStr];
            }
            
            this.saveSchedules();
            this.render();
        }
    }
    
    previousMonth() {
        this.currentDate.setMonth(this.currentDate.getMonth() - 1);
        this.render();
    }
    
    nextMonth() {
        this.currentDate.setMonth(this.currentDate.getMonth() + 1);
        this.render();
    }
    
    isToday(date) {
        const today = new Date();
        return this.isSameDate(date, today);
    }
    
    isSameDate(date1, date2) {
        return date1.getFullYear() === date2.getFullYear() &&
               date1.getMonth() === date2.getMonth() &&
               date1.getDate() === date2.getDate();
    }
    
    hasSchedule(date) {
        const dateStr = this.dateToString(date);
        const hasListSchedule = this.schedules[dateStr] && this.schedules[dateStr].length > 0;
        const hasTimeSchedule = this.schedules[dateStr + '_time'] && this.schedules[dateStr + '_time'].length > 0;
        const hasTodoItem = this.todos[dateStr] && this.todos[dateStr].length > 0;
        return hasListSchedule || hasTimeSchedule || hasTodoItem;
    }
    
    getWeekdayName(dayIndex) {
        const weekdays = ['日', '月', '火', '水', '木', '金', '土'];
        return weekdays[dayIndex];
    }
    
    initializeTimeSelects() {
        // 時間選択肢を生成（6:00-23:00）
        for (let hour = 6; hour <= 23; hour++) {
            const hourOption1 = new Option(String(hour).padStart(2, '0'), hour);
            const hourOption2 = new Option(String(hour).padStart(2, '0'), hour);
            this.startHour.appendChild(hourOption1);
            this.endHour.appendChild(hourOption2);
        }
        
        // 分選択肢を生成（15分間隔）
        for (let minute = 0; minute < 60; minute += 15) {
            const minuteStr = String(minute).padStart(2, '0');
            const minuteOption1 = new Option(minuteStr, minute);
            const minuteOption2 = new Option(minuteStr, minute);
            this.startMinute.appendChild(minuteOption1);
            this.endMinute.appendChild(minuteOption2);
        }
        
        // デフォルト値設定
        this.startHour.value = 9;
        this.endHour.value = 10;
    }
    
    initializeEditTimeSelects() {
        // 編集用の時間選択肢を生成（6:00-23:00）
        for (let hour = 6; hour <= 23; hour++) {
            const hourOption1 = new Option(String(hour).padStart(2, '0'), hour);
            const hourOption2 = new Option(String(hour).padStart(2, '0'), hour);
            this.editStartHour.appendChild(hourOption1);
            this.editEndHour.appendChild(hourOption2);
        }
        
        // 分選択肢を生成（15分間隔）
        for (let minute = 0; minute < 60; minute += 15) {
            const minuteStr = String(minute).padStart(2, '0');
            const minuteOption1 = new Option(minuteStr, minute);
            const minuteOption2 = new Option(minuteStr, minute);
            this.editStartMinute.appendChild(minuteOption1);
            this.editEndMinute.appendChild(minuteOption2);
        }
    }
    
    switchView(viewType) {
        this.currentView = viewType;
        
        if (viewType === 'list') {
            this.listViewBtn.classList.add('active');
            this.verticalViewBtn.classList.remove('active');
            this.listViewPanel.classList.add('active');
            this.verticalViewPanel.classList.remove('active');
        } else {
            this.verticalViewBtn.classList.add('active');
            this.listViewBtn.classList.remove('active');
            this.verticalViewPanel.classList.add('active');
            this.listViewPanel.classList.remove('active');
            this.renderVerticalView();
        }
    }
    
    renderVerticalView() {
        if (!this.selectedDate) return;
        
        const dateStr = this.selectedDate.toISOString().split('T')[0];
        const timeSchedules = this.schedules[dateStr + '_time'] || [];
        
        this.timeSlots.innerHTML = '';
        
        // 6:00から23:00までの時間ラベルを生成
        for (let hour = 6; hour <= 23; hour++) {
            const timeSlot = document.createElement('div');
            timeSlot.className = 'time-slot';
            
            const timeLabel = document.createElement('div');
            timeLabel.className = 'time-label';
            timeLabel.textContent = `${String(hour).padStart(2, '0')}:00`;
            
            const timeContent = document.createElement('div');
            timeContent.className = 'time-content';
            
            timeSlot.appendChild(timeLabel);
            timeSlot.appendChild(timeContent);
            this.timeSlots.appendChild(timeSlot);
        }
        
        // スケジュールブロックを時間軸上に配置
        timeSchedules.forEach((schedule, index) => {
            const scheduleBlock = this.createTimeBasedScheduleBlock(schedule, dateStr, index);
            this.timeSlots.appendChild(scheduleBlock);
        });
    }
    
    createScheduleBlock(schedule, dateStr, index) {
        const block = document.createElement('div');
        block.className = 'schedule-block';
        
        // メモや画像がある場合のクラス追加
        if (schedule.memo || (schedule.images && schedule.images.length > 0)) {
            block.classList.add('has-extras');
        }
        
        // バイトラベルがある場合のクラス追加
        if (schedule.jobLabel) {
            block.classList.add('job-schedule');
        }
        
        const content = document.createElement('div');
        content.className = 'schedule-content';
        
        const info = document.createElement('div');
        info.className = 'schedule-info';
        
        const timeSpan = document.createElement('div');
        timeSpan.className = 'schedule-time';
        timeSpan.textContent = `${schedule.startTime} - ${schedule.endTime}`;
        
        const titleSpan = document.createElement('div');
        titleSpan.className = 'schedule-title';
        titleSpan.textContent = schedule.title;
        
        info.appendChild(timeSpan);
        info.appendChild(titleSpan);
        
        // インジケーター表示
        const indicators = document.createElement('div');
        indicators.className = 'schedule-indicators';
        
        if (schedule.memo) {
            const memoIcon = document.createElement('span');
            memoIcon.className = 'indicator';
            memoIcon.innerHTML = '📝';
            memoIcon.title = 'メモあり';
            indicators.appendChild(memoIcon);
        }
        
        if (schedule.images && schedule.images.length > 0) {
            const imageIcon = document.createElement('span');
            imageIcon.className = 'indicator';
            imageIcon.innerHTML = '📷';
            imageIcon.title = '画像あり';
            indicators.appendChild(imageIcon);
        }
        
        if (schedule.jobLabel && this.jobLabels[schedule.jobLabel]) {
            const jobIcon = document.createElement('span');
            jobIcon.className = 'indicator job-indicator';
            jobIcon.innerHTML = '💰';
            jobIcon.title = `バイト: ${this.jobLabels[schedule.jobLabel].name}`;
            indicators.appendChild(jobIcon);
        }
        
        if (schedule.jobLabel && this.jobLabels[schedule.jobLabel]) {
            const jobIcon = document.createElement('span');
            jobIcon.className = 'indicator job-indicator';
            jobIcon.innerHTML = '💰';
            jobIcon.title = `バイト: ${this.jobLabels[schedule.jobLabel].name}`;
            indicators.appendChild(jobIcon);
        }
        
        content.appendChild(info);
        content.appendChild(indicators);
        
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-time-btn';
        deleteBtn.innerHTML = '×';
        deleteBtn.onclick = (e) => {
            e.stopPropagation();
            this.deleteTimeSchedule(dateStr, index);
        };
        
        block.appendChild(content);
        block.appendChild(deleteBtn);
        
        // スケジュールブロッククリックでモーダル表示
        block.onclick = (e) => {
            if (!e.target.classList.contains('delete-time-btn')) {
                this.openScheduleModal(schedule, dateStr, index);
            }
        };
        
        return block;
    }
    
    // 時間軸に基づくスケジュールブロック作成
    createTimeBasedScheduleBlock(schedule, dateStr, index) {
        const block = this.createScheduleBlock(schedule, dateStr, index);
        
        // メモや画像がある場合のクラス追加
        if (schedule.memo || (schedule.images && schedule.images.length > 0)) {
            block.classList.add('has-extras');
        }
        
        // バイトラベルがある場合のクラス追加
        if (schedule.jobLabel) {
            block.classList.add('job-schedule');
        }
        const startTime = this.parseTime(schedule.startTime);
        const endTime = this.parseTime(schedule.endTime);
        
        // 6:00を基準点(0px)として計算
        const baseHour = 6;
        const pixelsPerHour = 60; // 1時間 = 60px
        
        const startMinutesFromBase = (startTime.hour - baseHour) * 60 + startTime.minute;
        const endMinutesFromBase = (endTime.hour - baseHour) * 60 + endTime.minute;
        
        const topPosition = (startMinutesFromBase / 60) * pixelsPerHour;
        const height = ((endMinutesFromBase - startMinutesFromBase) / 60) * pixelsPerHour;
        
        // 最小高さを設定（短時間の予定も見やすく）
        const minHeight = 30;
        const actualHeight = Math.max(height, minHeight);
        
        // スタイル適用
        block.style.position = 'absolute';
        block.style.top = `${topPosition}px`;
        block.style.height = `${actualHeight}px`;
        block.style.left = '85px'; // 時刻ラベル領域を避ける
        block.style.right = '8px';
        block.style.margin = '0';
        
        // 高さに応じてフォントサイズとパディングを調整
        if (actualHeight < 40) {
            block.style.padding = '4px 8px';
            block.style.fontSize = '11px';
            // 短い予定の場合、時間表示を省略
            const timeElement = block.querySelector('.schedule-time');
            if (timeElement && actualHeight < 35) {
                timeElement.style.display = 'none';
            }
        }
        
        return block;
    }
    
    // 時間文字列をパース
    parseTime(timeString) {
        const [hour, minute] = timeString.split(':').map(Number);
        return { hour, minute };
    }
    
    addTimeSchedule() {
        if (!this.selectedDate) {
            alert('日付を選択してください');
            return;
        }
        
        const title = this.timeScheduleInput.value.trim();
        if (title === '') {
            alert('予定を入力してください');
            return;
        }
        
        const startTime = `${String(this.startHour.value).padStart(2, '0')}:${String(this.startMinute.value).padStart(2, '0')}`;
        const endTime = `${String(this.endHour.value).padStart(2, '0')}:${String(this.endMinute.value).padStart(2, '0')}`;
        
        if (startTime >= endTime) {
            alert('終了時刻は開始時刻より後に設定してください');
            return;
        }
        
        const dateStr = this.selectedDate.toISOString().split('T')[0];
        const timeKey = dateStr + '_time';
        
        if (!this.schedules[timeKey]) {
            this.schedules[timeKey] = [];
        }
        
        const scheduleData = {
            startTime: startTime,
            endTime: endTime,
            title: title,
            memo: this.memoInput.value.trim() || '',
            images: [...this.currentImages],
            jobLabel: this.jobLabelSelect.value || null,
            classCount: this.getClassCount() // コマ数を追加
        };
        
        this.schedules[timeKey].push(scheduleData);
        
        // 時間順でソート
        this.schedules[timeKey].sort((a, b) => a.startTime.localeCompare(b.startTime));
        
        this.saveSchedules();
        this.timeScheduleInput.value = '';
        this.memoInput.value = '';
        this.currentImages = [];
        this.updateImagePreview();
        this.renderVerticalView();
        this.render(); // カレンダーの表示も更新
        
        // バイトラベルが設定されている場合、自動で給料計算を実行
        if (scheduleData.jobLabel) {
            console.log('予定追加日:', this.selectedDate, 'ラベル:', scheduleData.jobLabel);
            this.autoCalculateJobSalary(scheduleData.jobLabel, this.selectedDate);
        }
    }
    
    deleteTimeSchedule(dateStr, index) {
        const timeKey = dateStr + '_time';
        if (this.schedules[timeKey]) {
            // 削除前にバイトラベル情報を取得
            const deletingSchedule = this.schedules[timeKey][index];
            const hasJobLabel = deletingSchedule && deletingSchedule.jobLabel;
            const jobLabelId = hasJobLabel ? deletingSchedule.jobLabel : null;
            
            console.log('予定削除:', dateStr, 'ラベル:', jobLabelId);
            
            this.schedules[timeKey].splice(index, 1);
            
            if (this.schedules[timeKey].length === 0) {
                delete this.schedules[timeKey];
            }
            
            this.saveSchedules();
            this.renderVerticalView();
            this.render();
            
            // バイトラベル付き予定が削除された場合、給料を再計算
            if (hasJobLabel) {
                console.log('バイト予定削除による給料再計算実行:', jobLabelId);
                this.autoCalculateJobSalary(jobLabelId, dateStr);
            }
        }
    }
    
    // 画像選択処理
    handleImageSelect(event) {
        const files = Array.from(event.target.files);
        
        files.forEach(file => {
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    this.currentImages.push({
                        name: file.name,
                        data: e.target.result
                    });
                    this.updateImagePreview();
                };
                reader.readAsDataURL(file);
            }
        });
        
        // ファイル選択をリセット
        event.target.value = '';
    }
    
    // 画像プレビュー更新
    updateImagePreview() {
        this.imagePreview.innerHTML = '';
        
        this.currentImages.forEach((image, index) => {
            const previewItem = document.createElement('div');
            previewItem.className = 'preview-item';
            
            const img = document.createElement('img');
            img.src = image.data;
            img.className = 'preview-image';
            img.alt = image.name;
            img.title = 'クリックで拡大表示';
            
            // 画像クリックで拡大表示
            img.addEventListener('click', () => {
                this.openImageModal(this.currentImages, index);
            });
            
            const removeBtn = document.createElement('button');
            removeBtn.className = 'remove-preview';
            removeBtn.innerHTML = '×';
            removeBtn.onclick = (e) => {
                e.stopPropagation();
                this.currentImages.splice(index, 1);
                this.updateImagePreview();
            };
            
            previewItem.appendChild(img);
            previewItem.appendChild(removeBtn);
            this.imagePreview.appendChild(previewItem);
        });
    }
    
    // スケジュールモーダルを開く
    openScheduleModal(schedule, dateStr, index) {
        this.editingScheduleIndex = index;
        this.currentEditDateStr = dateStr;
        
        // モーダルにデータを設定
        this.modalTimeRange.textContent = `${schedule.startTime} - ${schedule.endTime}`;
        this.editTitle.value = schedule.title;
        this.editStartHour.value = parseInt(schedule.startTime.split(':')[0]);
        this.editStartMinute.value = parseInt(schedule.startTime.split(':')[1]);
        this.editEndHour.value = parseInt(schedule.endTime.split(':')[0]);
        this.editEndMinute.value = parseInt(schedule.endTime.split(':')[1]);
        this.editMemo.value = schedule.memo || '';
        this.editJobLabelSelect.value = schedule.jobLabel || '';
        
        // 画像の設定
        this.currentEditImages = schedule.images ? [...schedule.images] : [];
        this.updateEditImagePreview();
        
        this.modal.classList.add('show');
    }
    
    // モーダルを閉じる
    closeModal() {
        this.modal.classList.remove('show');
        this.editingScheduleIndex = null;
        this.currentEditDateStr = null;
        this.currentEditImages = [];
    }
    
    // 編集された スケジュールを保存
    saveEditedSchedule() {
        const title = this.editTitle.value.trim();
        if (title === '') {
            alert('予定を入力してください');
            return;
        }
        
        const startTime = `${String(this.editStartHour.value).padStart(2, '0')}:${String(this.editStartMinute.value).padStart(2, '0')}`;
        const endTime = `${String(this.editEndHour.value).padStart(2, '0')}:${String(this.editEndMinute.value).padStart(2, '0')}`;
        
        if (startTime >= endTime) {
            alert('終了時刻は開始時刻より後に設定してください');
            return;
        }
        
        const timeKey = this.currentEditDateStr + '_time';
        
        if (this.schedules[timeKey] && this.editingScheduleIndex !== null) {
            this.schedules[timeKey][this.editingScheduleIndex] = {
                startTime: startTime,
                endTime: endTime,
                title: title,
                memo: this.editMemo.value.trim() || '',
                images: [...this.currentEditImages],
                jobLabel: this.editJobLabelSelect.value || null
            };
            
            // 時間順でソート
            this.schedules[timeKey].sort((a, b) => a.startTime.localeCompare(b.startTime));
            
            this.saveSchedules();
            this.renderVerticalView();
            this.render();
            this.closeModal();
            
            // バイトラベルが設定されている場合、自動で給料計算を実行
            const updatedSchedule = this.schedules[timeKey][this.editingScheduleIndex];
            if (updatedSchedule && updatedSchedule.jobLabel) {
                const editDate = this.currentEditDateStr;
                console.log('予定編集日:', editDate, 'ラベル:', updatedSchedule.jobLabel);
                this.autoCalculateJobSalary(updatedSchedule.jobLabel, editDate);
            }
        }
    }
    
    // モーダルからスケジュール削除
    deleteScheduleFromModal() {
        if (confirm('この予定を削除しますか？')) {
            this.deleteTimeSchedule(this.currentEditDateStr, this.editingScheduleIndex);
            this.closeModal();
        }
    }
    
    // 編集用画像選択処理
    handleEditImageSelect(event) {
        const files = Array.from(event.target.files);
        
        files.forEach(file => {
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    this.currentEditImages.push({
                        name: file.name,
                        data: e.target.result
                    });
                    this.updateEditImagePreview();
                };
                reader.readAsDataURL(file);
            }
        });
        
        event.target.value = '';
    }
    
    // 編集用画像プレビュー更新
    updateEditImagePreview() {
        this.editImagePreview.innerHTML = '';
        
        this.currentEditImages.forEach((image, index) => {
            const previewItem = document.createElement('div');
            previewItem.className = 'preview-item';
            
            const img = document.createElement('img');
            img.src = image.data;
            img.className = 'preview-image';
            img.alt = image.name;
            img.title = 'クリックで拡大表示';
            
            // 画像クリックで拡大表示
            img.addEventListener('click', () => {
                this.openImageModal(this.currentEditImages, index);
            });
            
            const removeBtn = document.createElement('button');
            removeBtn.className = 'remove-preview';
            removeBtn.innerHTML = '×';
            removeBtn.onclick = (e) => {
                e.stopPropagation();
                this.currentEditImages.splice(index, 1);
                this.updateEditImagePreview();
            };
            
            previewItem.appendChild(img);
            previewItem.appendChild(removeBtn);
            this.editImagePreview.appendChild(previewItem);
        });
    }
    
    // 現在の画像をすべて削除
    removeCurrentImage() {
        this.currentEditImages = [];
        this.updateEditImagePreview();
    }
    
    // ジョブラベルモーダルの管理
    // 画像拡大表示モーダルを開く
    openImageModal(imageArray, startIndex = 0) {
        this.currentImageArray = imageArray;
        this.currentImageIndex = startIndex;
        this.updateImageModal();
        this.imageModal.classList.add('show');
    }
    
    // 画像拡大表示モーダルを閉じる
    closeImageModal() {
        this.imageModal.classList.remove('show');
        this.currentImageArray = [];
        this.currentImageIndex = 0;
    }
    
    // 画像モーダルの表示を更新
    updateImageModal() {
        if (this.currentImageArray.length === 0) return;
        
        const currentImage = this.currentImageArray[this.currentImageIndex];
        this.expandedImage.src = currentImage.data;
        this.expandedImage.alt = currentImage.name;
        this.imageName.textContent = currentImage.name;
        
        // ナビゲーション更新
        this.imageCounter.textContent = `${this.currentImageIndex + 1} / ${this.currentImageArray.length}`;
        
        // ナビゲーションボタンの有効/無効状態
        this.prevImageBtn.disabled = this.currentImageIndex === 0;
        this.nextImageBtn.disabled = this.currentImageIndex === this.currentImageArray.length - 1;
        
        // ナビゲーションボタンの表示/非表示（画像が1枚の場合は非表示）
        const showNavigation = this.currentImageArray.length > 1;
        this.prevImageBtn.style.display = showNavigation ? 'block' : 'none';
        this.nextImageBtn.style.display = showNavigation ? 'block' : 'none';
        this.imageCounter.style.display = showNavigation ? 'block' : 'none';
    }
    
    // 前の画像を表示
    showPreviousImage() {
        if (this.currentImageIndex > 0) {
            this.currentImageIndex--;
            this.updateImageModal();
        }
    }
    
    // 次の画像を表示
    showNextImage() {
        if (this.currentImageIndex < this.currentImageArray.length - 1) {
            this.currentImageIndex++;
            this.updateImageModal();
        }
    }
    
    // スマホナビゲーション機能
    showMobileCalendar() {
        this.currentMobileView = 'calendar';
        this.updateMobileView();
    }
    
    showMobileSchedule() {
        this.currentMobileView = 'schedule';
        this.updateMobileView();
    }
    
    showMobileTodo() {
        this.currentMobileView = 'todo';
        this.updateMobileView();
    }
    
    updateMobileView() {
        if (!this.isMobile) {
            // PC表示の場合は両方表示
            this.calendarContainer.classList.remove('show');
            this.schedulePanel.classList.remove('hide');
            if (this.todoPanel) {
                this.todoPanel.style.display = 'none';
            }
            this.mobileNav.style.display = 'none';
            return;
        }
        
        // スマホ表示の場合
        this.mobileNav.style.display = 'flex';
        
        // すべてのボタンのactiveクラスを削除
        this.showCalendarBtn.classList.remove('active');
        this.showScheduleBtn.classList.remove('active');
        if (this.showTodoBtn) {
            this.showTodoBtn.classList.remove('active');
        }
        
        if (this.currentMobileView === 'calendar') {
            this.calendarContainer.classList.add('show');
            this.schedulePanel.classList.add('hide');
            if (this.todoPanel) {
                this.todoPanel.style.display = 'none';
            }
            this.showCalendarBtn.classList.add('active');
        } else if (this.currentMobileView === 'todo') {
            this.calendarContainer.classList.remove('show');
            this.schedulePanel.classList.add('hide');
            if (this.todoPanel) {
                this.todoPanel.style.display = 'block';
            }
            if (this.showTodoBtn) {
                this.showTodoBtn.classList.add('active');
            }
        } else {
            // schedule
            this.calendarContainer.classList.remove('show');
            this.schedulePanel.classList.remove('hide');
            if (this.todoPanel) {
                this.todoPanel.style.display = 'none';
            }
            this.showScheduleBtn.classList.add('active');
        }
    }
    
    // 日付選択時にスマホではスケジュールビューに自動切り替え
    selectDate(date) {
        this.selectedDate = date;
        
        // スマホでカレンダー表示中に日付をクリックした場合、スケジュールビューに切り替え
        if (this.isMobile && this.currentMobileView === 'calendar') {
            this.showMobileSchedule();
        }
        
        this.render();
    }
    
    saveSchedules() {
        localStorage.setItem('schedules', JSON.stringify(this.schedules));
    }
}

// アプリケーションの初期化
let calendar;

document.addEventListener('DOMContentLoaded', () => {
    calendar = new Calendar();
});