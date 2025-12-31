// Supabase 配置
const SUPABASE_URL = 'https://jmoehwbotinidluqhquw.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imptb2Vod2JvdGluaWRsdXFocXV3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcwOTc3MDMsImV4cCI6MjA4MjY3MzcwM30.q6aGMGJ4jI23k1LUn69bFpVgbK7-GRasWu2G7ELk9WA';
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// 全局变量
let allUsers = [];

// 页面加载时初始化
document.addEventListener('DOMContentLoaded', function() {
    loadUserDataFromSupabase();
    updateDashboard();
    initFilters();
});

// 从 Supabase 加载用户数据
async function loadUserDataFromSupabase() {
    try {
        const { data, error } = await supabase
            .from('mbti_users')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('加载失败:', error);
            return;
        }

        // 转换数据格式以兼容原有代码
        allUsers = data.map(user => ({
            mbti: user.mbti_type,
            gender: user.gender,
            matchGender: user.match_preference,
            contact: user.contact_info,
            ip: user.ip_address,
            timestamp: user.created_at,
            id: user.id
        }));

        // 同时备份到本地存储
        localStorage.setItem('mbtiUsers', JSON.stringify(allUsers));
    } catch (e) {
        console.error('加载用户数据失败:', e);
        // 降级到本地存储
        loadUserData();
    }
}

// 从本地存储加载用户数据(备用)
function loadUserData() {
    try {
        const data = localStorage.getItem('mbtiUsers');
        allUsers = data ? JSON.parse(data) : [];
    } catch (e) {
        allUsers = [];
    }
}

// 显示指定页面
function showSection(sectionId) {
    // 更新侧边栏激活状态
    document.querySelectorAll('.sidebar nav li').forEach(li => {
        li.classList.remove('active');
    });
    event.currentTarget.parentElement.classList.add('active');
    
    // 更新页面标题
    const titles = {
        'dashboard': '数据概览',
        'users': '用户列表',
        'matches': '匹配推荐',
        'stats': '统计分析'
    };
    document.getElementById('page-title').textContent = titles[sectionId];
    
    // 显示对应页面
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(sectionId).classList.add('active');
    
    // 重新加载数据
    loadUserData();
    
    // 根据页面类型更新内容
    switch(sectionId) {
        case 'dashboard':
            updateDashboard();
            break;
        case 'users':
            updateUsersTable();
            break;
        case 'matches':
            loadUserDataFromSupabase().then(() => updateMatchSelector());
            break;
        case 'stats':
            updateStats();
            break;
    }
}

// 更新仪表盘
function updateDashboard() {
    loadUserData();
    
    const totalUsers = allUsers.length;
    const maleUsers = allUsers.filter(u => u.gender === 'male').length;
    const femaleUsers = allUsers.filter(u => u.gender === 'female').length;
    
    const today = new Date().toDateString();
    const todayUsers = allUsers.filter(u => {
        const userDate = new Date(u.timestamp).toDateString();
        return userDate === today;
    }).length;
    
    document.getElementById('total-users').textContent = totalUsers;
    document.getElementById('male-users').textContent = maleUsers;
    document.getElementById('female-users').textContent = femaleUsers;
    document.getElementById('today-users').textContent = todayUsers;
    
    // 更新MBTI分布
    updateMBTIDistribution();
    
    // 更新性别分布
    updateGenderDistribution();
    
    // 更新最近用户
    updateRecentUsers();
}

// 更新MBTI分布
function updateMBTIDistribution() {
    const container = document.getElementById('mbti-distribution');
    const mbtiCounts = {};
    
    allUsers.forEach(user => {
        mbtiCounts[user.mbti] = (mbtiCounts[user.mbti] || 0) + 1;
    });
    
    let html = '';
    const mbtiTypes = ['ISTJ', 'ISFJ', 'INFJ', 'INTJ', 'ISTP', 'ISFP', 'INFP', 'INTP', 'ESTP', 'ESFP', 'ENFP', 'ENTP', 'ESTJ', 'ESFJ', 'ENFJ', 'ENTJ'];
    
    mbtiTypes.forEach(type => {
        const count = mbtiCounts[type] || 0;
        html += `
            <div class="mbti-item">
                <div class="mbti-badge">${type}</div>
                <div class="mbti-count">${count}人</div>
            </div>
        `;
    });
    
    container.innerHTML = html || '<p class="placeholder">暂无数据</p>';
}

