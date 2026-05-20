# 小甘的生物图鉴 项目交接摘要

交接时间：2026-05-18

## 项目定位

这是一个本地运行的私人微距/生物照片图鉴系统。前端用 React + TypeScript + Vite，后端能力主要挂在 Vite dev server 的本地 middleware 上。项目不改动原照片库，只读取原图路径，在项目内生成缩略图、预览图、索引 JSON 和用户编辑覆盖数据。

项目目录：

`C:\Users\25316\Documents\昆虫相册`

原照片库：

- JPG：`C:\Users\25316\Desktop\5.1-5.5\昆虫爬行动物\JPG`
- RAW：`C:\Users\25316\Desktop\5.1-5.5\昆虫爬行动物\RAW`

重要约束：

- 不要批量删除文件和目录。
- 原照片库只读，不移动、不重命名、不覆盖。
- 数据目前用 JSON，不使用 SQLite。

## 技术栈

- 前端：React + TypeScript
- 构建/开发：Vite
- 样式：普通 CSS
- 本地处理脚本：Node.js / JavaScript
- 缩略图/预览图：sharp
- EXIF：exifr

## 常用命令

在项目根目录执行：

```powershell
npm.cmd install
npm.cmd run generate:library
npm.cmd run dev -- --port 5173
npx.cmd tsc -b
```

注意：在 Codex 沙盒里直接跑 `npm.cmd run dev` 或 `npm.cmd run build` 可能因为 Vite/esbuild 读取 `vite.config.ts` 外层路径权限报错。正常 Windows 环境或已授权沙盒外运行时可用。

## 主要文件

- `src/App.tsx`：主前端应用，包含图库、详情页、分类管理、备份管理、待整理工作台、分类树等。
- `src/styles.css`：所有页面样式。
- `src/types.ts`：数据类型定义。
- `src/vite-env.d.ts`：Vite 静态资源类型声明。
- `vite.config.ts`：Vite 配置，同时包含本地 API middleware。
- `scripts/generate-library.mjs`：扫描 JPG/RAW、读取 EXIF、生成 `data/photo-index.json`、缩略图和预览图。
- `data/photo-index.json`：生成的照片索引。
- `data/manual-overrides.json`：用户对单张照片的手动编辑覆盖数据。
- `data/custom-taxonomy.json`：网页中新增/编辑的自定义分类目录。
- `data/backups/`：保存编辑前自动产生的 JSON 备份。
- `library/thumbnails/`：生成的缩略图。
- `library/previews/`：生成的预览图。
- `src/assets/`：页面视觉资源，包括顶栏图和背景图。

## 已实现功能

1. 图库浏览
   - 左侧分类树。
   - 默认展开到三级。
   - 分类树可折叠。
   - 左侧中文名和拉丁名分两行显示，拉丁名用斜体衬线。

2. 照片卡片
   - 只加载缩略图。
   - 显示名称、分类路径、拍摄时间、相机型号、EXIF 摘要、鉴定状态。
   - 可查看 JPG 源文件、打开 RAW 源文件。

3. 详情页
   - 加载预览图。
   - 显示中文名、拉丁学名、分类路径、相机、镜头、光圈、快门、ISO、焦段、地点、备注。
   - 相机名做了简化，比如 `NIKON CORPORATION NIKON Z 7_2` 显示为 `NIKON Z 7_2`。
   - 可编辑单张照片字段。
   - 中文名和拉丁名输入框有已有名称建议。
   - 可标记为精选/代表图。

4. 分类管理
   - 顶栏有 `分类管理`。
   - 可新增下级分类。
   - 中文名和拉丁名分开输入。
   - 可设置父级目录、分支、粗分类显示、默认鉴定状态。
   - 保存到 `data/custom-taxonomy.json`。
   - 新分类会同步到左侧分类树和详情页分类选择树。

5. 备份管理
   - 顶栏有 `备份管理`。
   - 保存 `manual-overrides.json` 或 `custom-taxonomy.json` 前会自动备份到 `data/backups/`。
   - 备份管理页按“最近七天”和“已过期”展示。
   - 删除备份只支持单个明确文件删除，未做批量删除。

