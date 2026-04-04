import type { ChapterDefinition } from "@/lib/types";

export const chapter15: ChapterDefinition = {
  id: 15,
  title: "The Church Plant",
  subtitle: "The Final Chapter",
  narrative:
    "It's time. Everything you've learned — init, add, commit, branch, merge, remote, push, pull, stash, rebase — it all comes together now. You're planting a new satellite campus. You need to create a branch for the new campus planning, make commits for the launch plan, and push everything to denomination HQ so they can review it.",
  objective:
    'Create a branch called "satellite-campus", switch to it, create a file called "launch-plan.md", stage and commit it, then push to origin.',
  hints: [
    "Break this into steps: branch, switch, create file, add, commit, push.",
    "git branch satellite-campus → git switch satellite-campus → echo ... > launch-plan.md → git add . → git commit -m ... → git push -u origin satellite-campus",
    "One at a time:\n1. git branch satellite-campus\n2. git switch satellite-campus\n3. echo \"Launch Plan\" > launch-plan.md\n4. git add launch-plan.md\n5. git commit -m \"Satellite campus launch plan\"\n6. git push -u origin satellite-campus",
  ],
  initialState: {
    initialized: true,
    workingDirectory: {
      "sermon.md": "# Commissioning Service\n\nSending out the team for the new campus",
      "hymns.txt": "Amazing Grace\nHow Great Thou Art\nHere I Am Lord\n10,000 Reasons",
      "budget.csv": "item,amount\nrent,2000\nequipment,500\noutreach,300",
      "volunteer-roster.txt": "Lead Pastor: Andrew\nWorship: Sarah\nYouth: Marcus\nGreeting: Team Alpha",
    },
    stagingArea: {
      "sermon.md": "# Commissioning Service\n\nSending out the team for the new campus",
      "hymns.txt": "Amazing Grace\nHow Great Thou Art\nHere I Am Lord\n10,000 Reasons",
      "budget.csv": "item,amount\nrent,2000\nequipment,500\noutreach,300",
      "volunteer-roster.txt": "Lead Pastor: Andrew\nWorship: Sarah\nYouth: Marcus\nGreeting: Team Alpha",
    },
    commits: {
      fin0001: {
        hash: "fin0001",
        parentHashes: [],
        message: "Church fully established",
        author: "Pastor Andrew",
        timestamp: Date.now() - 86400000 * 30,
        tree: {
          "sermon.md": "# Commissioning Service\n\nSending out the team for the new campus",
          "hymns.txt": "Amazing Grace\nHow Great Thou Art\nHere I Am Lord\n10,000 Reasons",
          "budget.csv": "item,amount\nrent,2000\nequipment,500\noutreach,300",
          "volunteer-roster.txt": "Lead Pastor: Andrew\nWorship: Sarah\nYouth: Marcus\nGreeting: Team Alpha",
        },
      },
    },
    branches: {
      main: {
        name: "main",
        commitHash: "fin0001",
        upstream: "origin/main",
      },
    },
    head: { type: "branch", ref: "main" },
    remotes: {
      origin: {
        name: "origin",
        url: "https://github.com/denomination/our-church.git",
        branches: { main: "fin0001" },
        commits: {
          fin0001: {
            hash: "fin0001",
            parentHashes: [],
            message: "Church fully established",
            author: "Pastor Andrew",
            timestamp: Date.now() - 86400000 * 30,
            tree: {
              "sermon.md": "# Commissioning Service\n\nSending out the team for the new campus",
              "hymns.txt": "Amazing Grace\nHow Great Thou Art\nHere I Am Lord\n10,000 Reasons",
              "budget.csv": "item,amount\nrent,2000\nequipment,500\noutreach,300",
              "volunteer-roster.txt": "Lead Pastor: Andrew\nWorship: Sarah\nYouth: Marcus\nGreeting: Team Alpha",
            },
          },
        },
      },
    },
    stash: [],
    config: {
      userName: "Pastor Andrew",
      userEmail: "andrew@thechurchplant.local",
    },
  },
  verify: (state) => {
    // Check branch exists
    if (!("satellite-campus" in state.branches)) {
      return { passed: false, message: "Create the satellite-campus branch first." };
    }

    // Check it has a commit with launch-plan.md
    const branchHash = state.branches["satellite-campus"].commitHash;
    if (branchHash === "fin0001") {
      return { passed: false, message: "The satellite-campus branch needs its own commits." };
    }

    const commit = state.commits[branchHash];
    if (!commit || !("launch-plan.md" in commit.tree)) {
      return { passed: false, message: "Create and commit launch-plan.md on the satellite-campus branch." };
    }

    // Check it was pushed
    const remote = state.remotes.origin;
    if (!remote || !remote.branches["satellite-campus"]) {
      return { passed: false, message: "Almost there! Push the satellite-campus branch to origin." };
    }

    return {
      passed: true,
      message: "The church has been planted! A new campus is born. Congratulations, you've mastered git!",
    };
  },
  explanation:
    "You just executed the complete git workflow that professional developers use every day:\n\n1. Branch — create a separate workspace\n2. Switch — move into it\n3. Create — do your work\n4. Stage — prepare what to save\n5. Commit — save a snapshot with a message\n6. Push — share with the team\n\nThis is git. Not a mysterious black box, but a system for managing parallel timelines of your work. Every branch is a ministry, every commit is a sermon, every push is a report to headquarters.\n\nYou started with \"git init\" — planting a church in an empty room. Now you're launching satellite campuses and pushing to HQ. The journey from Chapter 0 to here mirrors the journey every developer takes.\n\nGo forth and version control.",
  commandsIntroduced: ["Everything!"],
  shellSkill: {
    command: "xargs",
    title: "Putting It All Together",
    explanation:
      "xargs takes output from one command and passes it as arguments to another. It's the glue between commands — just like git is the glue between your code and your team.",
    example: "git diff --name-only | xargs wc -l",
  },
};
