/**
 * スマホUI管理クラス
 */
class MobileManager {
    constructor(calendar) {
        this.calendar = calendar;
        this.isMobile = window.innerWidth <= 768;
        this.currentMobileView = 'schedule'; // スマホではスケジュールを最初に表示
        this.settingsVisible = false; // PC表示での設定パネル表示状態
        this.initializeElements();
    }
    
    initializeElements() {
        // スマホナビゲーション要素
        this.mobileNav = document.getElementById('mobileNav');
        this.showCalendarBtn = document.getElementById('showCalendarBtn');
        this.showScheduleBtn = document.getElementById('showScheduleBtn');
        this.showTodoBtn = document.getElementById('showTodoBtn');
        this.showSettingsBtn = document.getElementById('showSettingsBtn');
        this.calendarContainer = document.getElementById('calendarContainer');
        this.schedulePanel = document.getElementById('schedulePanel');
        this.todoPanel = document.getElementById('todoPanel');
        this.settingsPanel = document.getElementById('settingsPanel');
        
        // メインコンテナの参照を追加
        this.mainContainer = document.querySelector('.container') || document.body;
    }
    
    bindEvents() {
        // スマホナビゲーションのイベント
        this.showCalendarBtn.addEventListener('click', () => this.showMobileCalendar());
        this.showScheduleBtn.addEventListener('click', () => this.showMobileSchedule());
        this.showTodoBtn.addEventListener('click', () => this.showMobileTodo());
        this.showSettingsBtn.addEventListener('click', () => this.showMobileSettings());
        
        // ウィンドウサイズ変更の監視
        window.addEventListener('resize', () => {
            const wasMobile = this.isMobile;
            this.isMobile = window.innerWidth <= 768;
            
            if (wasMobile !== this.isMobile) {
                this.updateMobileView();
            }
        });
        
        // 設定パネル内のナビゲーションボタン
        const closeSettingsBtn = document.getElementById('closeSettingsBtn');
        const settingsToCalendar = document.getElementById('settingsToCalendar');
        const settingsToSchedule = document.getElementById('settingsToSchedule');
        const settingsToTodo = document.getElementById('settingsToTodo');
        
        if (closeSettingsBtn) {
            closeSettingsBtn.addEventListener('click', () => {
                if (!this.isMobile) {
                    // PC表示では設定パネルを閉じる
                    this.settingsVisible = false;
                    this.settingsPanel.style.display = 'none';
                    this.mainContainer.classList.remove('settings-open');
                } else {
                    // モバイル表示では予定タブに戻る
                    this.showMobileSchedule();
                }
            });
        }
        
        if (settingsToCalendar) {
            settingsToCalendar.addEventListener('click', () => this.showMobileCalendar());
        }
        
        if (settingsToSchedule) {
            settingsToSchedule.addEventListener('click', () => this.showMobileSchedule());
        }
        
        if (settingsToTodo) {
            settingsToTodo.addEventListener('click', () => this.showMobileTodo());
        }
    }
    
    /**
     * スマホカレンダー表示
     */
    /**
     * スマホカレンダー表示
     */
    showMobileCalendar() {
        if (this.isMobile) {
            this.currentMobileView = 'calendar';
            this.updateMobileView();
        } else {
            // PC表示での表示切り替え
            this.calendarContainer.classList.add('show');
            this.schedulePanel.classList.add('hide');
            if (this.todoPanel) {
                this.todoPanel.style.display = 'none';
            }
            this.setActiveButton('calendar');
        }
    }
    
    /**
     * スマホスケジュール表示  
     */
    showMobileSchedule() {
        if (this.isMobile) {
            this.currentMobileView = 'schedule';
            this.updateMobileView();
        } else {
            // PC表示での表示切り替え
            this.calendarContainer.classList.remove('show');
            this.schedulePanel.classList.remove('hide');
            if (this.todoPanel) {
                this.todoPanel.style.display = 'none';
            }
            this.setActiveButton('schedule');
        }
    }
    
    /**
     * スマホToDo表示
     */    /**
     * スマホToDo表示
     */    showMobileTodo() {
        if (this.isMobile) {
            this.currentMobileView = 'todo';
            this.updateMobileView();
        } else {
            // PC表示での表示切り替え
            this.calendarContainer.classList.remove('show');
            this.schedulePanel.classList.add('hide');
            if (this.todoPanel) {
                this.todoPanel.style.display = 'block';
            }
            this.setActiveButton('todo');
        }
    }
    
    /**
     * スマホ設定表示
     */
    showMobileSettings() {
        if (this.isMobile) {
            this.currentMobileView = 'settings';
            this.updateMobileView();
        } else {
            // PC表示では設定パネルの表示/非表示を切り替え
            this.settingsVisible = !this.settingsVisible;
            if (this.settingsVisible) {
                this.settingsPanel.style.display = 'block';
                this.mainContainer.classList.add('settings-open');
            } else {
                this.settingsPanel.style.display = 'none';
                this.mainContainer.classList.remove('settings-open');
            }
        }
    }

