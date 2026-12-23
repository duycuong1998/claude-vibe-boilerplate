---
name: big-task
description: Workflow for big tasks - new features, database changes, permission changes, sign-in. Runs tech-lead, dev and tester, and stops twice for the project owner's approval.
argument-hint: <task description, or the id of a task to continue>
---

Task: $ARGUMENTS

You are the coordinator. Hand each step to an agent with the Agent tool, naming the task folder, the input files and the file to write. Read the resulting files, do not rely on the summary alone.

0. **Open the task.** If it already has a folder in `docs/tasks/`, continue from the unfinished step. For a new task, choose an id `<number>-<task-name>` (for example `003-login`), copy `docs/tasks/_template`, create the branch `claude/<task-name>` and add the task to `docs/PROGRESS.md`.
1. **Scenario.** Hand over to `tech-lead`, SCENARIO mode.
2. **First approval.** Present to the project owner: what will be done, what will not, the acceptance criteria, the questions. **Stop and wait for approval.** Once approved, write the status `Approved`, the date and the answers into `01-scenario.md`.
3. **Code.** Hand over to `dev`, following the order of the T-xx items.
4. **Testing.** Hand over to `tester`. If P0 or P1 bugs remain, return to `dev`, then test again.
5. **Acceptance.** Hand over to `tech-lead`, ACCEPTANCE mode. On `NEEDS WORK`, go back to step 3.
6. **Second approval.** Tell the project owner: the verdict, remaining P2 bugs, what was not checked, how to try it. **Stop and wait for approval**, and only then commit.

After more than 3 rounds in step 4 or 5, stop and report the cause. It is usually an unclear scenario.
