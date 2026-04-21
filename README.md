根据你的模板和项目实际情况，这是一个完整的 README.md：

```markdown
# 任务数据面板

## 项目简介

这是一个使用 JavaScript 完成 API 交互与数据渲染的任务面板页面。通过调用 REST API 实现任务的增删查改功能，支持任务的状态筛选和实时刷新。

## 我完成的功能

- ✅ 获取任务列表
- ✅ 渲染任务列表
- ✅ 提交新任务
- ✅ 按状态筛选任务
- ✅ 刷新任务列表
- ✅ 错误提示

## 我的实现思路

### 1. 页面加载

我在页面加载后立即调用 `fetchTasks()` 函数请求任务列表接口 `GET /api/tasks`。使用 `async/await` 处理异步请求，将获取到的数据存储在全局变量 `allTasks` 中，并调用渲染函数显示在页面上。

```javascript
// 初始化时自动获取数据
function init() {
  fetchTasks(); // 页面加载获取任务列表
  // ... 绑定其他事件
}
```

### 2. 获取和渲染数据

我把接口返回的数据渲染到了任务列表区域。每个任务显示为 `<li>` 元素，包含：
- 任务标题
- 负责人
- 创建时间
- 状态标签（带颜色区分）

数据按创建时间倒序排列，最新任务显示在最前面。状态标签根据 `todo`、`doing`、`done` 分别显示为蓝色、橙色、绿色。

```javascript
function renderTasks(tasks) {
  // 清空列表
  taskList.innerHTML = '';
  
  // 按时间倒序
  const sortedTasks = [...tasks].sort((a, b) => {
    return new Date(b.createdAt) - new Date(a.createdAt);
  });
  
  // 循环创建 DOM 元素
  sortedTasks.forEach(task => {
    // 创建任务项并添加到列表
  });
}
```

### 3. 提交任务

我在表单提交时获取输入内容，进行基础验证（标题和负责人不能为空），然后发送 POST 请求到 `/api/tasks`。请求成功后：
- 显示成功提示
- 清空表单
- 重新获取并刷新任务列表

```javascript
async function submitTask(taskData) {
  const response = await fetch(`${API_BASE_URL}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(taskData)
  });
  
  if (result.success) {
    taskForm.reset();  // 清空表单
    await fetchTasks(); // 刷新列表
  }
}
```

### 4. 状态筛选

我通过下拉框 `change` 事件实现筛选功能。根据用户选择的筛选值（全部/待开始/进行中/已完成），使用 `filter()` 方法过滤 `allTasks` 数组，然后重新渲染列表。

```javascript
function filterAndRender() {
  const filterValue = statusFilter.value;
  let filteredTasks = allTasks;
  
  if (filterValue !== 'all') {
    filteredTasks = allTasks.filter(task => task.status === filterValue);
  }
  
  renderTasks(filteredTasks);
}
```

### 5. 刷新任务

点击"刷新任务"按钮时，重置筛选器为"全部"，重新调用 `fetchTasks()` 获取最新数据并更新页面。

### 6. 错误提示

所有接口请求都使用 `try-catch` 包裹。当请求失败时：
- 在网络错误或返回 `success: false` 时抛出异常
- 捕获异常后在对应的消息区域显示红色错误提示
- 错误信息包含具体的失败原因，便于用户理解

```javascript
try {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`请求失败`);
  // ...
} catch (error) {
  showMessage(messageEl, `❌ 操作失败: ${error.message}`, true);
}
```

## 技术要点

- **DOM 操作**：使用 `getElementById` 获取元素，`createElement` 动态创建列表项
- **事件绑定**：使用 `addEventListener` 绑定提交、点击、筛选事件
- **异步请求**：使用 `async/await` 和 `fetch API` 处理接口调用
- **数据处理**：数组的 `filter`、`sort` 方法实现筛选和排序
- **错误处理**：完整的 `try-catch` 错误捕获和用户反馈

## 遇到的挑战和解决

1. **时间格式化**：API 返回的是 ISO 格式时间，使用 `new Date()` 和字符串拼接转换为易读格式
2. **状态筛选联动**：确保筛选时不影响原始数据，每次基于完整的 `allTasks` 进行过滤
3. **内联样式**：由于不确定 CSS 文件是否完整，在 JS 中动态添加了基础样式确保显示效果

## 页面截图

![任务面板截图](/assets/屏幕截图%202026-04-21%20175123.png)

*截图展示了任务面板的主要功能：任务列表展示、新增任务表单、状态筛选功能*

## 项目结构

```
├── index.html          # 页面结构
├── styles/
│   └── main.css        # 样式文件
├── scripts/
│   └── main.js         # 核心 JavaScript 逻辑
└── README.md           # 项目说明文档
```

## 如何运行

1. 克隆项目到本地
2. 使用 Live Server 或其他 HTTP 服务器打开 `index.html`
3. 确保网络可以访问 `https://api.yangyus8.top`

