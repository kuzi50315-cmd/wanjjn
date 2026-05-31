const Storage = {
    KEY: 'ai_growth_records',
    CATEGORIES_KEY: 'ai_growth_categories',

    getRecords() {
        try {
            const data = localStorage.getItem(this.KEY);
            return data ? JSON.parse(data) : [];
        } catch (e) {
            console.error('Storage get error:', e);
            return [];
        }
    },

    saveRecords(records) {
        try {
            localStorage.setItem(this.KEY, JSON.stringify(records));
            return true;
        } catch (e) {
            console.error('Storage save error:', e);
            return false;
        }
    },

    getCategories() {
        try {
            const data = localStorage.getItem(this.CATEGORIES_KEY);
            return data ? JSON.parse(data) : ['练胸', '练背', '练肩', '练腿', '腹肌', '背单词', '口语交流', '听力训练', 'AI基础', 'Prompt工程', 'AI工具', 'AI项目'];
        } catch (e) {
            return ['练胸', '练背', '练肩', '练腿', '腹肌', '背单词', '口语交流', '听力训练', 'AI基础', 'Prompt工程', 'AI工具', 'AI项目'];
        }
    },

    saveCategories(categories) {
        try {
            localStorage.setItem(this.CATEGORIES_KEY, JSON.stringify(categories));
            return true;
        } catch (e) {
            return false;
        }
    }
};

