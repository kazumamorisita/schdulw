/**
 * 通知管理クラス
 */
class NotificationManager {
    constructor(calendar) {
        this.calendar = calendar;
        this.notificationPermission = 'default';
        this.scheduledNotifications = new Map();
        this.settings = {
            enabled: false,
            scheduleReminder: 15, // 分前
            todoReminder: true,
            salaryReminder: true
        };
        
        this.loadSettings();
        this.checkPermission();
    }
    
    /**
     * 設定をローカルストレージから読み込み
     */
    loadSettings() {
        const saved = localStorage.getItem('notificationSettings');
        if (saved) {
            this.settings = { ...this.settings, ...JSON.parse(saved) };
        }
    }
    
    /**
     * 設定をローカルストレージに保存
     */
    saveSettings() {
        localStorage.setItem('notificationSettings', JSON.stringify(this.settings));
    }
    
    /**
     * 通知許可状況を確認
     */
    async checkPermission() {
        if ('Notification' in window) {
            this.notificationPermission = Notification.permission;
            return this.notificationPermission === 'granted';
        }
        return false;
    }
    
    /**
     * 通知許可を要求
     */
    async requestPermission() {
        if ('Notification' in window) {
            const permission = await Notification.requestPermission();
            this.notificationPermission = permission;
            
            if (permission === 'granted') {
                this.settings.enabled = true;
                this.saveSettings();
                this.showNotification('通知が有効になりました', {
                    body: '予定やToDoのリマインダーを受け取れます',
                    tag: 'permission-granted'
                });
                return true;
            } else if (permission === 'denied') {
                this.settings.enabled = false;
                this.saveSettings();
                alert('通知が無効になっています。ブラウザの設定から通知を許可してください。');
            }
        }
        return false;
    }
    
    /**
     * 通知を表示
     */
    showNotification(title, options = {}) {
        console.log('showNotification called:', title, options);
        
        if (!this.settings.enabled || this.notificationPermission !== 'granted') {
            console.log('通知が無効またはアクセス許可なし:', this.settings.enabled, this.notificationPermission);
            return;
        }
        
        try {
            const notification = new Notification(title, {
                body: options.body || '',
                icon: options.icon || 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%233498db"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>',
                tag: options.tag || 'schedule',
                requireInteraction: options.requireInteraction || false,
                silent: options.silent || false
            });
            
            console.log('Notification object created:', notification);
            
            // 通知イベントのログ
            notification.onshow = () => {
                console.log('通知が表示されました:', title);
            };
            
            notification.onerror = (error) => {
                console.error('通知エラー:', error);
            };
            
            notification.onclose = () => {
                console.log('通知が閉じられました:', title);
            };
            
            // クリック時の動作
            notification.onclick = () => {
                console.log('通知がクリックされました:', title);
                window.focus();
                notification.close();
                if (options.onClick) {
                    options.onClick();
                }
            };
            
            // 自動で閉じる（長めに設定）
            setTimeout(() => {
                if (notification) {
                    console.log('通知を自動クローズ:', title);
                    notification.close();
                }
            }, options.duration || 15000); // 15秒に延長
            
            return notification;
            
        } catch (error) {
            console.error('通知作成エラー:', error);
            // フォールバック: ブラウザのアラート
            alert(`通知: ${title}\n${options.body || ''}`);
        }
    }
    
