import type {
  UserProfile,
  SubjectProgress,
  StudyGoal,
  UpcomingExam,
  Conversation,
  PdfDocumentRecord,
  YouTubeVideo,
  StudyNote,
  StudyTask,
  BookmarkItem,
  FlashcardItem,
  QuizResultRecord,
  StudyLogEntry,
  ExamQuestionItem,
  TimetableSlot,
} from '../types';

export const DEMO_USER: UserProfile = {
  uid: 'demo-student-001',
  displayName: 'Student',
  email: 'kuruvakarthik777@gmail.com',
  college: 'JNTU Hyderabad',
  branch: 'B.Tech CSE — Semester 5',
  xp: 2840,
  level: 7,
  streak: 12,
  bestStreak: 19,
  dailyGoalMinutes: 180,
  studiedMinutesToday: 126,
  isDemo: true,
  badges: [
    { id: 'b1', title: 'Streak Master', description: '10+ consecutive study days', icon: 'Flame', unlockedAt: '2026-12-18', color: 'from-blue-400 to-brand-500' },
    { id: 'b2', title: 'Algorithm Ace', description: 'Scored 90%+ in Sorting Challenge', icon: 'Cpu', unlockedAt: '2026-12-15', color: 'from-brand-400 to-blue-500' },
    { id: 'b3', title: 'PDF Scholar', description: 'Analyzed 3+ textbook PDFs', icon: 'FileText', unlockedAt: '2026-12-12', color: 'from-brand-400 to-brand-600' },
    { id: 'b4', title: 'Night Owl', description: 'Completed 5 Pomodoro focus sessions', icon: 'Moon', unlockedAt: '2026-12-10', color: 'from-brand-400 to-brand-600' },
    { id: 'b5', title: 'Quiz Gladiator', description: 'Win 10 MCQ quiz battles', icon: 'Trophy', color: 'from-blue-400 to-brand-500' },
    { id: 'b6', title: 'ML Pioneer', description: 'Master AI & ML Fundamentals unit', icon: 'Sparkles', color: 'from-blue-400 to-brand-500' },
  ],
};

export const INITIAL_SUBJECTS: SubjectProgress[] = [
  { id: 'dsa', name: 'Data Structures & Algorithms', code: 'CS301', progress: 78, color: '#123B85', unitsCompleted: 4, totalUnits: 5, masteryScore: 86, nextTopic: 'Dijkstra & Shortest Paths', lastStudied: '2 hours ago' },
  { id: 'ml', name: 'Machine Learning & AI', code: 'CS502', progress: 62, color: '#2563EB', unitsCompleted: 3, totalUnits: 5, masteryScore: 79, nextTopic: 'Backpropagation & Gradient Descent', lastStudied: 'Yesterday' },
  { id: 'dbms', name: 'Database Management', code: 'CS304', progress: 84, color: '#071A3D', unitsCompleted: 4, totalUnits: 5, masteryScore: 91, nextTopic: 'B+ Tree Indexing', lastStudied: '5 hours ago' },
  { id: 'os', name: 'Operating Systems', code: 'CS303', progress: 54, color: '#123B85', unitsCompleted: 2, totalUnits: 5, masteryScore: 71, nextTopic: 'Deadlock Avoidance (Banker’s)', lastStudied: '2 days ago' },
  { id: 'math', name: 'Discrete Mathematics', code: 'MA201', progress: 69, color: '#2563EB', unitsCompleted: 3, totalUnits: 5, masteryScore: 82, nextTopic: 'Graph Coloring & Planarity', lastStudied: '3 days ago' },
];

