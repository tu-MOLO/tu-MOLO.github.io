# 论文批量下载 Skill：把「找 PDF」这件苦活固化成流程

做数学建模和写论文的人都懂那种状态：清单上列了六十篇参考文献，你要一篇篇去搜、去点、去确认下到的到底是不是那篇。这个 Skill 把这件苦活变成了清单驱动的批处理。

输入是一份 Excel / CSV / TSV 论文清单，输出是一个按规范命名的 PDF 文献库、一张带样式的 Excel 复核表和一次完整性审计。

## 主流程只有一条线

所有路径最终收敛到 `collect_open_access_multi.py`：

1. 先用 Crossref、OpenAlex、Semantic Scholar 补全清单里缺失的 DOI。
2. 并发查询 arXiv、Unpaywall、OpenAlex、Semantic Scholar、Europe PMC、DOAJ 找开放获取版本，支持 `fast` 与 `exhaustive` 两种策略。
3. 开放获取源都没有结果时，回退到 Sci-Hub。
4. 仍然拿不到的，走浏览器辅助下载：用户先登录机构访问（CARSI / VPN / 图书馆门户），脚本打开 DOI 页面，用户手动点下载，脚本自动校验、重命名、归档。

第四步是刻意设计的。机构订阅的下发链路往往带验证码、二次跳转或前端渲染，硬用脚本绕只会不断失效。让人做那一步点击，机器做校验和归档，比强行全自动可靠得多。

## 校验比下载更值得写

下载最容易骗自己：文件存在、大小不为零、名字对得上，不代表它是那篇论文。所以每个 PDF 都要过三重检查——magic bytes、最小文件大小、`pypdf` 能否正常解析。文件命名统一为 `(年份_引用数引用) 论文题名.pdf`。

跑完之后可以生成复核表：所有没成功下载的记录自动整理成带样式的 Excel，方便人工补齐。

审计脚本 `audit_integrity.py` 做 7 项完整性检查：状态、SHA256、重复文件、孤立 PDF、计数是否自洽、引用覆盖、下载记录。这一步是我后来加的，因为发现过一次清单里有 63 条、磁盘上有 59 个 PDF、复核表却说 61 条的情况——没有审计，这种错会一直安静地待在那里。

## 状态续跑

清单跑一半断网是常态。脚本把状态写回清单，重跑时跳过已完成的条目，所以不需要每次从头开始，也不会重复下载。

## 形态

它不是普通脚本，是一个 Skill：`SKILL.md` 定义完整工作流，`scripts/` 提供可直接调用的命令行工具，`references/` 补充元数据获取与表格样式规范，`tests/` 覆盖共用工具函数。依赖只有 requests、pypdf、pandas、openpyxl、xlrd，Windows / Linux / macOS 都能跑。

最后一句必要的提醒：请只在符合出版商条款、机构授权与当地法律的前提下使用。Sci-Hub 兜底与机构访问可能涉及版权和合规风险，由使用者自行判断并承担。

## 链接

- GitHub 仓库：[tu-MOLO/paper-batch-download-skill](https://github.com/tu-MOLO/paper-batch-download-skill)
- 工作流定义：[SKILL.md](https://github.com/tu-MOLO/paper-batch-download-skill/blob/main/SKILL.md)
- 数据来源：[Crossref](https://www.crossref.org/) · [OpenAlex](https://openalex.org/) · [Unpaywall](https://unpaywall.org/) · [Semantic Scholar](https://www.semanticscholar.org/) · [arXiv](https://arxiv.org/) · [Europe PMC](https://europepmc.org/) · [DOAJ](https://doaj.org/)
