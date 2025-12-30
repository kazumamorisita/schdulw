/**
 * ユーティリティ関数集
 */
class Utils {
    /**
     * 日付をYYYY-MM-DD形式の文字列に変換（タイムゾーンの影響を受けない）
     */
    static dateToString(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }
    
    /**
     * YYYY-MM-DD形式の文字列を日付オブジェクトに変換
     */
    static stringToDate(dateStr) {
        const [year, month, day] = dateStr.split('-').map(Number);
        return new Date(year, month - 1, day);
    }
    
    /**
     * 今日かどうか判定
     */
    static isToday(date) {
        const today = new Date();
        return Utils.isSameDate(date, today);
    }
    
    /**
     * 同じ日付かどうか判定
     */
    static isSameDate(date1, date2) {
        return date1.getFullYear() === date2.getFullYear() &&
               date1.getMonth() === date2.getMonth() &&
               date1.getDate() === date2.getDate();
    }
    
    /**
     * 曜日名を取得
     */
    static getWeekdayName(dayIndex) {
        const weekdays = ['日', '月', '火', '水', '木', '金', '土'];
        return weekdays[dayIndex];
    }
    
    /**
     * 時間文字列をパース
     */
    static parseTime(timeString) {
        const [hour, minute] = timeString.split(':').map(Number);
        return { hour, minute };
    }
    
    /**
     * 日付を表示用にフォーマット
     */
    static formatDateForDisplay(dateStr) {
        const date = Utils.stringToDate(dateStr);
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(today.getDate() + 1);
        
        const dateString = Utils.dateToString(date);
        const todayString = Utils.dateToString(today);
        const tomorrowString = Utils.dateToString(tomorrow);
        
        if (dateString === todayString) {
            return '今日';
        } else if (dateString === tomorrowString) {
            return '明日';
        } else {
            return `${date.getMonth() + 1}/${date.getDate()}`;
        }
    }
    
    /**
     * 日付フォーマット（YYYY/MM/DD形式）
     */
    static formatDate(date) {
        return `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`;
    }
    
    /**
     * 時間と分の選択肢を生成
     */
    static initializeTimeSelects(startHourEl, endHourEl, startMinuteEl, endMinuteEl) {
        // 時間選択肢を生成（6:00-23:00）
        for (let hour = 6; hour <= 23; hour++) {
            const hourOption1 = new Option(String(hour).padStart(2, '0'), hour);
            const hourOption2 = new Option(String(hour).padStart(2, '0'), hour);
            startHourEl.appendChild(hourOption1);
            endHourEl.appendChild(hourOption2);
        }
        
        // 分選択肢を生成（15分間隔）
        for (let minute = 0; minute < 60; minute += 15) {
            const minuteStr = String(minute).padStart(2, '0');
            const minuteOption1 = new Option(minuteStr, minute);
            const minuteOption2 = new Option(minuteStr, minute);
            startMinuteEl.appendChild(minuteOption1);
            endMinuteEl.appendChild(minuteOption2);
        }
        
        // デフォルト値設定
        startHourEl.value = 9;
        endHourEl.value = 10;
    }
}