// 更新性别分布
function updateGenderDistribution() {
    const container = document.getElementById('gender-distribution');
    const maleCount = allUsers.filter(u => u.gender === 'male').length;
    const femaleCount = allUsers.filter(u => u.gender === 'female').length;
    
    container.innerHTML = `
        <div class="gender-item">
            <div class="gender-icon">👨</div>
            <div class="gender-count">${maleCount}</div>
            <div class="gender-label">男性用户</div>
        </div>
        <div class="gender-item">
            <div class="gender-icon">👩</div>
            <div class="gender-count">${femaleCount}</div>
            <div class="gender-label">女性用户</div>
        </div>
    `;
}

// 更新最近用户
function updateRecentUsers() {
    const tbody = document.getElementById('recent-users-table');
    const recentUsers = [...allUsers].reverse().slice(0, 5);
    
    if (recentUsers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:#999;">暂无数据</td></tr>';
        return;
    }
    
    tbody.innerHTML = recentUsers.map(user => `
        <tr>
            <td><strong>${user.mbti}</strong></td>
            <td>${user.gender === 'male' ? '男' : '女'}</td>
            <td>${escapeHtml(user.contact)}</td>
            <td>${escapeHtml(user.ip)}</td>
            <td>${formatDate(user.timestamp)}</td>
        </tr>
    `).join('');
}

// 初始化筛选器
function initFilters() {
    const mbtiSelect = document.getElementById('filter-mbti');
    const mbtiTypes = ['ISTJ', 'ISFJ', 'INFJ', 'INTJ', 'ISTP', 'ISFP', 'INFP', 'INTP', 'ESTP', 'ESFP', 'ENFP', 'ENTP', 'ESTJ', 'ESFJ', 'ENFJ', 'ENTJ'];
    
    mbtiTypes.forEach(type => {
        const option = document.createElement('option');
        option.value = type;
        option.textContent = type;
        mbtiSelect.appendChild(option);
    });
}

// 更新用户列表
function updateUsersTable() {
    loadUserData();
    
    const tbody = document.getElementById('users-table');
    
    if (allUsers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:#999;">暂无数据</td></tr>';
        return;
    }
    
    // 按时间倒序排列
    const sortedUsers = [...allUsers].reverse();
    
    tbody.innerHTML = sortedUsers.map((user, index) => `
        <tr>
            <td><strong>${user.mbti}</strong></td>
            <td>${user.gender === 'male' ? '男' : '女'}</td>
            <td>${escapeHtml(user.contact)}</td>
            <td>${escapeHtml(user.ip)}</td>
            <td>${formatDate(user.timestamp)}</td>
            <td>
                <button class="btn danger sm" onclick="deleteUser(${allUsers.length - 1 - index})">删除</button>
            </td>
        </tr>
    `).join('');
}

// 筛选用户
function filterUsers() {
    const searchTerm = document.getElementById('search-input').value.toLowerCase();
    const genderFilter = document.getElementById('filter-gender').value;
    const mbtiFilter = document.getElementById('filter-mbti').value;
    
    let filteredUsers = allUsers;
    
    if (searchTerm) {
        filteredUsers = filteredUsers.filter(user => 
            user.contact.toLowerCase().includes(searchTerm) ||
            user.mbti.toLowerCase().includes(searchTerm)
        );
    }
    
    if (genderFilter) {
        filteredUsers = filteredUsers.filter(user => user.gender === genderFilter);
    }
    
    if (mbtiFilter) {
        filteredUsers = filteredUsers.filter(user => user.mbti === mbtiFilter);
    }
    
    // 显示筛选结果
    const tbody = document.getElementById('users-table');
    
    if (filteredUsers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:#999;">未找到匹配的用户</td></tr>';
        return;
    }
    
    tbody.innerHTML = filteredUsers.map((user, index) => `
        <tr>
            <td><strong>${user.mbti}</strong></td>
            <td>${user.gender === 'male' ? '男' : '女'}</td>
            <td>${escapeHtml(user.contact)}</td>
            <td>${escapeHtml(user.ip)}</td>
            <td>${formatDate(user.timestamp)}</td>
            <td>
                <button class="btn danger sm" onclick="deleteUser(${allUsers.indexOf(user)})">删除</button>
            </td>
        </tr>
    `).join('');
}