    /**
     * 予定の通知をスケジュール
     */
    scheduleNotification(schedule) {
        if (!this.settings.enabled || !schedule.startTime) return;
        
        const scheduleDate = new Date(schedule.date);
        const [hours, minutes] = schedule.startTime.split(':').map(Number);
        const scheduleTime = new Date(scheduleDate);
        scheduleTime.setHours(hours, minutes, 0, 0);
        
        // リマインダー通知（設定した分数前）
        const reminderTime = new Date(scheduleTime);
        reminderTime.setMinutes(reminderTime.getMinutes() - this.settings.scheduleReminder);
        
        this.scheduleNotificationAt(reminderTime, () => {
            this.showNotification('📅 予定開始まで' + this.settings.scheduleReminder + '分です', {
                body: `${schedule.title}\n${schedule.startTime}${schedule.endTime ? ' - ' + schedule.endTime : ''}`,
                tag: `reminder-${schedule.id}`,
                requireInteraction: true,
                onClick: () => {
                    // 日付文字列からDateオブジェクトを作成して選択
                    const [year, month, day] = schedule.date.split('-').map(Number);
                    this.calendar.selectedDate = new Date(year, month - 1, day);
                    this.calendar.render();
                }
            });
        });
        
        // 開始時刻通知
        this.scheduleNotificationAt(scheduleTime, () => {
            this.showNotification('🕐 予定開始時刻です', {
                body: `${schedule.title}\n今すぐ開始してください`,
                tag: `start-${schedule.id}`,
                requireInteraction: true,
                onClick: () => {
                    // 日付文字列からDateオブジェクトを作成して選択
                    const [year, month, day] = schedule.date.split('-').map(Number);
                    this.calendar.selectedDate = new Date(year, month - 1, day);
                    this.calendar.render();
                }
            });
        });
    }
    