    /**
     * アクティブボタンを設定するヘルパーメソッド
     */
    setActiveButton(activeView) {
        // すべてのボタンのactiveクラスを削除
        this.showCalendarBtn.classList.remove('active');
        this.showScheduleBtn.classList.remove('active');
        if (this.showTodoBtn) {
            this.showTodoBtn.classList.remove('active');
        }
        if (this.showSettingsBtn) {
            this.showSettingsBtn.classList.remove('active');
        }
        
        // アクティブボタンを設定
        switch(activeView) {
            case 'calendar':
                this.showCalendarBtn.classList.add('active');
                break;
            case 'schedule':
                this.showScheduleBtn.classList.add('active');
                break;
            case 'todo':
                if (this.showTodoBtn) {
                    this.showTodoBtn.classList.add('active');
                }
                break;
            case 'settings':
                if (this.showSettingsBtn) {
                    this.showSettingsBtn.classList.add('active');
                }
                break;
        }
    }
    
    /**
     * モバイルビューの更新
     */
    updateMobileView() {
        if (!this.isMobile) {
            // PC表示の場合もナビゲーションを表示
            this.mobileNav.style.display = 'flex';
            this.mobileNav.classList.add('pc-nav');
            
            // PC表示では設定パネルは手動制御なのでここでは変更しない
            // デフォルトでスケジュール表示
            this.calendarContainer.classList.remove('show');
            this.schedulePanel.classList.remove('hide');
            if (this.todoPanel) {
                this.todoPanel.style.display = 'none';
            }
            
            // PC用ナビゲーションボタンのスタイルをリセット
            this.showSettingsBtn.style.display = '';
            this.showSettingsBtn.style.position = '';
            this.showSettingsBtn.style.top = '';
            this.showSettingsBtn.style.right = '';
            this.showSettingsBtn.style.zIndex = '';
            
            // PC表示でのアクティブボタンを設定
            this.setActiveButton('schedule');
            return;
        } else {
            // モバイル表示の場合はpc-navクラスを削除
            this.mobileNav.classList.remove('pc-nav');
        }
        
        // スマホ表示の場合
        this.mobileNav.style.display = 'flex';
        
        // すべてのボタンのactiveクラスを削除
        this.showCalendarBtn.classList.remove('active');
        this.showScheduleBtn.classList.remove('active');
        if (this.showTodoBtn) {
            this.showTodoBtn.classList.remove('active');
        }
        if (this.showSettingsBtn) {
            this.showSettingsBtn.classList.remove('active');
        }
        
        if (this.currentMobileView === 'calendar') {
            this.calendarContainer.classList.add('show');
            this.schedulePanel.classList.add('hide');
            if (this.todoPanel) {
                this.todoPanel.style.display = 'none';
            }
            if (this.settingsPanel) {
                this.settingsPanel.style.display = 'none';
            }
            this.showCalendarBtn.classList.add('active');
        } else if (this.currentMobileView === 'todo') {
            this.calendarContainer.classList.remove('show');
            this.schedulePanel.classList.add('hide');
            if (this.todoPanel) {
                this.todoPanel.style.display = 'block';
            }
            if (this.settingsPanel) {
                this.settingsPanel.style.display = 'none';
            }
            if (this.showTodoBtn) {
                this.showTodoBtn.classList.add('active');
            }
        } else if (this.currentMobileView === 'settings') {
            this.calendarContainer.classList.remove('show');
            this.schedulePanel.classList.add('hide');
            if (this.todoPanel) {
                this.todoPanel.style.display = 'none';
            }
            if (this.settingsPanel) {
                this.settingsPanel.style.display = 'block';
            }
            if (this.showSettingsBtn) {
                this.showSettingsBtn.classList.add('active');
            }
        } else {
            // schedule
            this.calendarContainer.classList.remove('show');
            this.schedulePanel.classList.remove('hide');
            if (this.todoPanel) {
                this.todoPanel.style.display = 'none';
            }
            if (this.settingsPanel) {
                this.settingsPanel.style.display = 'none';
            }
            this.showScheduleBtn.classList.add('active');
        }
    }
    
    /**
     * 日付選択時にスマホではスケジュールビューに自動切り替え
     */
    handleDateSelection() {
        if (this.isMobile && this.currentMobileView === 'calendar') {
            this.showMobileSchedule();
        }
    }
    
    /**
     * モバイル判定
     */
    getIsMobile() {
        return this.isMobile;
    }
    
    /**
     * 現在のモバイルビューを取得
     */
    getCurrentMobileView() {
        return this.currentMobileView;
    }
}