// 删除用户
async function deleteUser(index) {
    if (confirm('确定要删除这个用户吗？')) {
        const user = allUsers[index];

        // 从 Supabase 删除
        if (user.id) {
            const { error } = await supabase
                .from('mbti_users')
                .delete()
                .eq('id', user.id);

            if (error) {
                console.error('删除失败:', error);
                alert('删除失败');
                return;
            }
        }

        // 从本地数据中删除
        allUsers.splice(index, 1);
        localStorage.setItem('mbtiUsers', JSON.stringify(allUsers));
        updateUsersTable();
        alert('删除成功');
    }
}

// 清空所有数据
async function clearAllData() {
    if (confirm('确定要清空所有用户数据吗？此操作不可恢复！')) {
        // 从 Supabase 删除所有数据
        const { error } = await supabase
            .from('mbti_users')
            .delete()
            .neq('id', '00000000-0000-0000-0000-000000000000');

        if (error) {
            console.error('清空失败:', error);
            alert('清空失败');
            return;
        }

        // 清空本地数据
        allUsers = [];
        localStorage.removeItem('mbtiUsers');
        updateDashboard();
        updateUsersTable();
        alert('数据已清空');
    }
}

// 更新匹配选择器
function updateMatchSelector() {
    const select = document.getElementById('match-user-select');
    select.innerHTML = '<option value="">选择用户</option>';
    
    allUsers.forEach((user, index) => {
        const option = document.createElement('option');
        option.value = index;
        option.textContent = `${user.mbti} - ${user.contact}`;
        select.appendChild(option);
    });
}

