// scripts/main.js

(function() {
  'use strict';

  // ========== 配置 ==========
  const API_BASE_URL = 'https://api.yangyus8.top/api';
  
  // 状态映射
  const STATUS_MAP = {
    'todo': '待开始',
    'doing': '进行中',
    'done': '已完成'
  };

  // ========== DOM 元素获取 ==========
  // 表单相关
  const taskForm = document.getElementById('taskForm');
  const formMessage = document.getElementById('formMessage');
  
  // 列表相关
  const taskList = document.getElementById('taskList');
  const listMessage = document.getElementById('listMessage');
  const loadTasksBtn = document.getElementById('loadTasksBtn');
  const statusFilter = document.getElementById('statusFilter');

  // ========== 状态存储 ==========
  let allTasks = []; // 存储所有任务

  // ========== 工具函数 ==========
  
  /**
   * 显示消息提示
   */
  function showMessage(element, message, isError = false) {
    if (!element) return;
    element.textContent = message;
    element.style.color = isError ? '#d32f2f' : '#2e7d32';
  }

  /**
   * 清空消息
   */
  function clearMessage(element) {
    if (element) {
      element.textContent = '';
    }
  }

  /**
   * 格式化时间
   */
  function formatTime(isoString) {
    if (!isoString) return '';
    const date = new Date(isoString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}`;
  }

  // ========== API 请求 ==========

  /**
   * 1. 获取任务列表
   */
  async function fetchTasks() {
    try {
      clearMessage(listMessage);
      showMessage(listMessage, '加载中...');
      
      const response = await fetch(`${API_BASE_URL}/tasks`);
      
      if (!response.ok) {
        throw new Error(`请求失败 (${response.status})`);
      }
      
      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.message || '获取失败');
      }
      
      // 保存数据
      allTasks = result.data || [];
      
      // 应用筛选并渲染
      filterAndRender();
      
      showMessage(listMessage, `✅ 已加载 ${allTasks.length} 个任务`);
      
    } catch (error) {
      console.error('获取任务失败:', error);
      // 5. 错误提示
      showMessage(listMessage, `❌ 获取失败: ${error.message}`, true);
      allTasks = [];
      renderTasks([]);
    }
  }

  /**
   * 3. 提交新任务
   */
  async function submitTask(taskData) {
    try {
      clearMessage(formMessage);
      showMessage(formMessage, '提交中...');
      
      const response = await fetch(`${API_BASE_URL}/tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(taskData)
      });
      
      if (!response.ok) {
        throw new Error(`请求失败 (${response.status})`);
      }
      
      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.message || '创建失败');
      }
      
      showMessage(formMessage, '✅ 任务创建成功！');
      
      // 清空表单
      taskForm.reset();
      
      // 重新获取任务列表
      await fetchTasks();
      
    } catch (error) {
      console.error('创建任务失败:', error);
      // 5. 错误提示
      showMessage(formMessage, `❌ 创建失败: ${error.message}`, true);
    }
  }

  // ========== 渲染函数 ==========

  /**
   * 渲染任务列表
   */
  function renderTasks(tasks) {
    // 清空列表
    taskList.innerHTML = '';
    
    if (!tasks || tasks.length === 0) {
      const emptyLi = document.createElement('li');
      emptyLi.textContent = '暂无任务';
      emptyLi.style.cssText = 'text-align: center; color: #999; padding: 40px; list-style: none;';
      taskList.appendChild(emptyLi);
      return;
    }
    
    // 按创建时间倒序
    const sortedTasks = [...tasks].sort((a, b) => {
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
    
    // 渲染每个任务
    sortedTasks.forEach(task => {
      const li = document.createElement('li');
      li.style.cssText = `
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 16px;
        margin-bottom: 8px;
        background: #f5f5f5;
        border-radius: 8px;
        list-style: none;
      `;
      
      // 左侧信息
      const leftDiv = document.createElement('div');
      leftDiv.style.flex = '1';
      
      const titleDiv = document.createElement('div');
      titleDiv.style.cssText = 'font-weight: bold; margin-bottom: 8px; font-size: 16px;';
      titleDiv.textContent = task.title;
      
      const metaDiv = document.createElement('div');
      metaDiv.style.cssText = 'font-size: 14px; color: #666;';
      metaDiv.textContent = `👤 ${task.owner} | 📅 ${formatTime(task.createdAt)}`;
      
      leftDiv.appendChild(titleDiv);
      leftDiv.appendChild(metaDiv);
      
      // 右侧状态
      const statusSpan = document.createElement('span');
      statusSpan.style.cssText = `
        padding: 6px 16px;
        border-radius: 20px;
        font-size: 14px;
        font-weight: 500;
      `;
      
      // 根据状态设置样式
      const status = task.status;
      if (status === 'todo') {
        statusSpan.style.cssText += 'background: #e3f2fd; color: #1976d2;';
        statusSpan.textContent = '待开始';
      } else if (status === 'doing') {
        statusSpan.style.cssText += 'background: #fff3e0; color: #f57c00;';
        statusSpan.textContent = '进行中';
      } else if (status === 'done') {
        statusSpan.style.cssText += 'background: #e8f5e9; color: #388e3c;';
        statusSpan.textContent = '已完成';
      }
      
      li.appendChild(leftDiv);
      li.appendChild(statusSpan);
      taskList.appendChild(li);
    });
  }

  /**
   * 4. 筛选并渲染
   */
  function filterAndRender() {
    const filterValue = statusFilter.value;
    let filteredTasks = allTasks;
    
    if (filterValue !== 'all') {
      filteredTasks = allTasks.filter(task => task.status === filterValue);
    }
    
    renderTasks(filteredTasks);
    
    // 显示筛选结果
    if (filterValue !== 'all' && filteredTasks.length > 0) {
      const statusText = STATUS_MAP[filterValue];
      showMessage(listMessage, `当前筛选: ${statusText} (${filteredTasks.length}个)`);
    }
  }

  // ========== 事件处理 ==========

  /**
   * 3. 表单提交处理
   */
  function handleFormSubmit(event) {
    event.preventDefault();
    
    // 获取表单元素
    const formElements = taskForm.elements;
    const title = formElements.title.value.trim();
    const owner = formElements.owner.value.trim();
    const status = formElements.status.value;
    
    // 验证
    if (!title) {
      showMessage(formMessage, '❌ 请输入任务名称', true);
      return;
    }
    if (!owner) {
      showMessage(formMessage, '❌ 请输入负责人', true);
      return;
    }
    
    // 提交任务
    submitTask({ title, owner, status });
  }

  /**
   * 2. 刷新按钮处理
   */
  function handleRefresh() {
    statusFilter.value = 'all'; // 重置筛选
    fetchTasks();
  }

  /**
   * 4. 筛选变化处理
   */
  function handleFilterChange() {
    filterAndRender();
  }

  // ========== 初始化 ==========
  function init() {
    // 1. 页面加载时获取任务列表
    fetchTasks();
    
    // 2. 绑定刷新按钮事件
    loadTasksBtn.addEventListener('click', handleRefresh);
    
    // 3. 绑定表单提交事件
    taskForm.addEventListener('submit', handleFormSubmit);
    
    // 4. 绑定筛选事件
    statusFilter.addEventListener('change', handleFilterChange);
  }

  // 启动
  init();

})();