export const INITIAL_GOALS: StudyGoal[] = [
  { id: 'g1', title: 'Sorting Steps & Speed', topic: 'Sorting Steps & Speed', subject: 'DSA', targetMinutes: 45, completedMinutes: 45, elapsedSeconds: 45 * 60, xpAwarded: true, done: true },
  { id: 'g2', title: 'Clean Database Tables', topic: 'Clean Database Tables', subject: 'DBMS', targetMinutes: 40, completedMinutes: 40, elapsedSeconds: 40 * 60, xpAwarded: true, done: true },
  { id: 'g3', title: 'How Models Learn', topic: 'How Models Learn', subject: 'ML & AI', targetMinutes: 50, completedMinutes: 26, elapsedSeconds: 26 * 60, xpAwarded: false, done: false },
  { id: 'g4', title: 'Stop Deadlocks Simply', topic: 'Stop Deadlocks Simply', subject: 'OS', targetMinutes: 45, completedMinutes: 15, elapsedSeconds: 15 * 60, xpAwarded: false, done: false },
];

export const INITIAL_EXAMS: UpcomingExam[] = [
  {
    id: 'ex1',
    subject: 'Data Structures & Algorithms',
    code: 'CS301',
    date: '2027-01-08',
    readiness: 82,
    syllabusUnits: ['Unit 1: Complexity & Arrays', 'Unit 2: Stacks & Queues', 'Unit 3: Trees & BST', 'Unit 4: Graphs & Shortest Path', 'Unit 5: Dynamic Programming'],
    weakTopics: ['AVL Tree Rotations', 'Dynamic Programming Memoization'],
    color: '#123B85',
  },
  {
    id: 'ex2',
    subject: 'Machine Learning & AI',
    code: 'CS502',
    date: '2027-01-12',
    readiness: 68,
    syllabusUnits: ['Unit 1: Regression', 'Unit 2: Classification & SVM', 'Unit 3: Neural Networks', 'Unit 4: Clustering & PCA', 'Unit 5: Evaluation Metrics'],
    weakTopics: ['Backpropagation Chain Rule', 'SVM Kernel Trick'],
    color: '#2563EB',
  },
  {
    id: 'ex3',
    subject: 'Operating Systems',
    code: 'CS303',
    date: '2027-01-16',
    readiness: 59,
    syllabusUnits: ['Unit 1: Processes & Threads', 'Unit 2: CPU Scheduling', 'Unit 3: Deadlocks', 'Unit 4: Memory & Paging', 'Unit 5: File Systems'],
    weakTopics: ['Banker’s Algorithm Safety', 'Thrashing & Working Set'],
    color: '#2563EB',
  },
];

export const PERFORMANCE_DATA = [
  { day: 'Mon', studyHours: 2.5, quizScore: 76, focus: 82 },
  { day: 'Tue', studyHours: 3.1, quizScore: 81, focus: 88 },
  { day: 'Wed', studyHours: 1.8, quizScore: 74, focus: 72 },
  { day: 'Thu', studyHours: 4.0, quizScore: 87, focus: 92 },
  { day: 'Fri', studyHours: 3.4, quizScore: 84, focus: 86 },
  { day: 'Sat', studyHours: 4.6, quizScore: 91, focus: 94 },
  { day: 'Sun', studyHours: 2.8, quizScore: 89, focus: 90 },
];

export const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv-1',
    title: 'Binary Search Tree vs AVL Tree',
    subject: 'Data Structures & Algorithms',
    language: 'en',
    updatedAt: '2026-12-22T10:30:00Z',
    messages: [
      {
        id: 'm1',
        role: 'user',
        content: 'Explain Binary Search Tree vs AVL Tree with a diagram and simple example.',
        timestamp: '10:28 AM',
        language: 'en',
        answerMode: 'explain',
      },
      {
        id: 'm2',
        role: 'assistant',
        isDemo: true,
        timestamp: '10:28 AM',
        language: 'en',
        answerMode: 'explain',
        content: `### BST vs AVL Tree — Made Simple

A **Binary Search Tree (BST)** keeps smaller values on the left and larger values on the right. If you insert already sorted data (\`10, 20, 30, 40\`), it becomes skewed like a linked list and slows down to \`O(n)\`.

An **AVL Tree** is a **self-balancing BST** where every node maintains a Balance Factor:
\`BF = height(left) - height(right) ∈ {-1, 0, +1}\`

#### Step-by-Step Comparison
1. **Insertion**: Both insert like a normal BST.
2. **Balance Check**: Only AVL checks BF on ancestors and applies **LL, RR, LR, or RL rotations**.
3. **Worst-Case Search**: BST = \`O(n)\`, AVL = **guaranteed \`O(log n)\`**.

#### Practical Example
Think of a phonebook: a skewed BST is like reading every page one-by-one; an AVL tree is like opening right in the middle every single time!`,
        diagram: `Unbalanced BST (10 -> 20 -> 30)     AVL Tree (After RR Rotate)
       10                                      20
         \\                                    /  \\
          20             ====>              10    30
            \\
             30`,
      },
    ],
  },
];