// 查找匹配
function findMatches() {
    const selectedIndex = document.getElementById('match-user-select').value;
    
    if (selectedIndex === '') {
        alert('请先选择一个用户');
        return;
    }
    
    const selectedUser = allUsers[selectedIndex];
    const results = document.getElementById('match-results');
    
    // 根据用户的性别偏好筛选
    let matchedUsers = allUsers.filter((user, index) => {
        if (index === parseInt(selectedIndex)) return false; // 排除自己
        
        // 检查性别偏好
        if (selectedUser.matchGender === 'same') {
            return user.gender === selectedUser.gender;
        } else if (selectedUser.matchGender === 'opposite') {
            return user.gender !== selectedUser.gender;
        }
        // 'any' - 任何性别都可以
        return true;
    });
    
    // 计算匹配分数并排序
    matchedUsers = matchedUsers.map(user => ({
        ...user,
        score: calculateCompatibility(selectedUser.mbti, user.mbti)
    })).sort((a, b) => b.score - a.score);
    
    // 只显示匹配度高的用户（分数>=60）
    const highMatches = matchedUsers.filter(m => m.score >= 60);
    
    if (highMatches.length === 0) {
        results.innerHTML = '<p class="placeholder">暂无匹配度较高的用户</p>';
        return;
    }
    
    results.innerHTML = `
        <h3>找到 ${highMatches.length} 位匹配度较高的朋友</h3>
        <div class="match-cards">
            ${highMatches.map(user => `
                <div class="match-card">
                    <div class="match-card-header">
                        <div class="match-mbti">${user.mbti}</div>
                        <div class="match-score">匹配度 ${user.score}%</div>
                    </div>
                    <div class="match-card-body">
                        <p><span class="label">性别：</span>${user.gender === 'male' ? '男' : '女'}</p>
                        <p><span class="label">联系方式：</span>${escapeHtml(user.contact)}</p>
                        <p><span class="label">IP地址：</span>${escapeHtml(user.ip)}</p>
                        <p><span class="label">注册时间：</span>${formatDate(user.timestamp)}</p>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

// 计算MBTI兼容性分数
function calculateCompatibility(mbti1, mbti2) {
    let score = 50; // 基础分数
    
    // 比较每个维度
    for (let i = 0; i < 4; i++) {
        const char1 = mbti1[i];
        const char2 = mbti2[i];
        
        // E/I维度：相反有互补性，增加分数
        if (i === 0 && char1 !== char2) {
            score += 15;
        }
        
        // N/S维度：相同或相反都可以，相同略好
        if (i === 1 && char1 === char2) {
            score += 10;
        }
        
        // T/F维度：相反有互补性
        if (i === 2 && char1 !== char2) {
            score += 15;
        }
        
        // J/P维度：相同更容易相处
        if (i === 3 && char1 === char2) {
            score += 10;
        }
    }
    
    // 特殊组合加分
    const compatiblePairs = [
        ['INFJ', 'ENFP'], ['ENFP', 'INFJ'],
        ['INTJ', 'ENTP'], ['ENTP', 'INTJ'],
        ['INFP', 'ENFJ'], ['ENFJ', 'INFP'],
        ['ISTJ', 'ESTJ'], ['ESTJ', 'ISTJ']
    ];
    
    if (compatiblePairs.some(pair => pair.includes(mbti1) && pair.includes(mbti2))) {
        score += 20;
    }
    
    return Math.min(score, 100);
}

// 更新统计页面
function updateStats() {
    loadUserData();
    
    // 更新性格维度统计
    const eCount = allUsers.filter(u => u.mbti[0] === 'E').length;
    const iCount = allUsers.filter(u => u.mbti[0] === 'I').length;
    const sCount = allUsers.filter(u => u.mbti[1] === 'S').length;
    const nCount = allUsers.filter(u => u.mbti[1] === 'N').length;
    const tCount = allUsers.filter(u => u.mbti[2] === 'T').length;
    const fCount = allUsers.filter(u => u.mbti[2] === 'F').length;
    const jCount = allUsers.filter(u => u.mbti[3] === 'J').length;
    const pCount = allUsers.filter(u => u.mbti[3] === 'P').length;
    
    const total = allUsers.length || 1;
    
    document.getElementById('stat-e-bar').style.width = `${(eCount / total) * 100}%`;
    document.getElementById('stat-e-count').textContent = eCount;
    
    document.getElementById('stat-i-bar').style.width = `${(iCount / total) * 100}%`;
    document.getElementById('stat-i-count').textContent = iCount;
    
    document.getElementById('stat-s-bar').style.width = `${(sCount / total) * 100}%`;
    document.getElementById('stat-s-count').textContent = sCount;
    
    document.getElementById('stat-n-bar').style.width = `${(nCount / total) * 100}%`;
    document.getElementById('stat-n-count').textContent = nCount;
    
    document.getElementById('stat-t-bar').style.width = `${(tCount / total) * 100}%`;
    document.getElementById('stat-t-count').textContent = tCount;
    
    document.getElementById('stat-f-bar').style.width = `${(fCount / total) * 100}%`;
    document.getElementById('stat-f-count').textContent = fCount;
    
    document.getElementById('stat-j-bar').style.width = `${(jCount / total) * 100}%`;
    document.getElementById('stat-j-count').textContent = jCount;
    
    document.getElementById('stat-p-bar').style.width = `${(pCount / total) * 100}%`;
    document.getElementById('stat-p-count').textContent = pCount;
    
    // 更新交友偏好统计
    updatePreferenceStats();
}

// 更新交友偏好统计
function updatePreferenceStats() {
    const container = document.getElementById('preference-stats');
    
    const samePreference = allUsers.filter(u => u.matchGender === 'same').length;
    const oppositePreference = allUsers.filter(u => u.matchGender === 'opposite').length;
    const anyPreference = allUsers.filter(u => u.matchGender === 'any').length;
    
    container.innerHTML = `
        <div class="preference-item">
            <span class="preferencelabel">希望同性交友</span>
            <span class="preference-count">${samePreference}人</span>
        </div>
        <div class="preference-item">
            <span class="preferencelabel">希望异性交友</span>
            <span class="preference-count">${oppositePreference}人</span>
        </div>
        <div class="preference-item">
            <span class="preferencelabel">都可以</span>
            <span class="preference-count">${anyPreference}人</span>
        </div>
    `;
}

// 辅助函数：格式化日期
function formatDate(timestamp) {
    if (!timestamp) return '未知';
    const date = new Date(timestamp);
    return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// 辅助函数：HTML转义
function escapeHtml(text) {
    if (!text) return '未知';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}