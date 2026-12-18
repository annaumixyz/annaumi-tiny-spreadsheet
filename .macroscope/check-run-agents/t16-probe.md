---
title: T16 Probe Check
model: gpt-6-luna
reasoning: off
conclusion: failure
input: full_diff
maxBudgetPerRun: 0.05
---
Report success only if the PR contains no Python files. If any .py file changed, report a failure finding naming it.