export const INITIAL_PDFS: PdfDocumentRecord[] = [
  {
    id: 'pdf-dsa-unit3',
    fileName: 'CS301_Trees_and_Graphs_Notes.pdf',
    subject: 'Data Structures & Algorithms',
    pageCount: 18,
    fileSizeKB: 1420,
    uploadedAt: '2026-12-20T14:20:00Z',
    isDemo: true,
    rawPageTexts: [
      { page: 1, text: 'Unit 3: Trees and Binary Search Trees. Introduction to hierarchical data structures, root, leaf, height, depth, and traversals (Inorder, Preorder, Postorder).' },
      { page: 6, text: 'AVL Trees and Self-Balancing. Balance factor BF = hL - hR. Rotations: LL, RR, LR, RL guarantee O(log n) height.' },
      { page: 12, text: 'Unit 4: Graph Algorithms. BFS uses a Queue, DFS uses a Stack. Dijkstra computes single-source shortest paths for non-negative edge weights.' },
    ],
    modeSummaries: {
      beginner: 'This PDF teaches how computers organize connected information like family trees (Trees) and city road maps (Graphs). Trees prevent messy tangles using balancing tricks called AVL rotations, while Graph algorithms like BFS and Dijkstra help find the shortest route quickly!',
      detailed: 'Covers hierarchical Tree structures (BST invariants, recursive DFS traversals — Inorder, Preorder, Postorder), self-balancing AVL trees with single (LL/RR) and double (LR/RL) rotations preserving O(log n) operations, plus Graph representations (adjacency matrix/list), BFS/DFS traversals, and Dijkstra’s greedy shortest-path algorithm with priority queues.',
      exam: 'High-weightage exam topics: (1) Construct an AVL tree from a given key sequence showing balance factors & rotations [10 marks, p.6-10]; (2) Differentiate BFS vs DFS with complexity [5 marks, p.12-14]; (3) Trace Dijkstra’s algorithm table step-by-step [10 marks, p.15-18]; (4) Define Balance Factor & Complete Binary Tree [2 marks, p.2, p.6].',
    },
    units: [
      {
        title: 'Unit 3: Binary Trees & AVL Balancing',
        pages: 'pp. 1–10',
        summary: 'Core tree terminology, recursive traversals, BST operations, and AVL self-balancing rotations.',
        topics: [
          { title: 'BST Property & Traversals', page: 2, explanation: 'Inorder traversal of a valid BST always yields keys in sorted ascending order.' },
          { title: 'AVL Balance Factor', page: 6, explanation: 'Every node must keep |height(left) - height(right)| ≤ 1 using LL, RR, LR, or RL rotations.' },
        ],
      },
      {
        title: 'Unit 4: Graph Traversals & Shortest Paths',
        pages: 'pp. 11–18',
        summary: 'Graph representation, BFS/DFS traversal strategies, and Dijkstra’s shortest-path algorithm.',
        topics: [
          { title: 'BFS vs DFS Traversal', page: 12, explanation: 'BFS explores level-by-level via a Queue (shortest unweighted path); DFS goes deep via a Stack/recursion.' },
          { title: 'Dijkstra’s Greedy Algorithm', page: 15, explanation: 'Maintains visited set and min-heap to relax edges for non-negative weighted graphs in O((V+E) log V).' },
        ],
      },
    ],
    importantQA: [
      {
        question: 'Define Balance Factor in an AVL Tree.',
        answer: 'Balance Factor (BF) of a node is height(left subtree) minus height(right subtree). For a valid AVL tree, every node must satisfy BF ∈ {-1, 0, +1}.',
        marks: 2,
        pageRef: 6,
      },
      {
        question: 'Compare BFS and DFS graph traversals with applications.',
        answer: 'BFS uses a Queue, explores neighbors level-wise, and finds shortest paths in unweighted graphs. DFS uses a Stack (or recursion), explores depth-wise, and is ideal for topological sorting, cycle detection, and maze solving. Both take O(V + E) time with adjacency lists.',
        marks: 5,
        pageRef: 12,
      },
      {
        question: 'Explain Dijkstra’s Shortest Path Algorithm with complexity analysis and limitation.',
        answer: 'Initialize dist[src]=0 and all others=∞. Repeatedly pop the unvisited vertex u with minimum distance from a min-priority queue and relax every outgoing edge (u,v): if dist[u]+w < dist[v], update dist[v]. Time complexity is O((V+E) log V) with a binary heap. Limitation: fails on negative edge weights (use Bellman-Ford instead).',
        marks: 10,
        pageRef: 15,
      },
    ],
    flashcards: [
      { id: 'pf1', front: 'Which traversal of a BST outputs sorted keys?', back: 'Inorder traversal (Left → Root → Right).', subject: 'DSA', pageRef: 2, mastered: true, difficulty: 'easy' },
      { id: 'pf2', front: 'What triggers an LR double rotation in AVL?', back: 'Left child has BF = -1 and parent node has BF = +2.', subject: 'DSA', pageRef: 7, mastered: false, difficulty: 'hard' },
      { id: 'pf3', front: 'Which data structure powers BFS?', back: 'A FIFO Queue.', subject: 'DSA', pageRef: 12, mastered: true, difficulty: 'easy' },
      { id: 'pf4', front: 'When does Dijkstra’s algorithm fail?', back: 'When the graph contains negative-weight edges.', subject: 'DSA', pageRef: 17, mastered: false, difficulty: 'medium' },
    ],
    quiz: [
      { id: 'pq1', question: 'What is the worst-case height of an AVL tree with n nodes?', options: ['O(n)', 'O(log n)', 'O(√n)', 'O(n log n)'], correctIndex: 1, explanation: 'Self-balancing rotations guarantee logarithmic height O(log n).', pageRef: 6 },
      { id: 'pq2', question: 'Which traversal visits nodes level by level?', options: ['DFS', 'Preorder', 'BFS', 'Postorder'], correctIndex: 2, explanation: 'BFS uses a queue to process vertices layer by layer.', pageRef: 12 },
      { id: 'pq3', question: 'Dijkstra’s algorithm runs in what time with a min-heap?', options: ['O(V)', 'O(V³)', 'O((V+E) log V)', 'O(E²)'], correctIndex: 2, explanation: 'Priority queue extraction and relaxation give O((V+E) log V).', pageRef: 16 },
    ],
    mindMap: {
      root: 'Trees & Graphs (CS301)',
      branches: [
        { label: 'BST Basics', children: ['Left < Root < Right', 'Inorder = Sorted', 'O(log n) Avg'] },
        { label: 'AVL Balancing', children: ['BF ∈ {-1,0,1}', 'LL / RR Single', 'LR / RL Double'] },
        { label: 'Graph Traversals', children: ['BFS (Queue)', 'DFS (Stack)', 'O(V+E) Time'] },
        { label: 'Shortest Path', children: ['Dijkstra (Greedy)', 'Min-Heap', 'No Neg. Weights'] },
      ],
    },
  },
  {
    id: 'pdf-ml-unit2',
    fileName: 'CS502_Neural_Networks_Gradient_Descent.pdf',
    subject: 'Machine Learning & AI',
    pageCount: 14,
    fileSizeKB: 980,
    uploadedAt: '2026-12-19T09:15:00Z',
    isDemo: true,
    rawPageTexts: [
      { page: 1, text: 'Perceptron model, weights, bias, activation functions: Sigmoid, ReLU, Tanh.' },
      { page: 8, text: 'Gradient Descent update rule: w = w - η * ∇L(w). Learning rate η controls convergence.' },
    ],
    modeSummaries: {
      beginner: 'Neural networks learn by guessing, checking how wrong they were, and nudging their knobs (weights) slightly downhill toward less error — like rolling a marble down a bowl!',
      detailed: 'Covers McCulloch-Pitts & Perceptron models, non-linear activations (ReLU, Sigmoid, Softmax), loss functions (MSE, Cross-Entropy), and weight optimization via Gradient Descent and Backpropagation chain rule.',
      exam: 'Focus on deriving weight update equations [10 marks, p.8], comparing ReLU vs Sigmoid vanishing gradient [5 marks, p.4], and defining Learning Rate η [2 marks, p.8].',
    },
    units: [
      {
        title: 'Unit 2: Perceptrons & Activation Functions',
        pages: 'pp. 1–7',
        summary: 'Neuron computation z = w·x + b followed by non-linear activations.',
        topics: [
          { title: 'Why ReLU Beats Sigmoid', page: 4, explanation: 'ReLU(x)=max(0,x) avoids vanishing gradients in deep layers.' },
        ],
      },
      {
        title: 'Unit 3: Gradient Descent & Backprop',
        pages: 'pp. 8–14',
        summary: 'Iterative loss minimization using learning rate and partial derivatives.',
        topics: [
          { title: 'Learning Rate Tuning', page: 9, explanation: 'Too large overshoots minimum; too small converges slowly.' },
        ],
      },
    ],
    importantQA: [
      {
        question: 'State the Gradient Descent weight update equation.',
        answer: 'w_new = w_old − η · (∂L / ∂w), where η is the learning rate and ∂L/∂w is the gradient of the loss with respect to weight w.',
        marks: 2,
        pageRef: 8,
      },
      {
        question: 'Explain the vanishing gradient problem in Sigmoid networks.',
        answer: 'The derivative of sigmoid peaks at 0.25 and approaches 0 for large |z|. Multiplying many small derivatives across deep layers causes early layer gradients to vanish, halting learning. ReLU alleviates this with gradient 1 for x > 0.',
        marks: 5,
        pageRef: 4,
      },
    ],
    flashcards: [
      { id: 'pf5', front: 'Derivative of ReLU(x) for x > 0?', back: '1 (constant, prevents vanishing gradient).', subject: 'ML & AI', pageRef: 4, mastered: true, difficulty: 'easy' },
      { id: 'pf6', front: 'What happens if learning rate η is too high?', back: 'Training diverges or oscillates across the minimum.', subject: 'ML & AI', pageRef: 9, mastered: false, difficulty: 'medium' },
    ],
    quiz: [
      { id: 'pq4', question: 'Which activation function outputs values in (0, 1)?', options: ['ReLU', 'Sigmoid', 'Tanh', 'Linear'], correctIndex: 1, explanation: 'Sigmoid σ(x) = 1 / (1 + e⁻ˣ) squashes inputs to (0,1).', pageRef: 3 },
    ],
    mindMap: {
      root: 'Neural Networks (CS502)',
      branches: [
        { label: 'Activations', children: ['Sigmoid (0,1)', 'ReLU max(0,x)', 'Softmax'] },
        { label: 'Optimization', children: ['Loss Function', 'Gradient Descent', 'Learning Rate η'] },
        { label: 'Backprop', children: ['Chain Rule', 'Error Signals', 'Weight Updates'] },
      ],
    },
  },
];

