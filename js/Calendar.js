/**
 * メインカレンダークラス
 */
class Calendar {
    constructor() {
        this.currentDate = new Date();
        this.selectedDate = null;
        this.schedules = JSON.parse(localStorage.getItem('schedules')) || {};
        
        this.initializeElements();
        this.initializeManagers();
        this.initializeView();
        this.bindEvents();
        this.render();
    }
    
    /**
     * DOM要素の初期化
     */
    initializeElements() {
        this.calendarDays = document.getElementById('calendarDays');
        this.currentMonthElement = document.getElementById('currentMonth');
        this.prevMonthBtn = document.getElementById('prevMonth');
        this.nextMonthBtn = document.getElementById('nextMonth');
        this.selectedDateElement = document.getElementById('selectedDate');
    }
    
    /**
     * マネージャークラスの初期化
     */
    initializeManagers() {
        this.todoManager = new TodoManager(this);
        this.imageManager = new ImageManager(this);
        this.jobLabelManager = new JobLabelManager(this);
        this.scheduleManager = new ScheduleManager(this);
        this.mobileManager = new MobileManager(this);
        this.dataManager = new DataManager(this);
        this.eventManager = new EventManager(this);
        this.notificationManager = new NotificationManager(this);
    }
    
    /**
     * 初期表示設定
     */
    initializeView() {
        // 今日の日付を初期選択
        this.selectedDate = new Date();
        
        // 時間選択の初期化
        this.scheduleManager.initializeTimeSelects();
        
        // バイトラベル機能の初期化
        this.jobLabelManager.initialize();
        
        // スマホの初期表示設定
        this.mobileManager.updateMobileView();
        
        // ToDoの初期表示
        this.todoManager.renderTodos();
    }
    
    /**
     * イベントバインディング
     */
    bindEvents() {
        this.eventManager.bindAllEvents();
    }
    
    /**
     * 全体のレンダリング
     */
    render() {
        this.renderHeader();
        this.renderCalendar();
        this.scheduleManager.renderSchedules();
    }
    
    /**
     * ヘッダーのレンダリング
     */
    renderHeader() {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth() + 1;
        this.currentMonthElement.textContent = `${year}年 ${month}月`;
    }
    
    /**
     * カレンダーのレンダリング
     */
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
            if (Utils.isToday(date)) {
                dayElement.classList.add('today');
            }
            
            // 選択された日付をハイライト
            if (this.selectedDate && Utils.isSameDate(date, this.selectedDate)) {
                dayElement.classList.add('selected');
            }
            
            // スケジュールがある日にマーク
            if (this.scheduleManager.hasSchedule(date)) {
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
    
    /**
     * 日付要素の作成
     */
    createDayElement(day, monthClass, date) {
        const dayElement = document.createElement('div');
        dayElement.className = `day ${monthClass}`;
        dayElement.dataset.date = Utils.dateToString(date);
        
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
    
    /**
     * 日付の予定を描画
     */
    renderDaySchedules(container, date) {
        const dateStr = Utils.dateToString(date);
        const listSchedules = this.schedules[dateStr] || [];
        const timeSchedules = this.schedules[dateStr + '_time'] || [];
        const todoItems = this.todoManager.getTodosForDate(dateStr);
        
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
            
            // タイトルのみを表示（時刻は非表示）
            const shortTitle = schedule.title.length > 12 ? 
                schedule.title.substring(0, 12) + '...' : schedule.title;
            miniSchedule.textContent = shortTitle;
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
    
    /**
     * 日付選択
     */
    selectDate(date) {
        this.selectedDate = date;
        
        // スマホでカレンダー表示中に日付をクリックした場合、スケジュールビューに切り替え
        if (this.mobileManager.getIsMobile() && this.mobileManager.getCurrentMobileView() === 'calendar') {
            this.mobileManager.showMobileSchedule();
        }
        
        this.render();
    }
    
    /**
     * 前の月に移動
     */
    previousMonth() {
        this.currentDate.setMonth(this.currentDate.getMonth() - 1);
        this.render();
    }
    
    /**
     * 次の月に移動
     */
    nextMonth() {
        this.currentDate.setMonth(this.currentDate.getMonth() + 1);
        this.render();
    }
    
    /**
     * スケジュール保存
     */
    saveSchedules() {
        localStorage.setItem('schedules', JSON.stringify(this.schedules));
    }
}

// アプリケーションの初期化
let calendar;

document.addEventListener('DOMContentLoaded', () => {
    calendar = new Calendar();
    // グローバルアクセス用
    window.calendar = calendar;
});