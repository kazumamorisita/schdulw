/**
 * イベント管理クラス
 */
class EventManager {
    constructor(calendar) {
        this.calendar = calendar;
    }
    
    /**
     * 全体のイベントバインディング
     */
    bindAllEvents() {
        // カレンダーのナビゲーション
        this.calendar.prevMonthBtn.addEventListener('click', () => this.calendar.previousMonth());
        this.calendar.nextMonthBtn.addEventListener('click', () => this.calendar.nextMonth());
        
        // 各マネージャーのイベントバインド
        this.calendar.scheduleManager.bindEvents();
        this.calendar.todoManager.bindEvents();
        this.calendar.imageManager.bindEvents();
        this.calendar.jobLabelManager.bindEvents();
        this.calendar.mobileManager.bindEvents();
        this.calendar.dataManager.bindEvents();
        
        // 通知設定イベント
        this.bindNotificationEvents();
    }
    
    /**
     * 通知設定イベントのバインディング
     */
    bindNotificationEvents() {
        const enableNotifications = document.getElementById('enableNotifications');
        const notificationOptions = document.getElementById('notificationOptions');
        const reminderTime = document.getElementById('reminderTime');
        const todoNotifications = document.getElementById('todoNotifications');
        const salaryNotifications = document.getElementById('salaryNotifications');
        const testNotification = document.getElementById('testNotification');
        
        // 通知有効/無効切り替え
        if (enableNotifications) {
            // 初期設定を読み込み
            const settings = this.calendar.notificationManager.settings;
            enableNotifications.checked = settings.enabled;
            notificationOptions.style.display = settings.enabled ? 'block' : 'none';
            reminderTime.value = settings.scheduleReminder;
            todoNotifications.checked = settings.todoReminder;
            salaryNotifications.checked = settings.salaryReminder;
            
            enableNotifications.addEventListener('change', async () => {
                if (enableNotifications.checked) {
                    const granted = await this.calendar.notificationManager.requestPermission();
                    if (granted) {
                        notificationOptions.style.display = 'block';
                    } else {
                        enableNotifications.checked = false;
                    }
                } else {
                    this.calendar.notificationManager.updateSettings({ enabled: false });
                    notificationOptions.style.display = 'none';
                }
            });
        }
        
        // リマインダー時間変更
        if (reminderTime) {
            reminderTime.addEventListener('change', () => {
                this.calendar.notificationManager.updateSettings({
                    scheduleReminder: parseInt(reminderTime.value)
                });
            });
        }
        
        // ToDo通知設定
        if (todoNotifications) {
            todoNotifications.addEventListener('change', () => {
                this.calendar.notificationManager.updateSettings({
                    todoReminder: todoNotifications.checked
                });
            });
        }
        
        // 給料通知設定
        if (salaryNotifications) {
            salaryNotifications.addEventListener('change', () => {
                this.calendar.notificationManager.updateSettings({
                    salaryReminder: salaryNotifications.checked
                });
            });
        }
        
        // テスト通知
        if (testNotification) {
            testNotification.addEventListener('click', () => {
                this.calendar.notificationManager.showTestNotification();
            });
        }
    }
}