export const DEMO_YOUTUBE_VIDEOS: YouTubeVideo[] = [
  {
    id: '8hly31xKli0',
    title: 'Algorithms and Data Structures Tutorial - Full Course for Beginners',
    channelName: 'freeCodeCamp.org',
    thumbnail: 'https://img.youtube.com/vi/8hly31xKli0/hqdefault.jpg',
    duration: '5:22:09',
    url: 'https://www.youtube.com/watch?v=8hly31xKli0',
    embedUrl: 'https://www.youtube.com/embed/8hly31xKli0',
    subject: 'Data Structures & Algorithms',
    unit: 'Unit 1–4',
    language: 'English',
    difficulty: 'Beginner',
    description: 'Complete visual guide to arrays, linked lists, trees, sorting, and graph search.',
    isDemo: true,
  },
  {
    id: 'RBSGKlAvoiM',
    title: 'Data Structures Easy to Advanced Course',
    channelName: 'WilliamFiset',
    thumbnail: 'https://img.youtube.com/vi/RBSGKlAvoiM/hqdefault.jpg',
    duration: '8:03:17',
    url: 'https://www.youtube.com/watch?v=RBSGKlAvoiM',
    embedUrl: 'https://www.youtube.com/embed/RBSGKlAvoiM',
    subject: 'Data Structures & Algorithms',
    unit: 'Unit 3: Trees & AVL',
    language: 'English',
    difficulty: 'Advanced',
    description: 'Deep dive into AVL trees, heaps, union-find, and priority queues with clean animations.',
    isDemo: true,
  },
  {
    id: 'IHZwWFHWa-w',
    title: 'Gradient Descent, How Neural Networks Learn',
    channelName: '3Blue1Brown',
    thumbnail: 'https://img.youtube.com/vi/IHZwWFHWa-w/hqdefault.jpg',
    duration: '21:00',
    url: 'https://www.youtube.com/watch?v=IHZwWFHWa-w',
    embedUrl: 'https://www.youtube.com/embed/IHZwWFHWa-w',
    subject: 'Machine Learning & AI',
    unit: 'Unit 3: Neural Networks',
    language: 'English',
    difficulty: 'Beginner',
    description: 'Intuitive visual explanation of cost functions, gradients, and neural network training.',
    isDemo: true,
  },
  {
    id: 'Ilg3gGewQ5U',
    title: 'What is Backpropagation Really Doing?',
    channelName: '3Blue1Brown',
    thumbnail: 'https://img.youtube.com/vi/Ilg3gGewQ5U/hqdefault.jpg',
    duration: '13:53',
    url: 'https://www.youtube.com/watch?v=Ilg3gGewQ5U',
    embedUrl: 'https://www.youtube.com/embed/Ilg3gGewQ5U',
    subject: 'Machine Learning & AI',
    unit: 'Unit 3: Backpropagation',
    language: 'English',
    difficulty: 'Intermediate',
    description: 'Crystal clear intuition behind backpropagation before diving into calculus.',
    isDemo: true,
  },
  {
    id: 'vBURTt97EkA',
    title: 'Operating Systems Crash Course — Processes, Scheduling & Deadlocks',
    channelName: 'Gate Smashers',
    thumbnail: 'https://img.youtube.com/vi/vBURTt97EkA/hqdefault.jpg',
    duration: '14:28',
    url: 'https://www.youtube.com/watch?v=vBURTt97EkA',
    embedUrl: 'https://www.youtube.com/embed/vBURTt97EkA',
    subject: 'Operating Systems',
    unit: 'Unit 3: Deadlocks',
    language: 'English',
    difficulty: 'Beginner',
    description: 'Exam-focused walkthrough of OS processes, CPU scheduling, and deadlock handling.',
    isDemo: true,
  },
  {
    id: 'kBdlM6hNDAE',
    title: 'DBMS Complete Playlist — Normalization, Indexing & Transactions',
    channelName: 'Gate Smashers',
    thumbnail: 'https://img.youtube.com/vi/kBdlM6hNDAE/hqdefault.jpg',
    duration: '11:45',
    url: 'https://www.youtube.com/watch?v=kBdlM6hNDAE',
    embedUrl: 'https://www.youtube.com/embed/kBdlM6hNDAE',
    subject: 'Database Management',
    unit: 'Unit 4: Indexing',
    language: 'English',
    difficulty: 'Intermediate',
    description: 'Must-know DBMS exam concepts explained with real university problems.',
    isDemo: true,
  },
];

