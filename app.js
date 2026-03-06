(function () {
  'use strict';

  const STORAGE_KEY = 'dream-echo-dreams';

  const tabs = document.querySelectorAll('.tab');
  const panels = document.querySelectorAll('.panel');
  const dreamInput = document.getElementById('dream-input');
  const btnAddDream = document.getElementById('btn-add-dream');
  const dreamList = document.getElementById('dream-list');
  const selectDreamTm = document.getElementById('select-dream-tm');
  const selectDreamPath = document.getElementById('select-dream-path');
  const btnGoFuture = document.getElementById('btn-go-future');
  const futureView = document.getElementById('future-view');
  const futureImage = document.getElementById('future-image');
  const futureBenefitsText = document.getElementById('future-benefits-text');
  const btnBackNow = document.getElementById('btn-back-now');
  const timemachineEmpty = document.getElementById('timemachine-empty');
  const pathForm = document.getElementById('path-form');
  const pathEmpty = document.getElementById('path-empty');
  const currentSituation = document.getElementById('current-situation');
  const btnAnalyze = document.getElementById('btn-analyze');
  const analysisResult = document.getElementById('analysis-result');
  const investmentsText = document.getElementById('investments-text');
  const tasksList = document.getElementById('tasks-list');
  const btnAnalyzeAgain = document.getElementById('btn-analyze-again');

  let dreams = loadDreams();

  function loadDreams() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveDreams() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dreams));
    renderDreamList();
    syncDreamSelects();
  }

  function renderDreamList() {
    dreamList.innerHTML = '';
    dreams.forEach((d, i) => {
      const li = document.createElement('li');
      li.innerHTML = `
        <span class="dream-text">${escapeHtml(d.text)}</span>
        <div class="dream-actions">
          <button type="button" class="btn btn-small" data-remove="${i}">删除</button>
        </div>
      `;
      li.querySelector('[data-remove]').addEventListener('click', () => {
        dreams.splice(i, 1);
        saveDreams();
      });
      dreamList.appendChild(li);
    });
  }

  function syncDreamSelects() {
    const options = dreams.map((d, i) => `<option value="${i}">${escapeHtml(d.text)}</option>`).join('');
    const emptyOpt = '<option value="">请选择梦想</option>';
    selectDreamTm.innerHTML = emptyOpt + options;
    selectDreamPath.innerHTML = emptyOpt + options;
    if (dreams.length === 1) selectDreamTm.value = '0';
    if (dreams.length === 1) selectDreamPath.value = '0';

    if (dreams.length === 0) {
      timemachineEmpty.classList.remove('hidden');
      futureView.classList.add('hidden');
      pathForm.classList.add('hidden');
      pathEmpty.classList.remove('hidden');
      analysisResult.classList.add('hidden');
    } else {
      timemachineEmpty.classList.add('hidden');
      pathEmpty.classList.add('hidden');
      pathForm.classList.remove('hidden');
    }
  }

  function escapeHtml(s) {
    const div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
  }

  function simpleHash(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = ((h << 5) - h) + str.charCodeAt(i) | 0;
    return Math.abs(h);
  }

  // ---------- 时光机：未来画面与收益 ----------
  function getFutureImageUrl(dreamText) {
    const seed = simpleHash(dreamText);
    return `https://picsum.photos/seed/${seed}/800/500`;
  }

  function getFutureBenefits(dreamText) {
    const t = dreamText;
    const benefits = [];
    if (/独立|自由职业|创业|副业|开发|程序员|月入|收入|财务|赚钱/.test(t)) {
      benefits.push('· 财务上更有底气，可选的工作与生活方式更多');
      benefits.push('· 时间自主，能按自己的节奏安排工作与生活');
      benefits.push('· 成就感来自亲手创造的产品或服务');
    }
    if (/健身|运动|健康|减肥|体态/.test(t)) {
      benefits.push('· 身体更健康，精力更充沛，日常状态更好');
      benefits.push('· 体态与气质提升，自信增强');
      benefits.push('· 养成长期习惯，抗压与韧性提高');
    }
    if (/写作|创作|内容|博主|up主|自媒体/.test(t)) {
      benefits.push('· 拥有自己的表达阵地与受众');
      benefits.push('· 通过内容带来影响力和可持续的回报');
      benefits.push('· 把兴趣与专业结合成事业');
    }
    if (/旅行|环游|看世界/.test(t)) {
      benefits.push('· 见识更广，视野和心态更开放');
      benefits.push('· 回忆与故事成为人生的重要部分');
      benefits.push('· 在旅途中更了解自己');
    }
    if (/学习|考试|学历|技能|外语|英语/.test(t)) {
      benefits.push('· 能力与选择面明显扩大');
      benefits.push('· 在职场或下一阶段更有竞争力');
      benefits.push('· 持续成长带来的踏实感');
    }
    if (/家庭|孩子|父母|关系/.test(t)) {
      benefits.push('· 与重要的人关系更好、相处更安心');
      benefits.push('· 家庭氛围更和谐，少留遗憾');
      benefits.push('· 在关系里更有安全感和归属感');
    }
    if (benefits.length === 0) {
      benefits.push('· 目标达成后的踏实与自信');
      benefits.push('· 证明自己可以做到，为下一个梦想铺路');
      benefits.push('· 生活品质与心态都会比现在更好');
    }
    return benefits.join('\n');
  }

  function showFuture() {
    let idx = selectDreamTm.value;
    if (idx === '' || !dreams[idx]) {
      if (dreams.length === 1) {
        idx = '0';
        selectDreamTm.value = '0';
      } else {
        selectDreamTm.reportValidity?.();
        return;
      }
    }
    const dream = dreams[idx];
    futureImage.src = getFutureImageUrl(dream.text);
    futureImage.alt = '达成梦想时的画面';
    futureBenefitsText.textContent = getFutureBenefits(dream.text);
    futureView.hidden = false;
    timemachineEmpty.classList.add('hidden');
  }

  function hideFuture() {
    futureView.hidden = true;
    if (dreams.length > 0) timemachineEmpty.classList.add('hidden');
  }

  // ---------- 现状与路径：需要投入 + 任务拆解 ----------
  function analyzePath() {
    const idx = selectDreamPath.value;
    const situation = (currentSituation.value || '').trim();
    if (idx === '' || !dreams[idx]) return;
    const dream = dreams[idx];

    btnAnalyze.disabled = true;
    btnAnalyze.closest('.path-form')?.classList.add('analyzing');
    investmentsText.innerHTML = '';
    tasksList.innerHTML = '';

    setTimeout(() => {
      const invest = generateInvestments(dream.text, situation);
      const tasks = generateTasks(dream.text, situation);

      investmentsText.textContent = invest;
      tasks.forEach((task, i) => {
        const li = document.createElement('li');
        li.textContent = task;
        tasksList.appendChild(li);
      });

      analysisResult.hidden = false;
      pathForm.classList.add('hidden');
      btnAnalyze.disabled = false;
      btnAnalyze.closest('.path-form')?.classList.remove('analyzing');
    }, 800 + Math.random() * 700);
  }

  function generateInvestments(dreamText, situation) {
    const lines = [];
    const t = dreamText + ' ' + situation;

    if (/独立|创业|副业|开发|产品|月入|收入/.test(t)) {
      lines.push('· 时间：每天或每周固定投入在学习、做项目或接单上');
      lines.push('· 技能：补齐当前缺的技术/业务/运营能力');
      lines.push('· 金钱：可能需要的课程、工具、试错成本');
      lines.push('· 心态：接受短期无回报，坚持迭代');
    }
    if (/健身|运动|健康|减肥/.test(t)) {
      lines.push('· 时间：每周至少 3～4 次、每次 30～60 分钟');
      lines.push('· 习惯：规律作息、饮食配合');
      lines.push('· 金钱：可选健身房/私教/装备，或从免费方式开始');
      lines.push('· 耐心：以月、季度为单位看变化');
    }
    if (/写作|创作|内容|自媒体|博主/.test(t)) {
      lines.push('· 时间：固定创作与发布节奏');
      lines.push('· 输入：持续学习、积累素材与观点');
      lines.push('· 输出：不怕冷启动，先完成再完美');
      lines.push('· 反馈：看数据与评论，迭代内容方向');
    }
    if (/学习|考试|学历|技能|外语/.test(t)) {
      lines.push('· 时间：每日或每周稳定的学习时段');
      lines.push('· 金钱：教材、课程、考试费用');
      lines.push('· 方法：制定计划、做题/练习、复盘');
      lines.push('· 环境：减少干扰，必要时找同伴或导师');
    }
    if (/旅行|环游/.test(t)) {
      lines.push('· 金钱：存一笔旅行基金');
      lines.push('· 时间：提前规划假期与行程');
      lines.push('· 健康与安全：保险、攻略、应变');
    }
    if (lines.length === 0) {
      lines.push('· 时间：为这个目标留出固定时间');
      lines.push('· 注意力：减少分散，把精力集中在关键动作上');
      lines.push('· 金钱与资源：按目标需要逐步准备');
      lines.push('· 心态：接受过程里的反复，长期坚持');
    }
    return lines.join('\n');
  }

  function generateTasks(dreamText, situation) {
    const tasks = [];
    const t = dreamText + ' ' + situation;

    if (/独立|创业|副业|开发|月入/.test(t)) {
      tasks.push('明确目标：写出 1 个可验证的小目标（如：第一个付费用户 / 第一笔收入）');
      tasks.push('补技能：列出当前缺的能力，选 1 门课或 1 个项目在 1～3 个月内完成');
      tasks.push('做最小版本：先做一个能用的最小产品或服务，不求完美');
      tasks.push('找反馈：让至少 5 个目标用户试用或付费，根据反馈改');
      tasks.push('定节奏：每周固定时间投入，形成习惯');
    } else if (/健身|运动|健康|减肥/.test(t)) {
      tasks.push('选一种运动方式并固定下来（跑步/力量/团课等）');
      tasks.push('本周内安排 3 次运动时间，写进日程');
      tasks.push('调整饮食：减少明显不健康的一项（如夜宵/含糖饮料）');
      tasks.push('记录：用 app 或本子记录次数与体重/体感，便于复盘');
    } else if (/写作|创作|内容|自媒体/.test(t)) {
      tasks.push('确定一个主阵地（公众号/小红书/B站等）和大致方向');
      tasks.push('定发布节奏：例如每周 1 篇，先坚持 1 个月');
      tasks.push('准备前 3 期内容选题并写出初稿');
      tasks.push('发布后看阅读/播放与评论，总结可改进点');
    } else if (/学习|考试|技能|外语/.test(t)) {
      tasks.push('把大目标拆成阶段（如：3 个月/6 个月要达成什么）');
      tasks.push('制定每周学习计划并固定到具体时间段');
      tasks.push('每周末做一次小结：完成了什么、下周重点');
      tasks.push('考前或阶段末做模拟/自测，查漏补缺');
    } else {
      tasks.push('把梦想写成一两句可衡量的目标');
      tasks.push('列出「当前最缺的 3 样东西」（时间/钱/技能/人脉等）');
      tasks.push('为其中 1 样定一个 1 个月内可完成的小步骤');
      tasks.push('每周检查一次进度，并调整下一步');
    }
    return tasks;
  }

  function showPathFormAgain() {
    analysisResult.hidden = true;
    pathForm.classList.remove('hidden');
  }

  // ---------- 标签页切换 ----------
  function switchTab(tabId) {
    tabs.forEach(t => {
      const isActive = t.dataset.tab === tabId;
      t.classList.toggle('active', isActive);
      t.setAttribute('aria-selected', isActive);
    });
    panels.forEach(p => {
      const isActive = p.id === tabId;
      p.classList.toggle('active', isActive);
      p.hidden = !isActive;
    });
  }

  // ---------- 事件绑定 ----------
  tabs.forEach(t => {
    t.addEventListener('click', () => switchTab(t.dataset.tab));
  });

  btnAddDream.addEventListener('click', () => {
    const text = (dreamInput.value || '').trim();
    if (!text) return;
    dreams.push({ text, addedAt: Date.now() });
    dreamInput.value = '';
    saveDreams();
  });

  dreamInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') btnAddDream.click();
  });

  btnGoFuture.addEventListener('click', showFuture);
  btnBackNow.addEventListener('click', hideFuture);

  btnAnalyze.addEventListener('click', analyzePath);
  btnAnalyzeAgain.addEventListener('click', showPathFormAgain);

  // 初始化
  renderDreamList();
  syncDreamSelects();
})();
