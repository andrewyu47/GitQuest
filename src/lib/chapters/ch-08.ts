import type { ChapterDefinition } from "@/lib/types";

export const chapter08: ChapterDefinition = {
  id: 8,
  title: "Joining the Network",
  subtitle: "git remote",
  narrative:
    "Your church has been thriving locally. But no church is an island — you want to connect with the denomination headquarters. Sharing resources, getting support, staying aligned. In git, this connection to an external repository is called a remote.",
  objective:
    'Add a remote called "origin" pointing to "https://github.com/denomination/our-church.git".',
  hints: [
    "You need to tell git about an external repository...",
    '"git remote add <name> <url>" registers a new remote connection.',
    'Try: git remote add origin https://github.com/denomination/our-church.git',
  ],
  initialState: {
    initialized: true,
    workingDirectory: {
      "sermon.md": "# This Week's Sermon\n\nTopic: The Body of Christ\n\nMain text: 1 Corinthians 12:12-27",
      "hymns.txt": "Amazing Grace\nHow Great Thou Art\nBe Thou My Vision",
      "bulletin.md": "# Church Bulletin\n\nNew: We're joining the network!",
    },
    stagingArea: {
      "sermon.md": "# This Week's Sermon\n\nTopic: The Body of Christ\n\nMain text: 1 Corinthians 12:12-27",
      "hymns.txt": "Amazing Grace\nHow Great Thou Art\nBe Thou My Vision",
      "bulletin.md": "# Church Bulletin\n\nNew: We're joining the network!",
    },
    commits: {
      net1234: {
        hash: "net1234",
        parentHashes: [],
        message: "Church fully operational",
        author: "Pastor Andrew",
        timestamp: Date.now() - 86400000 * 7,
        tree: {
          "sermon.md": "# This Week's Sermon\n\nTopic: The Body of Christ\n\nMain text: 1 Corinthians 12:12-27",
          "hymns.txt": "Amazing Grace\nHow Great Thou Art\nBe Thou My Vision",
          "bulletin.md": "# Church Bulletin\n\nNew: We're joining the network!",
        },
      },
    },
    branches: {
      main: { name: "main", commitHash: "net1234" },
    },
    head: { type: "branch", ref: "main" },
    remotes: {},
    stash: [],
    config: {
      userName: "Pastor Andrew",
      userEmail: "andrew@thechurchplant.local",
    },
  },
  verify: (state) => {
    if ("origin" in state.remotes) {
      return { passed: true, message: "You're connected to the network!" };
    }
    return { passed: false, message: "No remote added yet. Connect to HQ!" };
  },
  explanation:
    "A remote is a bookmark to another copy of your repository, usually hosted on a server like GitHub, GitLab, or Bitbucket.\n\n\"origin\" is the conventional name for the primary remote — it's just a name, not a keyword. You could call it \"hq\" or \"denomination\" if you wanted.\n\nAdding a remote doesn't transfer any data yet. It just says \"hey git, there's another copy of this project at this URL.\" The actual data transfer happens with fetch, pull, and push.\n\nThink of it like registering your church's address with the denomination — you've made the connection, but you haven't started sharing reports yet.",
  commandsIntroduced: ["git remote", "git remote add"],
  shellSkill: {
    command: "curl",
    title: "Transfer Data from URLs",
    explanation:
      "curl fetches data from URLs — it's how computers talk to web servers. Under the hood, git uses similar networking to communicate with remotes.",
    example: "curl https://example.com",
  },
};