export const INITIAL_EXAM_QUESTIONS: ExamQuestionItem[] = [
  { id: 'eq1', unit: 'Unit 3: Trees & AVL', question: 'Insert 14, 17, 11, 7, 53, 4, 13 into an initially empty AVL tree and show every rotation.', marks: 10, source: 'previous-paper', year: '2025 Dec', answerHint: 'Track balance factors bottom-up after every insertion; apply LL/RR/LR/RL rotations as needed.' },
  { id: 'eq2', unit: 'Unit 4: Graphs', question: 'Differentiate between BFS and DFS with time/space complexity and one application each.', marks: 5, source: 'previous-paper', year: '2024 May', answerHint: 'BFS: Queue, shortest unweighted path; DFS: Stack/recursion, cycle detection & topological sort.' },
  { id: 'eq3', unit: 'Unit 5: Dynamic Programming', question: 'Explain Memoization vs Tabulation in Dynamic Programming with Fibonacci example.', marks: 5, source: 'ai-generated', answerHint: 'Top-down recursion with cache vs bottom-up iterative DP table; compare stack overhead.' },
  { id: 'eq4', unit: 'Unit 3: Trees & AVL', question: 'State the asymptotic worst-case height of a Red-Black Tree vs an AVL Tree.', marks: 2, source: 'ai-generated', answerHint: 'AVL: ~1.44 log₂(n); Red-Black: ~2 log₂(n+1).' },
  { id: 'eq5', unit: 'Unit 4: Graphs', question: 'Apply Dijkstra’s algorithm on a weighted directed graph and explain why negative edges break it.', marks: 10, source: 'ai-generated', answerHint: 'Greedy lock-in assumption fails when a later negative edge offers a shorter path.' },
];

