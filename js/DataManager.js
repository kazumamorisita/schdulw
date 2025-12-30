/**
 * データ管理クラス - エクスポート/インポート機能
 */
class DataManager {
    constructor(calendar) {
        this.calendar = calendar;
        this.initializeElements();
    }
    
    initializeElements() {
        this.exportBtn = document.getElementById('exportData');
        this.importBtn = document.getElementById('importData');
        this.importFileInput = document.getElementById('importFileInput');
    }
    
    bindEvents() {
        this.exportBtn.addEventListener('click', () => this.exportData());
        this.importBtn.addEventListener('click', () => this.importFileInput.click());
        this.importFileInput.addEventListener('change', (e) => this.handleImportFile(e));
    }
    
    /**
     * 全データをエクスポート
     */
    exportData() {
        const allData = {
            version: "1.0",
            exportDate: new Date().toISOString(),
            data: {
                schedules: this.calendar.schedules || {},
                jobLabels: this.calendar.jobLabelManager.jobLabels || {},
                todos: this.calendar.todoManager.todos || {}
            }
        };
        
        // JSONファイルとしてダウンロード
        const jsonString = JSON.stringify(allData, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `schedule_backup_${this.formatDateForFilename(new Date())}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        URL.revokeObjectURL(url);
        
        console.log('データエクスポート完了:', allData);
        alert('スケジュールデータをエクスポートしました！');
    }
    
    /**
     * データをインポート
     */
    handleImportFile(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        if (file.type !== 'application/json' && !file.name.endsWith('.json')) {
            alert('JSONファイルを選択してください。');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importedData = JSON.parse(e.target.result);
                this.importData(importedData);
            } catch (error) {
                console.error('JSONパースエラー:', error);
                alert('ファイルの形式が正しくありません。');
            }
        };
        reader.readAsText(file);
        
        // ファイル選択をリセット
        event.target.value = '';
    }
    
    /**
     * インポートデータの処理
     */
    importData(importedData) {
        try {
            // データ形式の検証
            if (!this.validateImportData(importedData)) {
                alert('データ形式が正しくありません。');
                return;
            }
            
            // 確認ダイアログ
            if (!confirm('現在のデータが上書きされます。続行しますか？\\n\\n※バックアップを取ることをお勧めします。')) {
                return;
            }
            
            const data = importedData.data;
            
            // データの復元
            this.calendar.schedules = data.schedules || {};
            this.calendar.jobLabelManager.jobLabels = data.jobLabels || {};
            this.calendar.todoManager.todos = data.todos || {};
            
            // ローカルストレージに保存
            this.calendar.saveSchedules();
            this.calendar.jobLabelManager.saveJobLabels();
            this.calendar.todoManager.saveTodos();
            
            // UI の再描画
            this.calendar.jobLabelManager.updateJobLabelSelects();
            this.calendar.jobLabelManager.renderJobLabels();
            this.calendar.todoManager.renderTodos();
            this.calendar.render();
            
            console.log('データインポート完了:', importedData);
            alert(`データを正常にインポートしました！\\n\\nエクスポート日時: ${this.formatImportDate(importedData.exportDate)}`);
            
        } catch (error) {
            console.error('インポートエラー:', error);
            alert('データのインポートに失敗しました。');
        }
    }
    
    /**
     * インポートデータの検証
     */
    validateImportData(data) {
        if (!data || typeof data !== 'object') return false;
        if (!data.data || typeof data.data !== 'object') return false;
        
        const requiredFields = ['schedules', 'jobLabels', 'todos'];
        for (const field of requiredFields) {
            if (!data.data.hasOwnProperty(field)) return false;
        }
        
        return true;
    }
    
    /**
     * ファイル名用の日付フォーマット
     */
    formatDateForFilename(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hour = String(date.getHours()).padStart(2, '0');
        const minute = String(date.getMinutes()).padStart(2, '0');
        
        return `${year}${month}${day}_${hour}${minute}`;
    }
    
    /**
     * インポート日時の表示用フォーマット
     */
    formatImportDate(dateStr) {
        if (!dateStr) return '不明';
        
        try {
            const date = new Date(dateStr);
            return `${date.getFullYear()}/${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
        } catch {
            return '不明';
        }
    }
    
    /**
     * データ統計情報の取得
     */
    getDataStats() {
        const scheduleCount = Object.keys(this.calendar.schedules).length;
        const jobLabelCount = Object.keys(this.calendar.jobLabelManager.jobLabels).length;
        const todoCount = Object.values(this.calendar.todoManager.todos).reduce((total, todos) => total + todos.length, 0);
        
        return {
            schedules: scheduleCount,
            jobLabels: jobLabelCount,
            todos: todoCount
        };
    }
}