const Utils = {
    formatDate(date) {
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}.${month}.${day}`;
    },

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },

    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
};

const App = {
    editingRecordId: null,
    currentYear: new Date().getFullYear(),
    currentMonth: new Date().getMonth(),
    selectedDate: null,
    petMood: 'happy',

    init() {
        try {
            this.bindEvents();
            this.updateDisplay();
            this.renderCalendar();
            this.initPet();
            this.initParticles();
            this.checkAchievements();
        } catch (e) {
            console.error('App init error:', e);
        }
    },

    initParticles() {
        const canvas = document.getElementById('particle-canvas');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        let particles = [];
        const particleCount = 50;

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };

        resize();
        window.addEventListener('resize', resize);

        class Particle {
            constructor() {
                this.reset();
            }

            reset() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.size = Math.random() * 2 + 0.5;
                this.speedX = (Math.random() - 0.5) * 0.3;
                this.speedY = (Math.random() - 0.5) * 0.3;
                this.opacity = Math.random() * 0.5 + 0.1;
                this.hue = Math.random() > 0.8 ? 40 : 200;
            }

            update() {
                this.x += this.speedX;
                this.y += this.speedY;

                if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
                    this.reset();
                }
            }

            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                if (this.hue === 40) {
                    ctx.fillStyle = `rgba(255, 200, 100, ${this.opacity})`;
                } else {
                    ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
                }
                ctx.fill();
            }
        }

        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach(particle => {
                particle.update();
                particle.draw();
            });
            requestAnimationFrame(animate);
        };

        animate();
    },

    initPet() {
        try {
            const records = Storage.getRecords();
            const totalRecords = records.length;
            const evolution = this.getEvolution(totalRecords);

            this.updatePetDisplay(evolution);
            this.bindPetEvents();
        } catch (e) {
            console.error('Pet init error:', e);
        }
    },

    getEvolution(totalRecords) {
        const evolutions = [
            { level: 1, emoji: '🐣', name: '小鸡', minRecords: 0, nextExp: 7 },
            { level: 2, emoji: '🐥', name: '小鸡崽', minRecords: 7, nextExp: 14 },
            { level: 3, emoji: '🐕', name: '小狗', minRecords: 21, nextExp: 30 },
            { level: 4, emoji: '🐕‍🦺', name: '青春狗', minRecords: 51, nextExp: 50 },
            { level: 5, emoji: '🦮', name: '导盲犬', minRecords: 101, nextExp: 100 },
            { level: 6, emoji: '⭐', name: '明星狗', minRecords: 201, nextExp: null }
        ];

        let currentEvolution = evolutions[0];
        for (const evo of evolutions) {
            if (totalRecords >= evo.minRecords) {
                currentEvolution = evo;
            } else {
                break;
            }
        }

        return currentEvolution;
    },

    updatePetDisplay(evolution) {
        const records = Storage.getRecords();
        const totalRecords = records.length;

        document.getElementById('pet-emoji').textContent = evolution.emoji;
        document.getElementById('pet-name').textContent = evolution.name || '汪仔';
        document.getElementById('pet-level').textContent = `Lv.${evolution.level}`;

        let expPercent = 0;
        let expText = '';

        if (evolution.nextExp) {
            const currentExp = totalRecords - evolution.minRecords;
            const expNeeded = evolution.nextExp;
            expPercent = Math.min(100, (currentExp / expNeeded) * 100);
            expText = `${totalRecords} / ${evolution.minRecords + expNeeded} 次打卡`;
        } else {
            expPercent = 100;
            expText = `已满级！`;
        }

        document.getElementById('exp-fill').style.width = `${expPercent}%`;
        document.getElementById('exp-text').textContent = expText;

        const moods = ['happy', 'hungry', 'bored', 'excited'];
        this.petMood = moods[Math.floor(Math.random() * moods.length)];
        const moodEmojis = {
            happy: '😊',
            hungry: '😋',
            bored: '😐',
            excited: '🤩'
        };
        document.getElementById('pet-mood').textContent = moodEmojis[this.petMood];
    },

    bindPetEvents() {
        const feedBtn = document.getElementById('feed-btn');
        const playBtn = document.getElementById('play-btn');
        const petEmoji = document.getElementById('pet-emoji');

        if (feedBtn) {
            feedBtn.onclick = () => this.feedPet();
        }
        if (playBtn) {
            playBtn.onclick = () => this.playWithPet();
        }
        if (petEmoji) {
            petEmoji.onclick = () => this.petJump();
        }
    },

    feedPet() {
        const petEmoji = document.getElementById('pet-emoji');
        const petMessage = document.getElementById('pet-message');

        petEmoji.classList.add('wiggle');

        const messages = [
            '汪汪！好吃！',
            '谢谢投喂~',
            '主人最好了！',
            '好幸福呀~',
            '还要还要！'
        ];
        petMessage.textContent = messages[Math.floor(Math.random() * messages.length)];

        setTimeout(() => {
            petEmoji.classList.remove('wiggle');
        }, 2000);
    },

    playWithPet() {
        const petEmoji = document.getElementById('pet-emoji');
        const petMessage = document.getElementById('pet-message');

        petEmoji.classList.add('jump');

        const messages = [
            '太好玩啦！',
            '再来一次~',
            '汪汪汪！',
            '开心！',
            '爱我！'
        ];
        petMessage.textContent = messages[Math.floor(Math.random() * messages.length)];

        setTimeout(() => {
            petEmoji.classList.remove('jump');
        }, 500);
    },

    petJump() {
        const petEmoji = document.getElementById('pet-emoji');
        const petMessage = document.getElementById('pet-message');

        petEmoji.classList.add('jump');
        petMessage.textContent = '撸我！';

        setTimeout(() => {
            petEmoji.classList.remove('jump');
        }, 500);
    },

    checkAchievements() {
        const records = Storage.getRecords();
        const categories = records.map(r => r.category);
        const total = records.length;
        const streak = this.getStreak();

        const achievements = [
            { id: 'first-checkin', condition: total >= 1, name: '初次打卡' },
            { id: 'week-warrior', condition: streak >= 7, name: '连续7天' },
            { id: 'month-master', condition: streak >= 30, name: '连续30天' },
            { id: 'century', condition: total >= 100, name: '打卡100次' },
            { id: 'fitness-starter', condition: categories.some(c => ['练胸', '练背', '练肩', '练腿', '腹肌'].includes(c)), name: '健身达人' },
            { id: 'english-master', condition: categories.some(c => ['背单词', '口语交流', '听力训练', '阅读理解', '写作练习'].includes(c)), name: '英语达人' },
            { id: 'ai-explorer', condition: categories.some(c => ['AI基础', 'Prompt工程', 'AI工具', 'AI项目', 'AI学习'].includes(c)), name: 'AI探索者' },
            { id: 'all-rounder', condition: total >= 10 && categories.filter(c => ['练胸', '练背', '练肩', '练腿', '腹肌', '背单词', '口语交流', 'AI基础', 'Prompt工程'].includes(c)).length >= 5, name: '全能选手' }
        ];

        let unlockedCount = 0;
        achievements.forEach(achievement => {
            const badge = document.querySelector(`[data-id="${achievement.id}"]`);
            if (!badge) return;

            const wasLocked = badge.classList.contains('locked');

            if (achievement.condition) {
                badge.classList.remove('locked');
                badge.classList.add('unlocked');
                unlockedCount++;

                if (wasLocked) {
                    this.showAchievementUnlock(achievement);
                }
            } else {
                badge.classList.remove('unlocked');
                badge.classList.add('locked');
            }
        });

        const countEl = document.getElementById('achievements-count');
        if (countEl) {
            countEl.textContent = `${unlockedCount}/8`;
        }
    },

    showAchievementUnlock(achievement) {
        this.createConfetti();

        const toast = document.createElement('div');
        toast.className = 'achievement-toast';
        toast.innerHTML = `
            <span class="toast-icon">🏆</span>
            <span class="toast-text">解锁成就：${achievement.name}</span>
        `;
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: linear-gradient(135deg, rgba(30,30,30,0.95) 0%, rgba(20,20,20,0.95) 100%);
            border: 1px solid rgba(255,200,100,0.3);
            border-radius: 12px;
            padding: 16px 24px;
            display: flex;
            align-items: center;
            gap: 12px;
            z-index: 2000;
            animation: toastIn 0.5s ease;
        `;

        const style = document.createElement('style');
        style.textContent = `
            @keyframes toastIn {
                from { opacity: 0; transform: translateX(-50%) translateY(-20px); }
                to { opacity: 1; transform: translateX(-50%) translateY(0); }
            }
            .toast-icon { font-size: 24px; }
            .toast-text { font-size: 14px; color: #fff; }
        `;
        document.head.appendChild(style);
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'toastIn 0.3s ease reverse';
            setTimeout(() => toast.remove(), 300);
        }, 2500);
    },

    createConfetti() {
        const colors = ['#ff9500', '#ffcc00', '#ffffff', '#87ceeb', '#ff6b6b'];
        for (let i = 0; i < 30; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'confetti-particle';
            confetti.style.cssText = `
                left: ${Math.random() * 100}vw;
                top: ${Math.random() * 50}vh;
                width: ${Math.random() * 8 + 4}px;
                height: ${Math.random() * 8 + 4}px;
                background: ${colors[Math.floor(Math.random() * colors.length)]};
                border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
                animation-delay: ${Math.random() * 0.3}s;
            `;
            document.body.appendChild(confetti);
            setTimeout(() => confetti.remove(), 1500);
        }
    },

    checkEvolution(oldTotal, newTotal) {
        const oldEvo = this.getEvolution(oldTotal);
        const newEvo = this.getEvolution(newTotal);

        if (newEvo.level > oldEvo.level) {
            this.triggerEvolution(newEvo);
        }
    },

    triggerEvolution(evolution) {
        const petEmoji = document.getElementById('pet-emoji');
        const petMessage = document.getElementById('pet-message');

        petEmoji.classList.add('evolve');
        petMessage.textContent = `进化啦！变成${evolution.emoji}${evolution.name}！`;

        setTimeout(() => {
            petEmoji.classList.remove('evolve');
            this.updatePetDisplay(evolution);
        }, 1000);
    },

    bindEvents() {
        document.getElementById('start-record-btn').addEventListener('click', () => {
            this.openModal('record-modal');
        });

        document.getElementById('view-records-btn').addEventListener('click', () => {
            this.openModal('records-modal');
            this.renderRecords();
        });

        document.getElementById('view-stats-btn').addEventListener('click', () => {
            this.openModal('stats-modal');
            this.updateStats();
        });

        document.getElementById('close-record-modal').addEventListener('click', () => {
            this.closeModal('record-modal');
        });

        document.getElementById('close-records-modal').addEventListener('click', () => {
            this.closeModal('records-modal');
        });

        document.getElementById('close-stats-modal').addEventListener('click', () => {
            this.closeModal('stats-modal');
        });

        document.getElementById('close-edit-modal').addEventListener('click', () => {
            this.closeModal('edit-modal');
        });

        document.querySelectorAll('.modal-overlay').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('active');
                }
            });
        });

        document.getElementById('record-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveRecord();
        });

        document.getElementById('edit-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.updateRecord();
        });

        document.getElementById('prev-month').addEventListener('click', () => {
            this.prevMonth();
        });

        document.getElementById('next-month').addEventListener('click', () => {
            this.nextMonth();
        });
    },

    openModal(modalId) {
        document.getElementById(modalId).classList.add('active');
    },

    closeModal(modalId) {
        document.getElementById(modalId).classList.remove('active');
    },

    updateDisplay() {
        const today = Utils.formatDate(new Date());
        document.getElementById('current-date').textContent = today;

        const streak = this.calculateStreak();
        document.getElementById('streak-count').textContent = streak;

        this.updateCategories();
    },

    renderCalendar() {
        const records = Storage.getRecords();
        const recordDates = new Set(records.map(r => r.date));

        const year = this.currentYear;
        const month = this.currentMonth;

        const monthNames = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
        document.getElementById('calendar-title').textContent = `${year}年 ${monthNames[month]}`;

        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startDayOfWeek = firstDay.getDay();
        const daysInMonth = lastDay.getDate();

        const today = new Date();
        const todayStr = Utils.formatDate(today).replace(/\./g, '-');

        const grid = document.getElementById('calendar-grid');
        let html = '';

        for (let i = 0; i < startDayOfWeek; i++) {
            const prevMonthDay = new Date(year, month, -startDayOfWeek + i + 1);
            html += `<div class="calendar-day other-month">${prevMonthDay.getDate()}</div>`;
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            let classes = 'calendar-day';

            if (dateStr === todayStr) {
                classes += ' today';
            }

            if (recordDates.has(dateStr)) {
                classes += ' has-record';
            }

            if (this.selectedDate === dateStr) {
                classes += ' selected';
            }

            html += `<div class="${classes}" data-date="${dateStr}" onclick="App.selectDate('${dateStr}')">${day}</div>`;
        }

        const remainingDays = 42 - (startDayOfWeek + daysInMonth);
        for (let i = 1; i <= remainingDays; i++) {
            html += `<div class="calendar-day other-month">${i}</div>`;
        }

        grid.innerHTML = html;
    },

    prevMonth() {
        this.currentMonth--;
        if (this.currentMonth < 0) {
            this.currentMonth = 11;
            this.currentYear--;
        }
        this.renderCalendar();
    },

    nextMonth() {
        this.currentMonth++;
        if (this.currentMonth > 11) {
            this.currentMonth = 0;
            this.currentYear++;
        }
        this.renderCalendar();
    },

    selectDate(dateStr) {
        this.selectedDate = dateStr;
        this.renderCalendar();

        const records = Storage.getRecords();
        const dayRecords = records.filter(r => r.date === dateStr);

        if (dayRecords.length > 0) {
            this.showDayRecords(dateStr, dayRecords);
        }
    },

    showDayRecords(dateStr, records) {
        const dateFormatted = dateStr.replace(/-/g, '.');
        let html = `
            <div style="padding: 20px 0;">
                <div style="font-size: 14px; color: var(--text-secondary); margin-bottom: 20px;">${dateFormatted}</div>
        `;

        records.forEach(record => {
            html += `
                <div style="margin-bottom: 20px; padding-bottom: 20px; border-bottom: 1px solid var(--border-color);">
                    <div style="color: var(--text-secondary); margin-bottom: 8px;">${this.escapeHtml(record.category)}</div>
                    ${record.content ? `<div style="margin-bottom: 8px;">${this.escapeHtml(record.content)}</div>` : ''}
                    ${record.result ? `<div style="color: var(--text-secondary); font-size: 14px; margin-bottom: 8px;">成果：${this.escapeHtml(record.result)}</div>` : ''}
                    ${record.reflection ? `<div style="color: var(--text-muted); font-size: 13px;">感悟：${this.escapeHtml(record.reflection)}</div>` : ''}
                    <div style="margin-top: 12px;">
                        <button class="btn-edit" onclick="App.editRecordFromCalendar('${record.id}')" style="margin-right: 8px;">编辑</button>
                        <button class="btn-delete" onclick="App.deleteRecordFromCalendar('${record.id}')">删除</button>
                    </div>
                </div>
            `;
        });

        html += '</div>';

        const modal = document.createElement('div');
        modal.className = 'modal-overlay active';
        modal.id = 'day-records-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2>记录详情</h2>
                    <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
                </div>
                ${html}
            </div>
        `;
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.remove();
        });
        document.body.appendChild(modal);
    },

    editRecordFromCalendar(id) {
        document.getElementById('day-records-modal')?.remove();
        this.editRecord(id);
    },

    deleteRecordFromCalendar(id) {
        if (confirm('确定要删除这条记录吗？')) {
            let records = Storage.getRecords();
            records = records.filter(r => r.id !== id);
            Storage.saveRecords(records);
            this.renderCalendar();
            this.updateDisplay();
            this.initPet();
            document.getElementById('day-records-modal')?.remove();
            this.showToast('记录已删除');
        }
    },

    calculateStreak() {
        const records = Storage.getRecords();
        if (records.length === 0) return 0;

        const dates = [...new Set(records.map(r => r.date))].sort((a, b) => new Date(b) - new Date(a));

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        let streak = 0;
        let checkDate = new Date(today);

        for (let i = 0; i < dates.length; i++) {
            const dateStr = Utils.formatDate(checkDate).replace(/\./g, '-');
            const dateMatch = dates.find(d => d === dateStr);

            if (dateMatch) {
                streak++;
                checkDate.setDate(checkDate.getDate() - 1);
            } else if (i === 0) {
                checkDate.setDate(checkDate.getDate() - 1);
                const yesterdayStr = Utils.formatDate(checkDate).replace(/\./g, '-');
                if (dates.includes(yesterdayStr)) {
                    streak++;
                    checkDate.setDate(checkDate.getDate() - 1);
                } else {
                    break;
                }
            } else {
                break;
            }
        }

        return streak;
    },

    updateCategories() {
        const categories = Storage.getCategories();
        const datalist = document.getElementById('category-suggestions');
        datalist.innerHTML = categories.map(c => `<option value="${Utils.escapeHtml(c)}">`).join('');
    },

    saveRecord() {
        const records = Storage.getRecords();
        const category = document.getElementById('record-category').value.trim();
        const content = document.getElementById('record-content').value.trim();
        const result = document.getElementById('record-result').value.trim();
        const reflection = document.getElementById('record-reflection').value.trim();

        if (!category || !content) {
            return;
        }

        let categories = Storage.getCategories();
        if (category && !categories.includes(category)) {
            categories.push(category);
            Storage.saveCategories(categories);
            this.updateCategories();
        }

        const record = {
            id: Utils.generateId(),
            date: Utils.formatDate(new Date()).replace(/\./g, '-'),
            category: category,
            content: content,
            result: result,
            reflection: reflection,
            createdAt: new Date().toISOString()
        };

        records.push(record);
        Storage.saveRecords(records);
        const oldTotal = records.length - 1;

        document.getElementById('record-form').reset();
        this.closeModal('record-modal');
        this.updateDisplay();
        this.renderCalendar();
        this.initPet();
        this.checkAchievements();

        setTimeout(() => {
            this.checkEvolution(oldTotal, records.length);
        }, 500);

        document.querySelector('.main-container').classList.add('checkin-success');
        setTimeout(() => {
            document.querySelector('.main-container').classList.remove('checkin-success');
        }, 500);

        this.showToast('记录已保存');
    },

    renderRecords() {
        const records = Storage.getRecords();
        const container = document.getElementById('records-list');

        if (records.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📝</div>
                    <div class="empty-state-text">还没有记录，开始你的第一次成长记录吧</div>
                </div>
            `;
            return;
        }

        const sortedRecords = [...records].sort((a, b) => new Date(b.date) - new Date(a.date));

        let currentDate = '';
        let html = '';

        sortedRecords.forEach(record => {
            if (record.date !== currentDate) {
                if (currentDate !== '') {
                    html += '</div>';
                }
                currentDate = record.date;
                html += `
                    <div class="date-group">
                        <div class="record-date">${Utils.formatDate(record.date)}</div>
                `;
            }

            html += `
                <div class="record-item" data-id="${record.id}">
                    <div class="record-category" onclick="App.toggleRecord('${record.id}')">${Utils.escapeHtml(record.category)}</div>
                    <div class="record-details" id="details-${record.id}">
                        ${record.content ? `
                            <div class="record-content-item">
                                <div class="record-content-label">今日内容</div>
                                <div class="record-content-text">${Utils.escapeHtml(record.content)}</div>
                            </div>
                        ` : ''}
                        ${record.result ? `
                            <div class="record-content-item">
                                <div class="record-content-label">学习成果</div>
                                <div class="record-content-text">${Utils.escapeHtml(record.result)}</div>
                            </div>
                        ` : ''}
                        ${record.reflection ? `
                            <div class="record-content-item">
                                <div class="record-content-label">感悟</div>
                                <div class="record-content-text">${Utils.escapeHtml(record.reflection)}</div>
                            </div>
                        ` : ''}
                        <div class="record-actions">
                            <button class="btn-edit" onclick="App.editRecord('${record.id}')">编辑</button>
                            <button class="btn-delete" onclick="App.deleteRecord('${record.id}')">删除</button>
                        </div>
                    </div>
                </div>
            `;
        });

        if (currentDate !== '') {
            html += '</div>';
        }

        container.innerHTML = html;
    },

    toggleRecord(id) {
        const details = document.getElementById(`details-${id}`);
        const category = details.previousElementSibling;
        details.classList.toggle('show');
        category.classList.toggle('expanded');
    },

    editRecord(id) {
        const records = Storage.getRecords();
        const record = records.find(r => r.id === id);
        if (!record) return;

        this.editingRecordId = id;
        document.getElementById('edit-category').value = record.category;
        document.getElementById('edit-content').value = record.content;
        document.getElementById('edit-result').value = record.result || '';
        document.getElementById('edit-reflection').value = record.reflection || '';

        this.closeModal('records-modal');
        this.openModal('edit-modal');
    },

    updateRecord() {
        if (!this.editingRecordId) return;

        const records = Storage.getRecords();
        const index = records.findIndex(r => r.id === this.editingRecordId);
        if (index === -1) return;

        const category = document.getElementById('edit-category').value.trim();
        const content = document.getElementById('edit-content').value.trim();
        const result = document.getElementById('edit-result').value.trim();
        const reflection = document.getElementById('edit-reflection').value.trim();

        if (!category || !content) {
            return;
        }

        let categories = Storage.getCategories();
        if (category && !categories.includes(category)) {
            categories.push(category);
            Storage.saveCategories(categories);
            this.updateCategories();
        }

        records[index] = {
            ...records[index],
            category: category,
            content: content,
            result: result,
            reflection: reflection
        };

        Storage.saveRecords(records);
        this.closeModal('edit-modal');
        this.openModal('records-modal');
        this.renderRecords();
        this.renderCalendar();
        this.updateDisplay();
        this.showToast('记录已更新');
        this.editingRecordId = null;
    },

    deleteRecord(id) {
        if (confirm('确定要删除这条记录吗？')) {
            let records = Storage.getRecords();
            records = records.filter(r => r.id !== id);
            Storage.saveRecords(records);
            this.renderRecords();
            this.renderCalendar();
            this.updateDisplay();
            this.initPet();
            this.showToast('记录已删除');
        }
    },

    updateStats() {
        const records = Storage.getRecords();
        document.getElementById('total-records').textContent = records.length;
        document.getElementById('total-streak').textContent = this.calculateStreak();
    },

    showToast(message) {
        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed;
            bottom: 40px;
            left: 50%;
            transform: translateX(-50%);
            background: #333;
            color: #fff;
            padding: 12px 24px;
            border-radius: 6px;
            font-size: 14px;
            z-index: 2000;
            animation: fadeIn 0.3s ease;
        `;
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'fadeOut 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 2000);
    }
};

const style = document.createElement('style');
style.textContent = `
    @keyframes fadeIn {
        from { opacity: 0; transform: translateX(-50%) translateY(10px); }
        to { opacity: 1; transform: translateX(-50%) translateY(0); }
    }
    @keyframes fadeOut {
        from { opacity: 1; transform: translateX(-50%) translateY(0); }
        to { opacity: 0; transform: translateX(-50%) translateY(10px); }
    }
    .date-group {
        margin-bottom: 10px;
    }
`;
document.head.appendChild(style);

document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
