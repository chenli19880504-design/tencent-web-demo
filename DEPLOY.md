# MBTI 性格分析与交友匹配系统 - 部署说明

## 已完成的集成

✅ Supabase 数据库已连接
✅ 数据表 `mbti_users` 已创建
✅ 前端页面已集成 Supabase
✅ 后台管理已集成 Supabase

## 如何访问网站

### 方法1: 本地直接打开
- **用户测试页面**: 双击 `index.html` 文件
- **后台管理页面**: 双击 `admin.html` 文件

### 方法2: 使用本地服务器
```bash
# 在项目目录运行
npx serve .
# 或
python -m http.server 8080
```

然后访问:
- http://localhost:3000/index.html (用户页面)
- http://localhost:3000/admin.html (后台管理)

## 部署到公共网络

### 选项1: 使用 Vercel/Netlify (推荐)
1. 创建 GitHub 仓库,上传项目文件
2. 在 Vercel 或 Netlify 导入仓库
3. 自动部署完成,获得公共网址

### 选项2: 使用 GitHub Pages
1. 创建 GitHub 仓库,上传项目文件
2. 在仓库设置中启用 GitHub Pages
3. 选择 `main` 分支
4. 访问生成的网址

### 选项3: 使用 Supabase 静态托管
1. 在 Supabase Dashboard 中启用 Edge Functions
2. 部署静态文件

## Supabase 数据库信息

- **数据库URL**: https://jmoehwbotinidluqhquw.supabase.co
- **表名**: `mbti_users`
- **包含字段**:
  - `id` - UUID
  - `mbti_type` - MBTI类型
  - `gender` - 性别
  - `contact_info` - 联系方式
  - `match_preference` - 匹配偏好
  - `ip_address` - IP地址
  - `created_at` - 创建时间
  - `updated_at` - 更新时间

## 功能说明

### 用户端 (index.html)
- MBTI 性格测试
- 测试结果展示
- 填写交友信息
- 数据自动保存到 Supabase

### 管理端 (admin.html)
- 数据概览统计
- 用户列表管理
- 智能匹配推荐
- 统计分析

## 数据安全

所有数据存储在 Supabase 云数据库中,支持:
- 实时同步
- 多设备访问
- 数据备份
- 安全的权限控制

## 注意事项

- 确保网络连接正常,需要访问 Supabase API
- 首次加载可能较慢(需要初始化 Supabase 客户端)
- 建议使用现代浏览器(Chrome, Edge, Firefox等)
