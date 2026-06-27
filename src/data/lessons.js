export const lessonsData = [
  {
    id: 1,
    title: "Lesson 1: What is a Tree? Fundamental Concepts",
    description: "Learn the core definition of trees, key terminology, and size metrics.",
    slides: [
      {
        id: "1-1",
        title: "1. Simple Definition: Tree vs. Forest",
        type: "concept",
        content: `
          <p>In Discrete Mathematics, a <strong>Tree</strong> is a special type of graph: it is <strong>undirected</strong>, <strong>connected</strong> (all nodes are reachable from one another), and contains <strong>no cycles</strong> (no closed loops).</p>
          <div class="alert alert-info py-2 my-3">
            <strong>Real-world examples:</strong> A family tree (genealogy), file directories on your computer, or an organizational chart.
          </div>
          <p>If we have a graph that has no cycles but is <strong>disconnected</strong> (split into separate components), it is called a <strong>Forest</strong>. Put simply, a Forest is a collection of disjoint Trees. If you chop down the root of a tree, you get a forest of subtrees!</p>
        `,
        visualType: "floating-graph",
        quizzes: [
          {
            question: "A graph has 4 vertices connected in a square shape (forming a cycle). Is this graph a Tree?",
            type: "multiple-choice",
            options: [
              { text: "Yes, it is a tree.", isCorrect: false },
              { text: "No, because it contains a cycle (a closed loop).", isCorrect: true }
            ],
            explanation: "By definition, a tree cannot contain any cycles. A square contains a cycle, so it is not a tree."
          },
          {
            question: "Is a singly linked list (e.g., A → B → C → D) connected in a straight line considered a Tree?",
            type: "multiple-choice",
            options: [
              { text: "Yes, because it is connected and has no cycles.", isCorrect: true },
              { text: "No, because trees must branch out.", isCorrect: false }
            ],
            explanation: "A straight path is connected and cycle-free, satisfying all tree properties. Branching is not required to be a tree."
          },
          {
            question: "If you delete any single edge from a Tree, what is the resulting structure?",
            type: "multiple-choice",
            options: [
              { text: "Still a Tree", isCorrect: false },
              { text: "A graph with a cycle", isCorrect: false },
              { text: "A Forest consisting of exactly 2 subtrees", isCorrect: true }
            ],
            explanation: "Removing any edge from a tree splits it into exactly two separate connected components, neither of which has cycles, thus forming a Forest of 2 trees."
          }
        ]
      },
      {
        id: "1-2",
        title: "2. Essential Tree Terminology",
        type: "terminology",
        content: `
          <p>To talk about trees, you must know these key terms. Hover over each term below or click them to highlight the corresponding parts of the tree diagram on the right!</p>
          <div class="d-flex flex-wrap gap-2 mt-3" id="term-list-react">
            <div class="term-item px-2 py-1 border rounded" data-term="root"><strong>Root:</strong> The topmost node. A tree has exactly 1 root.</div>
            <div class="term-item px-2 py-1 border rounded" data-term="node"><strong>Node / Vertex:</strong> The elements holding data (circles).</div>
            <div class="term-item px-2 py-1 border rounded" data-term="edge"><strong>Edge:</strong> The lines connecting nodes.</div>
            <div class="term-item px-2 py-1 border rounded" data-term="leaf"><strong>Leaf:</strong> A bottom-most node with 0 children.</div>
            <div class="term-item px-2 py-1 border rounded" data-term="internal"><strong>Internal Node:</strong> A node with at least 1 child (not a leaf).</div>
            <div class="term-item px-2 py-1 border rounded" data-term="parent-child"><strong>Parent &amp; Child:</strong> Parent is directly above and connected; Child is directly below.</div>
            <div class="term-item px-2 py-1 border rounded" data-term="sibling"><strong>Sibling:</strong> Nodes sharing the same parent.</div>
            <div class="term-item px-2 py-1 border rounded" data-term="ancestor"><strong>Ancestor:</strong> All nodes along the path from Root to a node.</div>
            <div class="term-item px-2 py-1 border rounded" data-term="descendant"><strong>Descendant:</strong> All nodes below a node in its subtrees.</div>
          </div>
        `,
        visualType: "terminology-tree",
        quizzes: [
          {
            question: "What is the maximum number of Root nodes a Tree can have?",
            type: "multiple-choice",
            options: [
              { text: "Exactly 1 root.", isCorrect: true },
              { text: "Up to 2 roots.", isCorrect: false },
              { text: "An infinite number of roots.", isCorrect: false }
            ],
            explanation: "A tree, by definition, has exactly one designated Root node from which all branches descend."
          },
          {
            question: "A node situated at the very end of a branch, which does not produce any children, is called a:",
            type: "multiple-choice",
            options: [
              { text: "Root Node", isCorrect: false },
              { text: "Leaf Node", isCorrect: true },
              { text: "Internal Node", isCorrect: false }
            ],
            explanation: "A leaf node is a node with degree 0 (no child nodes)."
          },
          {
            question: "All nodes residing below and originating from the branch of Node A are called A's:",
            type: "multiple-choice",
            options: [
              { text: "Ancestors", isCorrect: false },
              { text: "Descendants", isCorrect: true },
              { text: "Siblings", isCorrect: false }
            ],
            explanation: "Descendants are nodes reachable by moving downwards along branches from the target node."
          }
        ]
      },
      {
        id: "1-3",
        title: "3. Measuring Trees (Tree Metrics)",
        type: "concept",
        content: `
          <p>How do we measure a tree? We use these metrics:</p>
          <ul>
            <li><strong>Degree of a Node:</strong> The number of direct child nodes it has. (Leaf nodes always have degree 0).</li>
            <li><strong>Degree of a Tree:</strong> The maximum degree among all nodes in the tree.</li>
            <li><strong>Level / Depth:</strong> The distance from the Root. The Root is at Level 0. Children of the root are at Level 1, etc.</li>
            <li><strong>Height of a Tree:</strong> The maximum level (deepest level) of any leaf node in the tree.</li>
          </ul>
          <p>The diagram on the right shows levels: <strong>Level 0:</strong> A, <strong>Level 1:</strong> B, C, D, <strong>Level 2:</strong> E, F, G, H, I, J, <strong>Level 3:</strong> K, L, M. Use the level slider to sweep through depths!</p>
        `,
        visualType: "level-slider-tree",
        quizzes: [
          {
            question: "What is the degree of a Leaf Node?",
            type: "multiple-choice",
            options: [
              { text: "Always 0 (because it has no children).", isCorrect: true },
              { text: "Always 1.", isCorrect: false },
              { text: "Always 2.", isCorrect: false }
            ],
            explanation: "Since a Leaf Node has no child nodes, its degree (number of child nodes) is always 0."
          },
          {
            question: "What is the Height of the Tree shown in the diagram?",
            type: "number-input",
            correctAnswer: 3,
            explanation: "The highest level index is Level 3 (containing nodes K, L, M), so the height of the tree is 3."
          }
        ]
      }
    ]
  },
  {
    id: 2,
    title: "Lesson 2: Properties of Trees and Binary Trees",
    description: "Understand the mathematical properties of trees and dive into Binary Search Trees (BST).",
    slides: [
      {
        id: "2-1",
        title: "1. Two Golden Properties of Trees",
        type: "concept",
        content: `
          <p>Any tree graph always obeys these two fundamental properties:</p>
          <div class="card bg-dark border-secondary p-3 mb-3">
            <strong>Property 1 (n - 1 Edges):</strong> If a tree has <strong>n</strong> nodes, it must have exactly <strong>n - 1</strong> edges.
          </div>
          <div class="card bg-dark border-secondary p-3 mb-3">
            <strong>Property 2 (Unique Path):</strong> Between any two nodes, there is <strong>exactly one</strong> simple path.
          </div>
          <p>Use the interactive visualizer on the right: click <strong>Add Node</strong> to grow the tree. Click any two nodes to trace their unique path!</p>
        `,
        visualType: "edge-adder-tree",
        quizzes: [
          {
            question: "If a Tree contains exactly 100 nodes, how many edges must it have?",
            type: "multiple-choice",
            options: [
              { text: "100 edges", isCorrect: false },
              { text: "99 edges", isCorrect: true },
              { text: "101 edges", isCorrect: false }
            ],
            explanation: "A tree with n nodes always has exactly n - 1 edges. For 100 nodes: 100 - 1 = 99 edges."
          },
          {
            question: "Between two nodes A and Z located far apart in a Tree, how many different paths can exist?",
            type: "multiple-choice",
            options: [
              { text: "Multiple paths", isCorrect: false },
              { text: "No path (unreachable)", isCorrect: false },
              { text: "Exactly 1 path", isCorrect: true }
            ],
            explanation: "Since a tree is connected and has no cycles, there is always exactly one unique path between any two vertices."
          }
        ]
      },
      {
        id: "2-2",
        title: "2. From m-ary Tree to Binary Search Tree (BST)",
        type: "concept",
        content: `
          <p>Trees can have many branches. Let's classify them:</p>
          <ul>
            <li><strong>m-ary Tree:</strong> A tree where each node has at most <strong>m</strong> children.</li>
            <li><strong>Binary Tree:</strong> An m-ary tree with <strong>m = 2</strong>. Each node has at most 2 children (called Left and Right).</li>
            <li><strong>Binary Search Tree (BST):</strong> A binary tree with a sorting rule: for any node, all nodes in its <strong>Left subtree &lt; Node &lt; Right subtree</strong>.</li>
          </ul>
          <p>BSTs allow computers to search, insert, and delete data in O(log n) time! Play the drag game on the right to build your own BST.</p>
        `,
        visualType: "bst-drag-game",
        quizzes: [
          {
            question: "What is the core defining characteristic of a Binary Tree?",
            type: "multiple-choice",
            options: [
              { text: "Each parent node has at most 2 children.", isCorrect: true },
              { text: "Each parent node must have exactly 2 children.", isCorrect: false },
              { text: "All nodes must hold identical values.", isCorrect: false }
            ],
            explanation: "A binary tree is defined by having a limit of at most 2 children (left and right) per node. A node can have 0, 1, or 2 children."
          },
          {
            question: "What is the sorting rule of a Binary Search Tree (BST)?",
            type: "multiple-choice",
            options: [
              { text: "Left child < Parent < Right child", isCorrect: true },
              { text: "Left child > Parent > Right child", isCorrect: false },
              { text: "Left child < Parent and Right child < Parent", isCorrect: false },
              { text: "Left child > Parent and Right child > Parent", isCorrect: false }
            ],
            explanation: "In a BST, values smaller than the parent go to the left subtree, and values larger go to the right subtree: Left < Parent < Right."
          },
          {
            question: "If a BST's Root node is 10, what must be true about its Left Child?",
            type: "multiple-choice",
            options: [
              { text: "It must be smaller than 10.", isCorrect: true },
              { text: "It must be larger than 10.", isCorrect: false },
              { text: "It can be any value.", isCorrect: false }
            ],
            explanation: "According to the BST rule, the left child (and entire left subtree) must contain values smaller than the parent node (10)."
          }
        ]
      }
    ]
  },
  {
    id: 3,
    title: "Lesson 3: Traversals and Expression Trees",
    description: "Master Depth-First Search (DFS) orders, Breadth-First Search (BFS), and Expression Trees.",
    slides: [
      {
        id: "3-1",
        title: "1. Depth-First Search (DFS)",
        type: "concept",
        content: `
          <p><strong>DFS</strong> explores a tree by going as deep as possible down a branch before backtracking. In binary trees, we visit nodes in 3 orders based on when we visit the <strong>Root (R)</strong> relative to <strong>Left (L)</strong> and <strong>Right (R)</strong> subtrees:</p>
          <ul>
            <li><strong>Pre-order (Root→Left→Right):</strong> Visit Root first, then Left sub-tree, then Right sub-tree.</li>
            <li><strong>In-order (Left→Root→Right):</strong> Visit Left sub-tree first, then Root, then Right sub-tree.</li>
            <li><strong>Post-order (Left→Right→Root):</strong> Visit Left sub-tree first, then Right sub-tree, then Root last.</li>
          </ul>
          <div class="card bg-dark border-secondary p-3 mb-2">
            <strong>Example:</strong> Tree with Root = <strong>A</strong>, Left child = <strong>B</strong>, Right child = <strong>C</strong>:<br/>
            &bull; Pre-order result: <code>A, B, C</code> (Root visited first)<br/>
            &bull; In-order result: <code>B, A, C</code> (Root visited in the middle)<br/>
            &bull; Post-order result: <code>B, C, A</code> (Root visited last)
          </div>
          <p>On the right, choose a traversal order and watch the robot scan the tree nodes!</p>
        `,
        visualType: "dfs-traversal",
        quizzes: [
          {
            question: "If you perform an In-order traversal on a BST, what property does the result sequence have?",
            type: "multiple-choice",
            options: [
              { text: "It produces a random set of numbers.", isCorrect: false },
              { text: "It produces numbers sorted in ascending order.", isCorrect: true },
              { text: "The Root node will always appear at the end.", isCorrect: false }
            ],
            explanation: "In-order traversal visits Left (smaller), then Root (middle), then Right (larger), which naturally sorts BST values in ascending order."
          },
          {
            question: "Which traversal is used to delete a tree bottom-up (deleting child nodes before parents)?",
            type: "multiple-choice",
            options: [
              { text: "Pre-order traversal", isCorrect: false },
              { text: "In-order traversal", isCorrect: false },
              { text: "Post-order traversal (Left-Right-Root)", isCorrect: true }
            ],
            explanation: "Post-order visits children before parents, ensuring all child subtrees are cleared before deleting the parent node to avoid orphaned nodes."
          },
          {
            question: "The traversal sequence 'Root → Left → Right' belongs to which method?",
            type: "multiple-choice",
            options: [
              { text: "Pre-order traversal (Pre = Root first)", isCorrect: true },
              { text: "Post-order traversal", isCorrect: false }
            ],
            explanation: "Pre-order visits the current (Root) node first, then recursively visits the left and right subtrees."
          }
        ]
      },
      {
        id: "3-2",
        title: "2. Breadth-First Search (BFS)",
        type: "concept",
        content: `
          <p>Unlike DFS, <strong>Breadth-First Search (BFS)</strong> (also called <strong>Level-order Traversal</strong>) visits nodes level-by-level, from top to bottom and left to right. The algorithm uses a <strong>Queue</strong> (First-In, First-Out) to schedule which nodes to visit next.</p>
          <div class="card bg-dark border-secondary p-3 mb-2">
            <strong>Example:</strong> Tree with Root = <strong>1</strong> (Level 0). Node 1 has children <strong>2</strong> and <strong>3</strong> (Level 1). Node 2 has children <strong>4</strong> and <strong>5</strong> (Level 2).<br/>
            &bull; Sweep Level 0: visit <code>1</code><br/>
            &bull; Sweep Level 1 (left to right): visit <code>2, 3</code><br/>
            &bull; Sweep Level 2 (left to right): visit <code>4, 5</code><br/>
            &bull; <strong>Final BFS result: 1, 2, 3, 4, 5</strong>
          </div>
          <p>Click <strong>Start Sweep</strong> on the right to see the scan line drop down and queue up nodes level by level!</p>
        `,
        visualType: "bfs-traversal",
        quizzes: [
          {
            question: "BFS visits nodes based on which criteria?",
            type: "multiple-choice",
            options: [
              { text: "Visiting nodes with the smallest values first.", isCorrect: false },
              { text: "Visiting nodes at the same depth level before going deeper.", isCorrect: true },
              { text: "Visiting nodes at the maximum depth first.", isCorrect: false }
            ],
            explanation: "BFS explores all neighbors at the current level before moving to the next level down."
          },
          {
            question: "If node X is at Level 2 and node Y is at Level 5, which node will BFS visit first?",
            type: "multiple-choice",
            options: [
              { text: "Node X", isCorrect: true },
              { text: "Node Y", isCorrect: false },
              { text: "It depends on whether they are in the left or right branch.", isCorrect: false }
            ],
            explanation: "Since BFS sweeps from top to bottom, all nodes at Level 2 (like X) are completely visited before moving to Level 3, 4, and 5 (like Y)."
          }
        ]
      },
      {
        id: "3-3",
        title: "3. Expression Trees",
        type: "concept",
        content: `
          <p>Compilers use <strong>Expression Trees</strong> to evaluate math. They follow strict rules:</p>
          <ul>
            <li><strong>Internal Nodes:</strong> Operators (like <code>+</code>, <code>-</code>, <code>*</code>, <code>/</code>).</li>
            <li><strong>Leaf Nodes:</strong> Operands (numbers or variables like <code>3</code>, <code>4</code>, <code>x</code>).</li>
          </ul>
          <p>The DFS traversals yield different notations:</p>
          <ul>
            <li><strong>Pre-order:</strong> Prefix notation (e.g., <code>* + 3 4 2</code>)</li>
            <li><strong>In-order:</strong> Infix notation (e.g., <code>(3 + 4) * 2</code>)</li>
            <li><strong>Post-order:</strong> Postfix / Reverse Polish Notation (e.g., <code>3 4 + 2 *</code>)</li>
          </ul>
          <p>Click <strong>Evaluate (Post-order)</strong> to watch the computer process the postfix stack!</p>
        `,
        visualType: "expression-tree",
        quizzes: [
          {
            question: "In a mathematical Expression Tree, what do the Internal Nodes store?",
            type: "multiple-choice",
            options: [
              { text: "Operators (like +, -, *, /)", isCorrect: true },
              { text: "Numbers or variables (Operands)", isCorrect: false },
              { text: "Parentheses", isCorrect: false }
            ],
            explanation: "Internal nodes represent operations to be performed on their child nodes. Hence, they contain operators."
          },
          {
            question: "Applying Post-order (postfix) traversal to the expression (A + B) yields:",
            type: "multiple-choice",
            options: [
              { text: "+ A B", isCorrect: false },
              { text: "A + B", isCorrect: false },
              { text: "A B +", isCorrect: true }
            ],
            explanation: "Post-order traversal visits Left (A), then Right (B), and finally Root (+), giving 'A B +'."
          }
        ]
      }
    ]
  }
];
