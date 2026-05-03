[English](./README.md) | [简体中文](./README.zh-CN.md)

# 统计推断可视实验室 (Statistical Inference Visual Lab)

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E)
![ECharts](https://img.shields.io/badge/ECharts-AA344D?style=for-the-badge&logo=apacheecharts&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)

一个基于 React 与 ECharts 构建的交互式统计推演与可视化分析系统。本项目旨在以动态的视觉反馈映射数理统计中的核心定理——如 **Neyman–Pearson 引理** 与 **Karlin–Rubin 定理**——将最优假设检验的内部数理逻辑转化为可量化、可交互的参数化模型。

---

## 📖 研发动机与背景

经典统计推断的理论体系依赖于一系列高度抽象的数学概念：**充分性**、**完备性**、**似然比**、**单调似然比 (MLR) 族**、**一致最优 (UMP) 检验** 以及 **功效函数 (Power Function)**。在常规的解析推导中，其几何映射与决策论层面的直观特征往往难以被直接观察。

本项目致力于建立抽象理论方程与动态数据可视化之间的桥梁，通过参数空间的直接操控与系统即时反馈，实现以下核心目标：

- 具象化抽样变异性 (Sampling Variability) 对统计推断边界的影响。
- 通过图形映射，验证并可视化充分统计量 (Sufficient Statistic) 的信息无损特征。
- 在动态环境中量化假设检验的 检验水平 (Size) 与 功效 (Power) 之间的权衡博弈。
- 构建并求解全局功效曲线的参数空间映射。
- 揭示 $p$-value 作为连续证据尺度在 Fisher 框架与 Neyman–Pearson 决策理论中的互补性质。
- 验证 Neyman–Pearson 引理在“简单假设对简单假设”场景中的极值性质，并在单调似然比 (MLR) 族中通过 Karlin–Rubin 定理延展至单边 UMP 检验。

## 🗺️ 实验工作流 (Experimental Workflow)

本系统的架构设计遵循严格的统计分析逻辑，提供以下连续的实验工作流：

1. **经验数据生成与先验盲测 (Empirical Data Generation)**：系统在后台随机实例化一个分布族并利用蒙特卡洛方法生成样本集（含核密度估计 KDE），隐藏数据生成过程 (DGP)。用户需基于实证分布形态进行先验模型假设，借此验证模型误设 (Model Misspecification) 对后续推断的潜在影响。
2. **严格假设构建 (Formal Hypothesis Formulation)**：在确定的概率模型下，严格界定 $H_0$ 和 $H_1$ 的参数子空间。系统执行嵌套性与 MLR 条件的自动校验，并输出规范的数理逻辑记号。
3. **降维映射与充分性验证 (Dimensionality Reduction)**：展示高维多元样本空间 $\mathbb{R}^n$ 如何投影至一维完备充分统计量 $T(X)$（如样本总和），直观演绎 Fisher–Neyman 因子分解定理的降维效应。
4. **最优检验边界分析 (Optimal Test Theater)**：并排渲染“任意拒绝域”与“似然比拒绝域”的功效函数。通过阈值参数的调节，实时计算 Size 与 Power 的动态积分，证明 Neyman–Pearson 框架下的最优性。
5. **证据尺度量化 ($p$-value Quantification)**：在 $T$ 的抽样分布空间中定位观测统计量，积分尾部极端区域，计算高精度的理论 $p$ 值。
6. **事后验证与分析 (Post-Hoc Analysis)**：系统最终解密底层的真实 DGP，基于设定的 $\alpha$ 阈值评估检验决策的有效性，严格判定是否发生第一类错误 (Type I Error) 或第二类错误 (Type II Error)。

## 🧮 参数化模型空间

系统底层算法引擎支持一系列非负、具备完备充分统计量且严格满足单调似然比 (MLR) 属性的分布族。在所选定的分布族中，其完备充分统计量均为样本总和 $\sum X_i$：

- **泊松分布**（均值未知）：$\mathrm{Pois}(\lambda)$，其中 $\lambda>0$。
- **二项分布**（试验次数已知，成功概率未知）：$\mathrm{Bin}(n,p)$，其中 $n$ 固定，$p\in(0,1)$。
- **指数分布**（率参数未知）：$\mathrm{Exp}(\lambda)$，其中 $\lambda>0$。
- **几何分布**（成功概率未知，支持 $1,2,\dots$）：$\mathrm{Geom}(p)$，其中 $p\in(0,1)$。
- **伽马分布**（形状已知，尺度未知）：$\mathrm{Gamma}(k,\theta)$，其中 $k$ 固定，$\theta>0$。

上述模型涵盖了典型的离散与连续概率测度。在底层计算中，离散分布支持**随机化检验 (Randomized Tests)** 的理论扩展，以确保在有限样本下精确控制给定的显著性水平 $\alpha$。

## 🔬 系统模块架构

### 1. 抽样分布与核密度估计
利用 Gaussian Kernel 计算样本数据的连续密度近似。隐藏理论模型参数，仅提供描述性统计量与 KDE 曲线。

### 2. 假设检验配置面板
提供严谨的布尔逻辑边界配置（闭区间、开区间、点假设），动态阻断不合法的重叠假设设定。

### 3. 全局功效函数演算 (Power Function Calculation)
采用 Beasley-Springer-Moro 高精度有理逼近等数值方法，在整个参数支持域上绘制 $P(\text{Reject } H_0 \mid \theta)$ 的连续轨迹。支持离散模型的阶梯状渲染与连续模型的平滑过渡。

### 4. 临界域拓扑可视化
高对比度区分接受域与拒绝域的边界。通过数值积分实时渲染第一类错误与第二类错误的分布面积。

## ⚙️ 底层算法与数学完备性 (Under the Hood)

为确保学术级精度与脱机可用性，本系统**未依赖**任何外部第三方黑盒统计库（如 R 或 SciPy 的 API）。所有的理论分布与临界值计算均在纯 JavaScript 定制计算引擎 (`src/utils/math.js`) 中从底层实现：
- 高斯核密度评估 (KDE) 算法。
- 标准正态分布 CDF 的 Abramowitz-Stegun 高效近似展开。
- Inverse Normal CDF (Probit) 的 Beasley-Springer-Moro 有理逼近。
- Gamma 与 Exponential 族的 Wilson-Hilferty 变换及分位数反演计算。
- 离散分布下带有连续性校正的临界边界界定算法。

## 🛠 技术实现栈

- **前端框架**：React 18 (组件化架构与状态机闭环)
- **构建工具**：Vite (模块热替换与生产级混淆打包)
- **可视化层**：Apache ECharts (高性能 Canvas 渲染与数据驱动图形)
- **核心算法**：Vanilla JS (自实现数理统计底层函数库)

## 🚀 研究与扩展方向

- [ ] 在系统底层引入双侧 UMPU (一致最强有力无偏) 检验算法。
- [ ] 针对非 MLR 场景（如多峰分布或混合模型）引入条件推断机制。
- [ ] 扩展参数化模型空间至更广泛的指数族分布（Inverse Gaussian, Negative Binomial）。
- [ ] 构建自动化的分析报告导出模块（基于 LaTeX 排版系统规范）。

---
*统计推断可视实验室 —— 将抽象推导转化为可见的参数矩阵。*