export const INITIAL_TIMETABLE: TimetableSlot[] = [
  { day: 'Day 1', dateLabel: 'Dec 23', focus: 'AVL Tree Rotations & BST', duration: '2.5 hrs', tasks: ['Re-read PDF pp. 6–10', 'Solve 3 rotation problems', 'Take 5-question quiz'], completed: true },
  { day: 'Day 2', dateLabel: 'Dec 24', focus: 'Graph Traversals (BFS & DFS)', duration: '2 hrs', tasks: ['Use Interactive Visualizer', 'Write adjacency list code', 'Revise 5-mark differences'], completed: false },
  { day: 'Day 3', dateLabel: 'Dec 25', focus: 'Dijkstra & Bellman-Ford', duration: '3 hrs', tasks: ['Trace Dijkstra table manually', 'Compare negative edge cases', 'Watch YouTube walkthrough'], completed: false },
  { day: 'Day 4', dateLabel: 'Dec 26', focus: 'Dynamic Programming Basics', duration: '3 hrs', tasks: ['0/1 Knapsack DP table', 'LCS recurrence relation', 'AI Tutor 10-mark format'], completed: false },
  { day: 'Day 5', dateLabel: 'Dec 27', focus: 'Full Mock Exam + Weak Topics', duration: '3.5 hrs', tasks: ['Attempt timed mock test', 'Review mistakes with AI Tutor', 'Update flashcards'], completed: false },
];

