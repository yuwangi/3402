# 图书管理系统 (Book Management System)

## 🛠 技术栈
- **Frontend**: React 18 + Vite + TypeScript + Tailwind CSS 3 + Ant Design 5
- **Backend**: Java 17 + Spring Boot 3 + Spring Data JPA + Spring Security + JWT
- **Database**: MySQL 8.0

## 🚀 启动指南 (How to Run)
1. 确保本地已安装并启动 Docker Desktop。
2. 在项目根目录（包含 `docker-compose.yml` 的目录）执行：
   ```bash
   docker compose up --build -d
   ```
3. 等待所有容器启动完成（数据库初始化、前端Nginx、后端Spring Boot打包运行）。

## 🔗 服务地址 (Services)
- Frontend (React SPA): http://localhost:3402
- Backend (Spring Boot): http://localhost:8402
- Database (MySQL): localhost:13402 (user: root / pass: root)

## 🧪 测试账号
系统已内置完整测试数据：
- **管理员**: `admin` / `123456`
- **普通用户**: `testuser` / `123456`
- **已停用用户 (违规≥3次)**: `baduser` / `123456` （登录会有对应拦截提示）

## ✅ 核心功能验证 (Verification)
1. **用户登录与权限隔离**:
   - 使用 `testuser` 登录，左侧菜单只有“图书借阅”与“我的借阅与违规”。
   - 使用 `admin` 登录，左侧多出一个“用户管理”模块。可以对所有用户增删改查。
2. **图书借阅业务逻辑**:
   - 进入“图书借阅”，点击借阅《西游记》可动态扣减库存，生成借阅记录。
   - 尝试借阅一本已借阅且未归还的书籍，系统会拦截。
3. **违规记录与超期计算**:
   - 借阅书籍后，默认应还时间为借阅日起 7 天。
   - 打开“我的借阅与违规记录”，列表会根据超时动态计算超时时长。
   - 使用系统预设的 `testuser` 会有一条此前模拟的按时归还记录和违规超期历史记录，但未到达 3 次停用阈值。
4. **账号停用机制**:
   - 当某个账号（预设的 `baduser`）借阅违规达到 3 次，或者在“后台”被管理员强制停用，账号再次尝试登录时将被系统提示已停用。

## 🎨 UI 与工程展示
- **无原生的警告**: 全站交互通过 Ant Design 核心组件完成，`Modal.confirm` / `message.success` 替代了原生 `confirm`/`alert`。
- **美观现代**: 基于 Tailwind 实现布局与卡片圆角效果，符合现代化系统视觉规范。
- **全栈容器化**: `docker-compose.yml` 一键拉起整个应用栈，后端支持在线下载打包，前端支持极速镜像构建并在 Nginx 分发，无强耦合网络依赖。
