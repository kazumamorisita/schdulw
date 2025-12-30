/**
 * スケジュール管理クラス
 */
class ScheduleManager {
    constructor(calendar) {
        this.calendar = calendar;
        this.currentView = 'list';
        this.editingScheduleIndex = null;
        this.currentEditDateStr = null;
        this.initializeElements();
    }
    
    initializeElements() {
        // スケジュール関連要素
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
        
        // メモ関連
        this.memoInput = document.getElementById('memoInput');
        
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
        this.saveScheduleBtn = document.getElementById('saveSchedule');
        this.deleteScheduleModalBtn = document.getElementById('deleteScheduleModal');
        this.cancelEditBtn = document.getElementById('cancelEdit');
        this.closeBtn = document.querySelector('.close');
    }
    
    bindEvents() {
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
        
        // モーダルのイベント
        this.closeBtn.addEventListener('click', () => this.closeModal());
        this.cancelEditBtn.addEventListener('click', () => this.closeModal());
        this.saveScheduleBtn.addEventListener('click', () => this.saveEditedSchedule());
        this.deleteScheduleModalBtn.addEventListener('click', () => this.deleteScheduleFromModal());
        
        // モーダル外クリックで閉じる
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.closeModal();
            }
        });
    }
    
    /**
     * 時間選択を初期化
     */
    initializeTimeSelects() {
        Utils.initializeTimeSelects(this.startHour, this.endHour, this.startMinute, this.endMinute);
        Utils.initializeTimeSelects(this.editStartHour, this.editEndHour, this.editStartMinute, this.editEndMinute);
    }
    
    /**
     * ビューの切り替え
     */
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
    
    /**
     * スケジュールの描画
     */
    renderSchedules() {
        if (!this.calendar.selectedDate) {
            this.calendar.selectedDateElement.textContent = '日付を選択してください';
            this.scheduleList.innerHTML = '';
            return;
        }
        
        const dateStr = Utils.dateToString(this.calendar.selectedDate);
        const year = this.calendar.selectedDate.getFullYear();
        const month = this.calendar.selectedDate.getMonth() + 1;
        const day = this.calendar.selectedDate.getDate();
        const weekday = Utils.getWeekdayName(this.calendar.selectedDate.getDay());
        
        this.calendar.selectedDateElement.textContent = `${year}年${month}月${day}日 (${weekday})`;
        
        const daySchedules = this.calendar.schedules[dateStr] || [];
        const dayTodos = this.calendar.todoManager.getTodosForDate(dateStr);
        
        let items = [];
        
        // 通常のスケジュールを追加
        daySchedules.forEach((schedule, index) => {
            items.push({
                type: 'schedule',
                content: `
                    <div class="schedule-item">
                        <span class="schedule-text">${schedule}</span>
                        <button class="delete-btn" onclick="window.calendar.scheduleManager.deleteSchedule('${dateStr}', ${index})">削除</button>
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
                             onclick="window.calendar.todoManager.toggleTodoCompletion('${todo.id}', '${dateStr}')"></div>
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
    
    /**
     * バーチカルビューの描画
     */
    renderVerticalView() {
        if (!this.calendar.selectedDate) return;
        
        const dateStr = Utils.dateToString(this.calendar.selectedDate);
        const timeSchedules = this.calendar.schedules[dateStr + '_time'] || [];
        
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
    
    /**
     * スケジュールブロック作成
     */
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
        
        if (schedule.jobLabel && this.calendar.jobLabelManager.getLabel(schedule.jobLabel)) {
            const jobIcon = document.createElement('span');
            jobIcon.className = 'indicator job-indicator';
            jobIcon.innerHTML = '💰';
            jobIcon.title = `バイト: ${this.calendar.jobLabelManager.getLabel(schedule.jobLabel).name}`;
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
    
    /**
     * 時間軸に基づくスケジュールブロック作成
     */
    createTimeBasedScheduleBlock(schedule, dateStr, index) {
        const block = this.createScheduleBlock(schedule, dateStr, index);
        
        const startTime = Utils.parseTime(schedule.startTime);
        const endTime = Utils.parseTime(schedule.endTime);
        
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
    
    /**
     * スケジュール追加
     */
    addSchedule() {
        if (!this.calendar.selectedDate) {
            alert('日付を選択してください');
            return;
        }
        
        const scheduleText = this.scheduleInput.value.trim();
        if (scheduleText === '') {
            alert('スケジュールを入力してください');
            return;
        }
        
        const dateStr = Utils.dateToString(this.calendar.selectedDate);
        
        if (!this.calendar.schedules[dateStr]) {
            this.calendar.schedules[dateStr] = [];
        }
        
        this.calendar.schedules[dateStr].push(scheduleText);
        this.calendar.saveSchedules();
        this.scheduleInput.value = '';
        this.calendar.render();
    }
    
    /**
     * 時間指定スケジュール追加
     */
    addTimeSchedule() {
        if (!this.calendar.selectedDate) {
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
        
        const dateStr = Utils.dateToString(this.calendar.selectedDate);
        const timeKey = dateStr + '_time';
        
        if (!this.calendar.schedules[timeKey]) {
            this.calendar.schedules[timeKey] = [];
        }
        
        const scheduleData = {
            startTime: startTime,
            endTime: endTime,
            title: title,
            memo: this.memoInput.value.trim() || '',
            images: this.calendar.imageManager.getCurrentImages(),
            jobLabel: this.calendar.jobLabelManager.jobLabelSelect.value || null,
            classCount: this.calendar.jobLabelManager.getClassCount()
        };
        
        this.calendar.schedules[timeKey].push(scheduleData);
        
        // 時間順でソート
        this.calendar.schedules[timeKey].sort((a, b) => a.startTime.localeCompare(b.startTime));
        
        this.calendar.saveSchedules();
        
        // 通知をスケジュール
        if (this.calendar.notificationManager && scheduleData.startTime) {
            const scheduleWithDate = { 
                ...scheduleData, 
                date: timeKey, 
                id: Date.now() + Math.random() 
            };
            this.calendar.notificationManager.scheduleNotification(scheduleWithDate);
        }
        
        this.timeScheduleInput.value = '';
        this.memoInput.value = '';
        this.calendar.imageManager.clearCurrentImages();
        this.renderVerticalView();
        this.calendar.render();
        
        // バイトラベルが設定されている場合、自動で給料計算を実行
        if (scheduleData.jobLabel) {
            console.log('予定追加日:', this.calendar.selectedDate, 'ラベル:', scheduleData.jobLabel);
            this.calendar.jobLabelManager.autoCalculateJobSalary(scheduleData.jobLabel, this.calendar.selectedDate);
        }
    }
    
    /**
     * スケジュール削除
     */
    deleteSchedule(dateStr, index) {
        if (this.calendar.schedules[dateStr]) {
            this.calendar.schedules[dateStr].splice(index, 1);
            
            if (this.calendar.schedules[dateStr].length === 0) {
                delete this.calendar.schedules[dateStr];
            }
            
            this.calendar.saveSchedules();
            this.calendar.render();
        }
    }
    
    /**
     * 時間指定スケジュール削除
     */
    deleteTimeSchedule(dateStr, index) {
        const timeKey = dateStr + '_time';
        if (this.calendar.schedules[timeKey]) {
            // 削除前にバイトラベル情報を取得
            const deletingSchedule = this.calendar.schedules[timeKey][index];
            const hasJobLabel = deletingSchedule && deletingSchedule.jobLabel;
            const jobLabelId = hasJobLabel ? deletingSchedule.jobLabel : null;
            
            console.log('予定削除:', dateStr, 'ラベル:', jobLabelId);
            
            this.calendar.schedules[timeKey].splice(index, 1);
            
            if (this.calendar.schedules[timeKey].length === 0) {
                delete this.calendar.schedules[timeKey];
            }
            
            this.calendar.saveSchedules();
            this.renderVerticalView();
            this.calendar.render();
            
            // バイトラベル付き予定が削除された場合、給料を再計算
            if (hasJobLabel) {
                console.log('バイト予定削除による給料再計算実行:', jobLabelId);
                this.calendar.jobLabelManager.autoCalculateJobSalary(jobLabelId, dateStr);
            }
        }
    }
    
    /**
     * スケジュールモーダルを開く
     */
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
        this.calendar.jobLabelManager.editJobLabelSelect.value = schedule.jobLabel || '';
        
        // コマ数の設定
        if (schedule.classCount && this.calendar.jobLabelManager.editClassCount) {
            this.calendar.jobLabelManager.editClassCount.value = schedule.classCount;
        }
        
        // コマ数セクション表示切替
        this.calendar.jobLabelManager.toggleEditClassCountSection();
        
        // 画像の設定
        this.calendar.imageManager.setEditImages(schedule.images);
        
        this.modal.classList.add('show');
    }
    
    /**
     * モーダルを閉じる
     */
    closeModal() {
        this.modal.classList.remove('show');
        this.editingScheduleIndex = null;
        this.currentEditDateStr = null;
    }
    
    /**
     * 編集されたスケジュールを保存
     */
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
        
        if (this.calendar.schedules[timeKey] && this.editingScheduleIndex !== null) {
            this.calendar.schedules[timeKey][this.editingScheduleIndex] = {
                startTime: startTime,
                endTime: endTime,
                title: title,
                memo: this.editMemo.value.trim() || '',
                images: this.calendar.imageManager.getCurrentEditImages(),
                jobLabel: this.calendar.jobLabelManager.editJobLabelSelect.value || null,
                classCount: this.calendar.jobLabelManager.getEditClassCount()
            };
            
            // 時間順でソート
            this.calendar.schedules[timeKey].sort((a, b) => a.startTime.localeCompare(b.startTime));
            
            this.calendar.saveSchedules();
            this.renderVerticalView();
            this.calendar.render();
            this.closeModal();
            
            // バイトラベルが設定されている場合、自動で給料計算を実行
            const updatedSchedule = this.calendar.schedules[timeKey][this.editingScheduleIndex];
            if (updatedSchedule && updatedSchedule.jobLabel) {
                const editDate = this.currentEditDateStr;
                console.log('予定編集日:', editDate, 'ラベル:', updatedSchedule.jobLabel);
                this.calendar.jobLabelManager.autoCalculateJobSalary(updatedSchedule.jobLabel, editDate);
            }
        }
    }
    
    /**
     * モーダルからスケジュール削除
     */
    deleteScheduleFromModal() {
        if (confirm('この予定を削除しますか？')) {
            this.deleteTimeSchedule(this.currentEditDateStr, this.editingScheduleIndex);
            this.closeModal();
        }
    }
    
    /**
     * 指定された日付にスケジュールがあるかチェック
     */
    hasSchedule(date) {
        const dateStr = Utils.dateToString(date);
        const hasListSchedule = this.calendar.schedules[dateStr] && this.calendar.schedules[dateStr].length > 0;
        const hasTimeSchedule = this.calendar.schedules[dateStr + '_time'] && this.calendar.schedules[dateStr + '_time'].length > 0;
        const hasTodoItem = this.calendar.todoManager.hasTodoForDate(dateStr);
        return hasListSchedule || hasTimeSchedule || hasTodoItem;
    }
}