6. 待整理工作台
   - 左侧分类栏底部有一级入口 `待整理工作台`。
   - 筛选规则：待鉴定、疑似、粗分类、未知、未分类、名称含“待鉴定/未分类”。
   - 显示统计：待鉴定、疑似、粗分类、未知/未分类。
   - 支持多选照片。
   - 支持批量设置中文名、拉丁名、分类、鉴定状态、代表图。

7. 视觉
   - 页面标题改为 `小甘的生物图鉴`。
   - 顶栏有生成的微距自然横幅图。
   - 顶栏左侧标题，中部统计，右侧管理按钮。
   - 主页面背景为清新绿色苔藓风格背景。
   - 左侧边栏已回退为淡背景铺底。

## 当前数据状态

已扫描数据：

- JPG：919 张
- RAW 配对：916 张

待整理工作台最近显示约：

- 待整理：918 张
- 待鉴定：703 张
- 粗分类：215 张
- 未知/未分类：703 张

这些数量会随着手动编辑变化。

## 本地 API

定义在 `vite.config.ts`：

- `GET /data/...`：读取 data 下 JSON。
- `GET /library/...`：读取缩略图/预览图。
- `GET /source-file?path=...`：以内联方式打开源文件，只允许项目目录和原图 JPG/RAW 目录。
- `GET /api/manual-overrides`：读取单张照片编辑覆盖数据。
- `POST /api/manual-overrides`：保存单张或批量照片覆盖数据，保存前自动备份。
- `GET /api/custom-taxonomy`：读取自定义分类。
- `POST /api/custom-taxonomy`：保存自定义分类，保存前自动备份。
- `GET /api/backups`：列出备份。
- `DELETE /api/backups?name=...`：删除单个备份文件。
- `POST /api/open-path`：用 Explorer 定位源文件，之前做过，但浏览器里现在更多使用 `/source-file`。

## 分类系统说明

基础分类目前写在 `src/App.tsx`：

- `baseTaxonTree`：左侧分类树。
- `baseClassificationOptions`：可选择分类的基础选项。
- `baseClassificationTree`：详情页和批量应用里的分类选择树。

自定义分类保存到：

`data/custom-taxonomy.json`

应用启动后会把基础分类和自定义分类合并。后续如果要大规模维护分类，建议抽到独立文件，例如 `src/taxonomy.ts`，降低 `App.tsx` 体积。

## 重要注意事项

1. 不要直接批量删除 `data/backups/`。
   项目规则禁止批量删除。备份管理页面只支持逐个删除。

2. 不要修改原照片库。
   所有编辑都应写入 `data/manual-overrides.json`。

3. 不要轻易重跑缩略图删除逻辑。
   缩略图/预览图生成脚本会跳过已存在文件。如果需要重建缩略图，必须谨慎处理，不要递归删除目录。

4. `manual-overrides.json` 是核心用户编辑数据。
   改动前务必备份。

5. “物种视图”暂未实现。
   之前讨论过：等手动分类到一定程度后，再按拉丁名/中文名/分类路径聚合成物种卡片，并在物种详情中展示多张照片。

6. 视觉识别粗分类暂未实现。
   建议未来只对未知/未分类小批量做建议，不要一次性视觉识别 919 张。

## 近期可继续优化方向

1. 将 `baseTaxonTree`、`baseClassificationOptions`、`baseClassificationTree` 从 `App.tsx` 抽到 `src/taxonomy.ts`。
2. 工作台增加“按时间组/文件名前缀分组”，更方便批量整理同一观察对象。
3. 增加物种视图：同一物种显示一个卡片，点进后显示所有照片。
4. 增加代表图逻辑：同一物种优先使用 `isFeatured` 照片作为封面。
5. 增加导出功能：导出当前图鉴 JSON/CSV。
6. 增加更安全的恢复功能：从某个备份恢复 `manual-overrides.json`。

## 当前备份

桌面已有完整 zip 备份：

`C:\Users\25316\Desktop\昆虫相册-完整备份-20260518-152512.zip`

项目内也有一次方案备份：

`C:\Users\25316\Documents\昆虫相册\backups\before-species-view-20260518-143804`

