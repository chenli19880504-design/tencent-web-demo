// Supabase 配置
const SUPABASE_URL = 'https://jmoehwbotinidluqhquw.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imptb2Vod2JvdGluaWRsdXFocXV3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcwOTc3MDMsImV4cCI6MjA4MjY3MzcwM30.q6aGMGJ4jI23k1LUn69bFpVgbK7-GRasWu2G7ELk9WA';
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// 全局变量
let currentQuestion = 0;
let answers = {};
let mbtiResult = "";
let userIP = "";

// 获取IP地址
async function getIP() {
    try {
        const response = await fetch('https://api.ipify.org?format=json');
        const data = await response.json();
        userIP = data.ip;
    } catch (error) {
        console.log('IP获取失败');
        userIP = "未知";
    }
}

// 开始测试
function startQuiz() {
    getIP();
    showScreen('quiz-screen');
    currentQuestion = 0;
    answers = {};
    loadQuestion();
}

// 显示指定屏幕
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

// 加载问题
function loadQuestion() {
    if (currentQuestion >= questions.length) {
        showContactForm();
        return;
    }

    const question = questions[currentQuestion];
    document.getElementById('question-number').textContent = `问题 ${currentQuestion + 1}`;
    document.getElementById('question-text').textContent = question.question;
    
    const optionBtns = document.querySelectorAll('.option-btn');
    optionBtns[0].textContent = `A. ${question.optionA}`;
    optionBtns[1].textContent = `B. ${question.optionB}`;
    
    // 更新进度条
    const progress = ((currentQuestion + 1) / questions.length) * 100;
    document.getElementById('progress-fill').style.width = `${progress}%`;
    document.getElementById('progress-text').textContent = `${currentQuestion + 1} / ${questions.length}`;
    
    // 更新按钮状态
    const savedAnswer = answers[currentQuestion];
    optionBtns.forEach(btn => {
        btn.classList.remove('selected');
        if (savedAnswer === btn.dataset.value) {
            btn.classList.add('selected');
        }
    });
    
    document.getElementById('prev-btn').disabled = currentQuestion === 0;
    
    const nextBtn = document.getElementById('next-btn');
    if (currentQuestion === questions.length - 1) {
        nextBtn.textContent = '查看结果';
    } else {
        nextBtn.textContent = '下一题';
    }
    nextBtn.disabled = !savedAnswer;
    
    // 绑定选项点击事件
    optionBtns.forEach(btn => {
        btn.onclick = () => selectAnswer(btn.dataset.value);
    });
}

// 选择答案
function selectAnswer(value) {
    answers[currentQuestion] = value;
    
    const optionBtns = document.querySelectorAll('.option-btn');
    optionBtns.forEach(btn => {
        btn.classList.remove('selected');
        if (btn.dataset.value === value) {
            btn.classList.add('selected');
        }
    });
    
    document.getElementById('next-btn').disabled = false;
}

// 上一题
function prevQuestion() {
    if (currentQuestion > 0) {
        currentQuestion--;
        loadQuestion();
    }
}

// 下一题
function nextQuestion() {
    if (currentQuestion < questions.length - 1) {
        currentQuestion++;
        loadQuestion();
    } else {
        calculateResult();
    }
}

// 计算MBTI结果
function calculateResult() {
    let eScore = 0, iScore = 0;
    let sScore = 0, nScore = 0;
    let tScore = 0, fScore = 0;
    let jScore = 0, pScore = 0;
    
    questions.forEach((question, index) => {
        const answer = answers[index];
        if (answer === 'A') {
            if (question.dimension === 'EI') eScore++;
            else if (question.dimension === 'SN') sScore++;
            else if (question.dimension === 'TF') tScore++;
            else if (question.dimension === 'JP') jScore++;
        } else if (answer === 'B') {
            if (question.dimension === 'EI') iScore++;
            else if (question.dimension === 'SN') nScore++;
            else if (question.dimension === 'TF') fScore++;
            else if (question.dimension === 'JP') pScore++;
        }
    });
    
    mbtiResult = 
        (eScore >= iScore ? 'E' : 'I') +
        (sScore >= nScore ? 'S' : 'N') +
        (tScore >= fScore ? 'T' : 'F') +
        (jScore >= pScore ? 'J' : 'P');
    
    displayResult(eScore, iScore, sScore, nScore, tScore, fScore, jScore, pScore);
}

// 显示结果
function displayResult(eScore, iScore, sScore, nScore, tScore, fScore, jScore, pScore) {
    const mbtiData = mbtiTypes[mbtiResult];
    
    document.getElementById('mbti-type').textContent = mbtiResult;
    document.getElementById('mbti-title').textContent = mbtiData.title;
    document.getElementById('mbti-description').textContent = mbtiData.description;
    
    // 更新性格维度条
    const eiPercent = (eScore / (eScore + iScore)) * 100 || 50;
    const snPercent = (sScore / (sScore + nScore)) * 100 || 50;
    const tfPercent = (tScore / (tScore + fScore)) * 100 || 50;
    const jpPercent = (jScore / (jScore + pScore)) * 100 || 50;
    
    document.getElementById('ei-bar').style.width = `${eiPercent}%`;
    document.getElementById('sn-bar').style.width = `${snPercent}%`;
    document.getElementById('tf-bar').style.width = `${tfPercent}%`;
    document.getElementById('jp-bar').style.width = `${jpPercent}%`;
    
    showScreen('result-screen');
}

// 显示联系表单
function showContactForm() {
    calculateResult();
}

// 提交交友信息
async function submitMatch() {
    const gender = document.getElementById('user-gender').value;
    const matchGender = document.getElementById('match-gender').value;
    const contact = document.getElementById('user-contact').value.trim();
    
    if (!gender || !matchGender || !contact) {
        alert('请填写所有必填信息');
        return;
    }
    
    // 准备提交数据到 Supabase
    const { data, error } = await supabase
        .from('mbti_users')
        .insert([
            {
                mbti_type: mbtiResult,
                gender: gender,
                match_preference: matchGender,
                contact_info: contact,
                ip_address: userIP
            }
        ])
        .select();
    
    if (error) {
        console.error('提交失败:', error);
        alert('提交失败,请稍后重试');
        return;
    }
    
    console.log('提交成功:', data);
    
    // 同时保存到本地存储作为备份
    try {
        const existingData = JSON.parse(localStorage.getItem('mbtiUsers') || '[]');
        const userData = {
            mbti: mbtiResult,
            gender: gender,
            matchGender: matchGender,
            contact: contact,
            ip: userIP,
            timestamp: new Date().toISOString(),
            answers: answers
        };
        existingData.push(userData);
        localStorage.setItem('mbtiUsers', JSON.stringify(existingData));
    } catch (e) {
        console.log('本地存储失败:', e);
    }
    
    // 显示成功页面
    document.getElementById('final-mbti').textContent = mbtiResult;
    showScreen('success-screen');
}

// 重置测试
function resetQuiz() {
    currentQuestion = 0;
    answers = {};
    mbtiResult = "";
    
    // 清空表单
    document.getElementById('user-gender').value = "";
    document.getElementById('match-gender').value = "";
    document.getElementById('user-contact').value = "";
    
    showScreen('welcome-screen');
}

// 页面加载完成后的初始化
document.addEventListener('DOMContentLoaded', function() {
    // 可以在这里添加额外的初始化代码
});