export const INITIAL_NOTES: StudyNote[] = [
  {
    id: 'n1',
    title: 'AVL Rotation Cheat Sheet',
    subject: 'DSA',
    tags: ['trees', 'exam-important'],
    updatedAt: '2026-12-21',
    content: '• LL Imbalance (BF=+2, Left=+1) → Single Right Rotate\n• RR Imbalance (BF=-2, Right=-1) → Single Left Rotate\n• LR Imbalance (BF=+2, Left=-1) → Left Rotate Child, then Right Rotate Node\n• RL Imbalance (BF=-2, Right=+1) → Right Rotate Child, then Left Rotate Node',
  },
  {
    id: 'n2',
    title: 'Gradient Descent Formula Notes',
    subject: 'ML & AI',
    tags: ['formulas', 'neural-nets'],
    updatedAt: '2026-12-20',
    content: 'Update rule: w := w − η · ∂L/∂w\n\nBatch GD: Full dataset per update (stable, slow)\nSGD: 1 sample per update (noisy, fast)\nMini-Batch GD: 32–256 samples (best balance for GPUs!)',
  },
];

export const INITIAL_TASKS: StudyTask[] = [
  { id: 't1', title: 'Complete AVL Rotation Visualizer practice', subject: 'DSA', dueDate: '2026-12-22', priority: 'high', completed: false },
  { id: 't2', title: 'Upload DBMS Unit 4 B+ Tree PDF', subject: 'DBMS', dueDate: '2026-12-23', priority: 'medium', completed: false },
  { id: 't3', title: 'Memorize 12 ML Activation flashcards', subject: 'ML & AI', dueDate: '2026-12-22', priority: 'low', completed: true },
  { id: 't4', title: 'Attempt OS Deadlocks 2-mark quiz', subject: 'OS', dueDate: '2026-12-24', priority: 'high', completed: false },
];

