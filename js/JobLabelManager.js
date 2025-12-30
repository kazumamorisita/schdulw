/**
 * バイトラベル・給料計算管理クラス
 */
class JobLabelManager {
    constructor(calendar) {
        this.calendar = calendar;
        this.jobLabels = JSON.parse(localStorage.getItem('jobLabels')) || {};
        this.initializeElements();
    }
    
    initializeElements() {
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
    }
    
    bindEvents() {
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
    }
    
    /**
     * バイトラベル機能の初期化
     */
    initialize() {
        // 支給日の選択肢を生成
        for (let day = 1; day <= 31; day++) {
            const option = new Option(`毎月${day}日`, day);
            this.paymentDay.appendChild(option);
        }
        
        this.updateJobLabelSelects();
        this.renderJobLabels();
        this.toggleSalarySettings();
    }
    
    /**
     * ジョブラベル選択肢の更新
     */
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
    
    /**
     * ジョブラベルリストの描画
     */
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
                <button class="delete-label-btn" onclick="window.calendar.jobLabelManager.deleteJobLabel('${id}')">削除</button>
            `;
            
            this.labelsList.appendChild(labelItem);
        });
    }
    
    /**
     * ジョブラベルモーダルの管理
     */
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
    
    /**
     * ジョブラベルの追加
     */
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
    
    /**
     * ジョブラベルの削除
     */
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
    
    /**
     * 給料期間の範囲を計算
     */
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
    
    /**
     * 支給予定の作成
     */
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
        
        const dateStr = Utils.dateToString(paymentDate);
        const paymentTitle = `💰 ${label.name} 給料 ${amount.toLocaleString()}円`;
        
        // 既存の支給予定をチェック
        if (!this.calendar.schedules[dateStr]) {
            this.calendar.schedules[dateStr] = [];
        }
        
        const listSchedules = this.calendar.schedules[dateStr];
        const existingPaymentIndex = listSchedules.findIndex(schedule => 
            schedule.includes(label.name) && schedule.includes('給料')
        );
        
        if (existingPaymentIndex !== -1) {
            // 既存の支給予定を上書き
            const oldAmount = listSchedules[existingPaymentIndex].match(/(\\d{1,3}(,\\d{3})*)/);
            const oldAmountStr = oldAmount ? oldAmount[0] : '0';
            listSchedules[existingPaymentIndex] = paymentTitle;
            console.log(`${Utils.formatDate(paymentDate)} の支給予定を更新: ${oldAmountStr}円 → ${amount.toLocaleString()}円`);
        } else {
            // 新しい支給予定を追加
            listSchedules.push(paymentTitle);
            console.log(`${Utils.formatDate(paymentDate)} に支給予定を追加: ${amount.toLocaleString()}円`);
        }
        
        this.calendar.saveSchedules();
        this.calendar.render(); // カレンダーを更新
    }
    
    /**
     * 支給予定の削除
     */
    removePaymentSchedule(year, month, label) {
        const paymentDate = new Date(year, month, label.paymentDay);
        const dateStr = Utils.dateToString(paymentDate);
        
        if (this.calendar.schedules[dateStr]) {
            const listSchedules = this.calendar.schedules[dateStr];
            const paymentIndex = listSchedules.findIndex(schedule => 
                schedule.includes(label.name) && schedule.includes('給料')
            );
            
            if (paymentIndex !== -1) {
                const removedAmount = listSchedules[paymentIndex].match(/(\\d{1,3}(,\\d{3})*)/);
                const removedAmountStr = removedAmount ? removedAmount[0] : '0';
                
                listSchedules.splice(paymentIndex, 1);
                
                // 空の日付は削除
                if (listSchedules.length === 0) {
                    delete this.calendar.schedules[dateStr];
                }
                
                console.log(`${Utils.formatDate(paymentDate)} の支給予定を削除: ${removedAmountStr}円`);
                this.calendar.saveSchedules();
                this.calendar.render();
            }
        }
    }
    
    /**
     * 給料設定セクションの表示切替
     */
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
    
    /**
     * コマ数セクションの表示切替
     */
    toggleClassCountSection() {
        const labelId = this.jobLabelSelect.value;
        if (labelId && this.jobLabels[labelId] && this.jobLabels[labelId].salaryType === 'class') {
            this.classCountSection.style.display = 'block';
        } else {
            this.classCountSection.style.display = 'none';
        }
    }
    
    /**
     * 編集モーダルのコマ数セクション表示切替
     */
    toggleEditClassCountSection() {
        const labelId = this.editJobLabelSelect.value;
        if (labelId && this.jobLabels[labelId] && this.jobLabels[labelId].salaryType === 'class') {
            this.editClassCountSection.style.display = 'block';
        } else {
            this.editClassCountSection.style.display = 'none';
        }
    }
    
    /**
     * コマ数取得
     */
    getClassCount() {
        const labelId = this.jobLabelSelect.value;
        if (labelId && this.jobLabels[labelId] && this.jobLabels[labelId].salaryType === 'class') {
            return parseInt(this.classCount.value) || 1;
        }
        return null;
    }
    
    /**
     * 編集時コマ数取得
     */
    getEditClassCount() {
        const labelId = this.editJobLabelSelect.value;
        if (labelId && this.jobLabels[labelId] && this.jobLabels[labelId].salaryType === 'class') {
            return parseInt(this.editClassCount.value) || 1;
        }
        return null;
    }
    
    /**
     * バイトラベル付き予定追加時の自動給料計算
     */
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
    
    /**
     * 指定月の給料計算
     */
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
            const dateStr = Utils.dateToString(d);
            const timeSchedules = this.calendar.schedules[dateStr + '_time'] || [];
            
            const daySchedules = timeSchedules.filter(schedule => schedule.jobLabel === labelId);
            
            for (const schedule of daySchedules) {
                const start = Utils.parseTime(schedule.startTime);
                const end = Utils.parseTime(schedule.endTime);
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
    
    /**
     * ラベルを取得
     */
    getLabel(labelId) {
        return this.jobLabels[labelId];
    }
    
    /**
     * すべてのラベルを取得
     */
    getAllLabels() {
        return this.jobLabels;
    }
}