    /**
     * ToDo期限通知をスケジュール
     */
    scheduleTodoNotification(todo) {
        if (!this.settings.enabled || !this.settings.todoReminder || !todo.dueDate) return;
        
        const dueDate = new Date(todo.dueDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        // 期限当日の朝9時に通知
        if (dueDate.toDateString() === today.toDateString()) {
            const notifyTime = new Date(dueDate);
            notifyTime.setHours(9, 0, 0, 0);
            
            if (new Date() < notifyTime) {
                this.scheduleNotificationAt(notifyTime, () => {
                    this.showNotification('✅ 今日が期限のToDoがあります', {
                        body: todo.title,
                        tag: `todo-${todo.id}`,
                        requireInteraction: true
                    });
                });
            }
        }
        
        // 期限1日前の夕方18時に通知
        const oneDayBefore = new Date(dueDate);
        oneDayBefore.setDate(oneDayBefore.getDate() - 1);
        oneDayBefore.setHours(18, 0, 0, 0);
        
        if (new Date() < oneDayBefore) {
            this.scheduleNotificationAt(oneDayBefore, () => {
                this.showNotification('⏰ ToDo期限が近づいています', {
                    body: `${todo.title}\n明日が期限です`,
                    tag: `todo-reminder-${todo.id}`,
                    requireInteraction: true
                });
            });
        }
    }
    
    /**
     * 指定時刻に通知をスケジュール
     */
    scheduleNotificationAt(time, callback) {
        const now = new Date();
        const delay = time.getTime() - now.getTime();
        
        if (delay > 0) {
            const timeoutId = setTimeout(callback, delay);
            this.scheduledNotifications.set(time.getTime(), timeoutId);
        }
    }
    
    /**
     * 給料支給日通知をスケジュール
     */
    scheduleSalaryNotification(paymentDate, amount, jobLabel) {
        if (!this.settings.enabled || !this.settings.salaryReminder) return;
        
        const notifyTime = new Date(paymentDate);
        notifyTime.setHours(10, 0, 0, 0);
        
        this.scheduleNotificationAt(notifyTime, () => {
            this.showNotification('💰 給料支給日です', {
                body: `${jobLabel}: ¥${amount.toLocaleString()}\nお疲れさまでした！`,
                tag: `salary-${jobLabel}`,
                requireInteraction: true
            });
        });
    }
    
    /**
     * スケジュールされた通知をクリア
     */
    clearScheduledNotifications() {
        this.scheduledNotifications.forEach(timeoutId => {
            clearTimeout(timeoutId);
        });
        this.scheduledNotifications.clear();
    }
    
    /**
     * 通知設定を更新
     */
    updateSettings(newSettings) {
        this.settings = { ...this.settings, ...newSettings };
        this.saveSettings();
        
        // 設定変更時に既存の通知をクリアして再スケジュール
        this.clearScheduledNotifications();
        this.rescheduleAllNotifications();
    }
    
    /**
     * すべての通知を再スケジュール
     */
    rescheduleAllNotifications() {
        if (!this.settings.enabled) return;
        
        // 予定の通知を再スケジュール
        Object.entries(this.calendar.schedules).forEach(([dateKey, daySchedules]) => {
            daySchedules.forEach(schedule => {
                if (schedule.startTime) {
                    // 日付情報を追加してスケジュール
                    const scheduleWithDate = {
                        ...schedule,
                        date: dateKey
                    };
                    this.scheduleNotification(scheduleWithDate);
                }
            });
        });
        
        // ToDoの通知を再スケジュール
        if (this.calendar.todoManager && this.calendar.todoManager.todos) {
            // todosはオブジェクト形式（日付: [todo配列]）
            Object.entries(this.calendar.todoManager.todos).forEach(([dueDate, todoList]) => {
                if (Array.isArray(todoList)) {
                    todoList.forEach(todo => {
                        this.scheduleTodoNotification({
                            ...todo,
                            dueDate: dueDate
                        });
                    });
                }
            });
        }
    }
    
    /**
     * テスト通知を表示
     */
    showTestNotification() {
        console.log('テスト通知実行開始');
        console.log('通知許可状態:', this.notificationPermission);
        console.log('通知設定:', this.settings);
        console.log('Notification in window:', 'Notification' in window);
        
        if (!('Notification' in window)) {
            alert('このブラウザは通知機能をサポートしていません。');
            return;
        }
        
        if (this.notificationPermission === 'denied') {
            alert('通知が拒否されています。ブラウザの設定から通知を許可してください。\n\n設定方法:\n1. アドレスバーの左側の🔒アイコンをクリック\n2. 通知を「許可」に変更');
            return;
        }
        
        if (this.notificationPermission === 'default') {
            alert('通知許可を求めます。「許可」をクリックしてください。');
            this.requestPermission().then(granted => {
                if (granted) {
                    this.showTestNotification();
                }
            });
            return;
        }
        
        if (!this.settings.enabled) {
            alert('通知が無効になっています。設定で「ブラウザ通知を有効にする」をチェックしてください。');
            return;
        }
        
        // file://プロトコルの警告
        if (window.location.protocol === 'file:') {
            console.warn('file://プロトコルでは通知が制限される場合があります');
            alert('ローカルファイル(file://)では通知が制限される場合があります。\n\nHTTPサーバーでの実行を推奨します:\n1. PowerShellで: python -m http.server 8000\n2. ブラウザで: http://localhost:8000 にアクセス');
        }
        
        alert('✅ 通知機能は正常に動作しています！\n\n【重要】ブラウザがアクティブな状態では通知が表示されません。\n\n確認方法：\n1. このOKボタンをクリック\n2. ブラウザを最小化\n3. 5秒後に通知が表示されます');
        
        // 5秒後に通知を表示（ユーザーがブラウザを最小化する時間を作る）
        setTimeout(() => {
            console.log('遅延通知表示実行中...');
            const notification = this.showNotification('🔔 テスト通知（遅延表示）', {
                body: '通知機能が正常に動作しています！\nブラウザを最小化した状態で確認してください\n時刻: ' + new Date().toLocaleTimeString(),
                tag: 'test-delayed',
                requireInteraction: true, // ユーザーがクリックするまで表示
                duration: 30000 // 30秒表示
            });
        }, 5000);
        
        console.log('通知表示実行中...');
        const notification = this.showNotification('🔔 テスト通知', {
            body: '通知機能が正常に動作しています\nプロトコル: ' + window.location.protocol + '\n時刻: ' + new Date().toLocaleTimeString(),
            tag: 'test',
            requireInteraction: false
        });
        
        // フォールバック: 通知が表示されない場合の代替手段
        setTimeout(() => {
            console.log('テスト通知完了');
            // 画面上での視覚的な確認
            const testBtn = document.getElementById('testNotification');
            if (testBtn) {
                const originalText = testBtn.textContent;
                testBtn.textContent = '✅ 通知送信完了';
                testBtn.style.background = '#27ae60';
                setTimeout(() => {
                    testBtn.textContent = originalText;
                    testBtn.style.background = '#f39c12';
                }, 3000);
            }
        }, 1000);
    }
    
    /**
     * 通知設定が有効かチェック
     */
    isEnabled() {
        return this.settings.enabled && this.notificationPermission === 'granted';
    }
}