export const INITIAL_FLASHCARDS: FlashcardItem[] = [
  { id: 'fc1', front: 'Time complexity of Binary Search?', back: 'O(log n) — halves the search space on every step.', subject: 'DSA', mastered: true, difficulty: 'easy' },
  { id: 'fc2', front: 'What are the 4 Coffman conditions for Deadlock?', back: '1. Mutual Exclusion, 2. Hold and Wait, 3. No Preemption, 4. Circular Wait.', subject: 'OS', mastered: false, difficulty: 'medium' },
  { id: 'fc3', front: 'Difference between 3NF and BCNF?', back: 'In BCNF, for every non-trivial FD X → Y, X must be a superkey (stricter than 3NF).', subject: 'DBMS', mastered: false, difficulty: 'hard' },
  { id: 'fc4', front: 'What does Bias-Variance tradeoff mean?', back: 'High bias = underfitting (too simple). High variance = overfitting (memorizes noise).', subject: 'ML & AI', mastered: true, difficulty: 'medium' },
  { id: 'fc5', front: 'Euler’s formula for connected planar graphs?', back: 'V − E + F = 2 (Vertices − Edges + Faces = 2).', subject: 'Math', mastered: false, difficulty: 'easy' },
];

export const INITIAL_BOOKMARKS: BookmarkItem[] = [
  { id: 'bm1', title: 'CS301 Trees & Graphs Notes (p.6 AVL)', type: 'pdf', subject: 'DSA', targetPage: 'pdf', savedAt: '2026-12-21' },
  { id: 'bm2', title: '3Blue1Brown: Gradient Descent', type: 'video', subject: 'ML & AI', targetPage: 'youtube', savedAt: '2026-12-20' },
  { id: 'bm3', title: 'Dijkstra Shortest Path 10-Mark Answer', type: 'question', subject: 'DSA', targetPage: 'exam', savedAt: '2026-12-19' },
];

export const INITIAL_QUIZ_RESULTS: QuizResultRecord[] = [
  { id: 'qr1', gameType: 'MCQ Quiz Battle', subject: 'DSA', score: 9, total: 10, xpEarned: 180, completedAt: '2026-12-21' },
  { id: 'qr2', gameType: 'Debugging Challenge', subject: 'Programming', score: 4, total: 5, xpEarned: 120, completedAt: '2026-12-20' },
  { id: 'qr3', gameType: 'Math Puzzle', subject: 'Discrete Math', score: 5, total: 5, xpEarned: 150, completedAt: '2026-12-18' },
];

export const INITIAL_STUDY_LOGS: StudyLogEntry[] = [
  { id: 'sl1', date: '2026-12-22', minutes: 50, subject: 'DSA', source: 'pomodoro' },
  { id: 'sl2', date: '2026-12-22', minutes: 36, subject: 'DBMS', source: 'pdf' },
  { id: 'sl3', date: '2026-12-22', minutes: 40, subject: 'ML & AI', source: 'tutor' },
  { id: 'sl4', date: '2026-12-21', minutes: 90, subject: 'OS', source: 'pomodoro' },
];
