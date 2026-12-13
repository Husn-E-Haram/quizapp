// Question bank: exactly 100 multiple-choice questions.
// Each question has: id, subject, q (statement), options (4), answer (index 0-3), explanation.

const PF = "Programming Fundamentals";
const OOP = "Object-Oriented Programming";
const DSA = "Data Structures and Algorithms";
const DBMS = "Database Management Systems";
const OS = "Operating Systems";
const CN = "Computer Networks";
const AI = "Artificial Intelligence";
const WEB = "Web Development";
const DM = "Discrete Mathematics";
const SE = "Software Engineering";

function Q(id, subject, q, options, answer, explanation) {
  return { id, subject, q, options, answer, explanation };
}

const QUESTION_BANK = [
  // ---------- Programming Fundamentals (15) ----------
  Q("PF01", PF, "What is the result of 7 / 2 in C or Java when both operands are integers?", ["3.5", "3", "4", "2"], 1, "Integer division discards the fractional part, so 7 / 2 gives 3."),
  Q("PF02", PF, "Which loop always executes its body at least once?", ["for loop", "while loop", "do-while loop", "for-each loop"], 2, "A do-while loop checks its condition after running the body."),
  Q("PF03", PF, "What does the % operator return?", ["The quotient", "The remainder", "The product", "The power"], 1, "% is the modulus operator and returns the remainder of a division."),
  Q("PF04", PF, "Which statement immediately exits the nearest enclosing loop?", ["skip", "break", "exit", "pause"], 1, "break terminates the loop; continue only skips to the next iteration."),
  Q("PF05", PF, "What best describes recursion?", ["A loop that never ends", "A function calling itself", "A function without parameters", "A function defined inside a loop"], 1, "Recursion solves a problem by having a function call itself on smaller inputs."),
  Q("PF06", PF, "In pass-by-value, what does a function receive?", ["The original variable's address", "A copy of the argument's value", "A global reference", "The variable's name"], 1, "The function works on a copy, so the caller's variable is unchanged."),
  Q("PF07", PF, "What is the value of 5 + 3 * 2 using standard operator precedence?", ["16", "13", "11", "10"], 2, "Multiplication comes first: 3 * 2 = 6, then 5 + 6 = 11."),
  Q("PF08", PF, "Where can a variable declared inside a function normally be used?", ["Anywhere in the program", "Only inside that function", "Only in other files", "Only inside loops"], 1, "Local variables are scoped to the function (or block) that declares them."),
  Q("PF09", PF, "What is an array?", ["A key-value store", "A linked chain of nodes", "A fixed-size ordered collection accessed by index", "A pointer to a function"], 2, "Arrays store elements in order and allow access by index."),
  Q("PF10", PF, "What is the binary number 1011 in decimal?", ["9", "10", "13", "11"], 3, "8 + 0 + 2 + 1 = 11."),
  Q("PF11", PF, "What usually happens if a recursive function has no base case?", ["It returns 0", "It causes a stack overflow", "It runs only once", "It is optimized away"], 1, "Calls keep piling up on the call stack until memory runs out."),
  Q("PF12", PF, "What does a null reference represent?", ["The number zero", "An empty string", "The absence of an object", "The boolean false"], 2, "Null means the reference does not point to any object."),
  Q("PF13", PF, "Which of these is a runtime error rather than a compile-time error?", ["Missing semicolon", "Misspelled keyword", "Undeclared type name", "Division by zero"], 3, "Division by zero is only detected while the program is running."),
  Q("PF14", PF, "How does a compiler differ from an interpreter?", ["A compiler translates the whole program before it runs", "A compiler runs code line by line", "An interpreter creates an executable file first", "They work identically"], 0, "Compilers translate everything ahead of time; interpreters execute source step by step."),
  Q("PF15", PF, "What do the statements x = x ^ y; y = x ^ y; x = x ^ y; accomplish?", ["Set both to 0", "Swap x and y", "Double x", "Sort x and y"], 1, "XOR swap exchanges two values without a temporary variable."),

  // ---------- Object-Oriented Programming (10) ----------
  Q("OP01", OOP, "Which OOP principle hides internal details and exposes only a public interface?", ["Inheritance", "Encapsulation", "Recursion", "Compilation"], 1, "Encapsulation bundles data with methods and restricts direct access."),
  Q("OP02", OOP, "What is a class?", ["A running process", "A single object", "A blueprint for creating objects", "A database table"], 2, "A class defines the attributes and behavior that its objects share."),
  Q("OP03", OOP, "What does inheritance allow?", ["A class to reuse members of another class", "Two classes to share a name", "Hiding all data", "Running code in parallel"], 0, "A subclass acquires fields and methods from its parent class."),
  Q("OP04", OOP, "What is method overloading?", ["Redefining a parent method in a child class", "Hiding a field", "Deleting a method", "Using the same method name with different parameter lists"], 3, "Overloaded methods share a name but differ in their parameters."),
  Q("OP05", OOP, "When is a call to an overridden method resolved in typical OOP languages?", ["At compile time only", "At runtime (dynamic dispatch)", "At link time", "Never"], 1, "The actual object's type decides which version runs."),
  Q("OP06", OOP, "What is true about an abstract class?", ["It must be instantiated first", "It cannot be instantiated directly", "It can have no subclasses", "It has no methods"], 1, "Abstract classes are meant to be extended, not created directly."),
  Q("OP07", OOP, "What is the purpose of a constructor?", ["To destroy an object", "To copy a class", "To initialize a newly created object", "To declare a package"], 2, "A constructor runs when an object is created and sets its initial state."),
  Q("OP08", OOP, "Which relationship is described as 'has-a'?", ["Inheritance", "Composition", "Overriding", "Overloading"], 1, "Composition means an object contains another object as a part."),
  Q("OP09", OOP, "What does an interface define?", ["Method signatures that implementing classes must provide", "Private data only", "A database schema", "Network settings"], 0, "An interface is a contract of methods without (usually) implementation."),
  Q("OP10", OOP, "What does the Liskov Substitution Principle state?", ["A class should have only one reason to change", "Classes should be open for extension but closed for modification", "Subtypes must be usable wherever their base type is expected", "High-level modules should not depend on low-level modules"], 2, "Replacing a base-class object with a subclass object must not break correctness."),

  // ---------- Data Structures and Algorithms (15) ----------
  Q("DS01", DSA, "Which data structure follows LIFO order?", ["Queue", "Stack", "Array", "Heap"], 1, "A stack removes the most recently added element first."),
  Q("DS02", DSA, "What is the time complexity of binary search on a sorted array of n items?", ["O(n)", "O(log n)", "O(n log n)", "O(1)"], 1, "Each step halves the search range."),
  Q("DS03", DSA, "Which data structure is normally used to implement breadth-first search?", ["Stack", "Priority queue", "Hash table", "Queue"], 3, "BFS visits nodes level by level, which a FIFO queue supports."),
  Q("DS04", DSA, "What is the worst-case time complexity of quicksort?", ["O(n log n)", "O(n)", "O(n²)", "O(log n)"], 2, "Consistently bad pivots (e.g., already sorted input) give O(n²)."),
  Q("DS05", DSA, "What is the time to access an array element by index?", ["O(1)", "O(n)", "O(log n)", "O(n²)"], 0, "The address is computed directly from the index."),
  Q("DS06", DSA, "What does an inorder traversal of a binary search tree produce?", ["Random order", "Keys in ascending order", "Keys in level order", "Keys in insertion order"], 1, "Left, node, right visits BST keys in sorted order."),
  Q("DS07", DSA, "How can a hash table handle collisions?", ["Rehashing the entire table only", "Sorting the keys", "Chaining or open addressing", "Deleting the older key"], 2, "Chaining stores colliding keys in lists; open addressing probes for another slot."),
  Q("DS08", DSA, "What is the height of a balanced binary tree with n nodes?", ["O(n)", "O(n²)", "O(1)", "O(log n)"], 3, "Each level roughly doubles the node count, so height is logarithmic."),
  Q("DS09", DSA, "Which sorting algorithm is stable and has O(n log n) worst-case time?", ["Quick sort", "Heap sort", "Merge sort", "Selection sort"], 2, "Merge sort preserves equal-key order and always runs in O(n log n)."),
  Q("DS10", DSA, "What does Dijkstra's algorithm compute?", ["A minimum spanning tree", "Shortest paths from a source with non-negative weights", "A topological order", "Strongly connected components"], 1, "It finds the shortest path from one source to all vertices when no edge is negative."),
  Q("DS11", DSA, "How many edges does a tree with n nodes have?", ["n", "n + 1", "2n", "n − 1"], 3, "A connected acyclic graph on n vertices has exactly n − 1 edges."),
  Q("DS12", DSA, "Which structure is most commonly used to implement a priority queue?", ["Binary heap", "Stack", "Singly linked list", "Circular array"], 0, "A binary heap supports insert and extract-min in O(log n)."),
  Q("DS13", DSA, "What is the time to insert a node at the head of a singly linked list?", ["O(n)", "O(log n)", "O(n²)", "O(1)"], 3, "Only a couple of pointers need to change."),
  Q("DS14", DSA, "Which of these is a divide-and-conquer algorithm?", ["Bubble sort", "Merge sort", "Linear search", "Insertion sort"], 1, "Merge sort splits the array, sorts each half, and merges them."),
  Q("DS15", DSA, "What is the lower bound for comparison-based sorting in the worst case?", ["Ω(n)", "Ω(n²)", "Ω(n log n)", "Ω(log n)"], 2, "A decision tree with n! leaves needs height at least log₂(n!) = Ω(n log n)."),

  // ---------- Database Management Systems (10) ----------
  Q("DB01", DBMS, "Which SQL command retrieves data from a table?", ["INSERT", "SELECT", "UPDATE", "DROP"], 1, "SELECT queries rows from one or more tables."),
  Q("DB02", DBMS, "What is a primary key?", ["A column that can hold duplicates", "A column that must contain text", "A column (or set) that uniquely identifies each row", "A column that stores passwords"], 2, "Primary keys are unique and non-null identifiers for rows."),
  Q("DB03", DBMS, "In ACID, what does the 'A' stand for?", ["Availability", "Authorization", "Atomicity", "Accuracy"], 2, "Atomicity means a transaction happens completely or not at all."),
  Q("DB04", DBMS, "Which normal form removes partial dependencies on a composite key?", ["1NF", "3NF", "BCNF", "2NF"], 3, "Second normal form requires every non-key attribute to depend on the whole key."),
  Q("DB05", DBMS, "Which JOIN returns only rows with matching values in both tables?", ["LEFT JOIN", "INNER JOIN", "FULL OUTER JOIN", "CROSS JOIN"], 1, "INNER JOIN keeps only matching pairs."),
  Q("DB06", DBMS, "What does a foreign key do?", ["References a key in another table", "Encrypts a column", "Sorts a table", "Removes duplicates"], 0, "It links rows to a parent table and enforces referential integrity."),
  Q("DB07", DBMS, "GROUP BY is most often used together with what?", ["Aggregate functions such as COUNT or SUM", "CREATE TABLE", "Triggers only", "Foreign keys only"], 0, "GROUP BY forms groups that aggregate functions summarize."),
  Q("DB08", DBMS, "Which statement quickly removes all rows from a table while keeping its structure?", ["DROP TABLE", "REMOVE", "TRUNCATE TABLE", "ALTER TABLE"], 2, "TRUNCATE empties the table but keeps its definition."),
  Q("DB09", DBMS, "What is the main purpose of a database index?", ["Prevent duplicate rows", "Encrypt columns", "Define table relations", "Speed up data retrieval"], 3, "Indexes let the database find rows without scanning the whole table."),
  Q("DB10", DBMS, "Which anomaly occurs when a transaction reads data another transaction has not yet committed?", ["Dirty read", "Phantom read", "Lost update", "Deadlock"], 0, "Reading uncommitted changes is called a dirty read."),

  // ---------- Operating Systems (10) ----------
  Q("OS01", OS, "What is the core component of an operating system called?", ["Shell", "Kernel", "BIOS", "Compiler"], 1, "The kernel manages hardware, memory, and processes."),
  Q("OS02", OS, "What does the 'ready' state of a process mean?", ["Waiting for I/O", "Currently running", "Waiting for the CPU to be assigned", "Finished"], 2, "A ready process can run as soon as the scheduler picks it."),
  Q("OS03", OS, "Which CPU scheduling algorithm selects the process with the smallest next CPU burst?", ["FCFS", "Round Robin", "Shortest Job First", "Priority with aging"], 2, "SJF minimizes average waiting time."),
  Q("OS04", OS, "Which is NOT a necessary condition for deadlock?", ["Mutual exclusion", "Hold and wait", "Circular wait", "Preemption"], 3, "Deadlock needs no preemption; if resources can be taken away, deadlock can be avoided."),
  Q("OS05", OS, "What is virtual memory?", ["Using disk space to extend available RAM", "A faster type of cache", "Memory used only by the kernel", "A backup of RAM"], 0, "Pages not in use are kept on disk so programs can exceed physical RAM."),
  Q("OS06", OS, "What is thrashing?", ["A fast CPU cache hit", "Excessive paging that reduces CPU utilization", "A process finishing early", "A disk format"], 1, "The system spends more time swapping pages than doing useful work."),
  Q("OS07", OS, "What is a semaphore mainly used for?", ["Compiling code", "Formatting disks", "Synchronizing processes or threads", "Encrypting memory"], 2, "Semaphores control access to shared resources."),
  Q("OS08", OS, "Which page replacement policy evicts the page unused for the longest time?", ["FIFO", "MRU", "Random", "LRU"], 3, "LRU stands for Least Recently Used."),
  Q("OS09", OS, "What do threads of the same process share?", ["Stack", "Registers", "Program counter", "Address space and heap"], 3, "Each thread has its own stack and registers, but memory is shared."),
  Q("OS10", OS, "Which scheduling approach can cause starvation of low-priority processes?", ["Round Robin", "Priority scheduling without aging", "FCFS", "Multilevel feedback with aging"], 1, "High-priority work can keep postponing low-priority processes forever."),

  // ---------- Computer Networks (10) ----------
  Q("CN01", CN, "How many layers does the OSI model have?", ["4", "5", "6", "7"], 3, "Physical, data link, network, transport, session, presentation, application."),
  Q("CN02", CN, "How long is an IPv4 address?", ["16 bits", "32 bits", "64 bits", "128 bits"], 1, "IPv4 uses 32 bits; IPv6 uses 128 bits."),
  Q("CN03", CN, "Which protocol provides reliable, ordered delivery?", ["UDP", "ICMP", "TCP", "ARP"], 2, "TCP uses acknowledgments and retransmission."),
  Q("CN04", CN, "What does DNS do?", ["Encrypts traffic", "Assigns MAC addresses", "Routes packets", "Translates domain names to IP addresses"], 3, "DNS is the internet's name-to-address lookup system."),
  Q("CN05", CN, "What is the default port for HTTPS?", ["80", "443", "21", "25"], 1, "HTTP uses 80 and HTTPS uses 443."),
  Q("CN06", CN, "Which device operates mainly at the network layer (Layer 3)?", ["Hub", "Switch", "Router", "Repeater"], 2, "Routers forward packets using IP addresses."),
  Q("CN07", CN, "What does DHCP do?", ["Assigns IP addresses automatically", "Encrypts email", "Translates URLs", "Blocks malware"], 0, "DHCP hands out IP configuration to devices on a network."),
  Q("CN08", CN, "Which protocol is connectionless?", ["TCP", "UDP", "FTP", "SMTP"], 1, "UDP sends datagrams without establishing a connection."),
  Q("CN09", CN, "What is the prefix length for the subnet mask 255.255.255.0?", ["/8", "/16", "/32", "/24"], 3, "Three full octets of 1s equal 24 bits."),
  Q("CN10", CN, "What is the order of the TCP three-way handshake?", ["SYN, ACK, FIN", "ACK, SYN-ACK, SYN", "SYN, SYN-ACK, ACK", "FIN, ACK, SYN"], 2, "Client sends SYN, server replies SYN-ACK, client sends ACK."),

  // ---------- Artificial Intelligence (10) ----------
  Q("AI01", AI, "What does the Turing test evaluate?", ["Processing speed", "Whether a machine's conversation is indistinguishable from a human's", "Memory size", "Code length"], 1, "A machine passes if a judge cannot reliably tell it from a human."),
  Q("AI02", AI, "What kind of data does supervised learning use?", ["Unlabeled data only", "Rewards only", "Labeled examples", "No data"], 2, "Each training example comes with the correct output."),
  Q("AI03", AI, "In A* search, how is the evaluation function defined?", ["f(n) = h(n) only", "f(n) = g(n) + h(n)", "f(n) = g(n) − h(n)", "f(n) = depth(n)"], 1, "g(n) is the cost so far and h(n) the estimated cost to the goal."),
  Q("AI04", AI, "What is overfitting?", ["A model that is too simple", "Training taking too long", "Missing data", "A model that fits training data well but generalizes poorly"], 3, "The model memorizes noise instead of learning the underlying pattern."),
  Q("AI05", AI, "Which algorithm is an example of unsupervised learning?", ["K-means clustering", "Linear regression", "Decision tree classification", "Logistic regression"], 0, "K-means groups unlabeled data into clusters."),
  Q("AI06", AI, "What does the ReLU activation function output?", ["1 / (1 + e^−x)", "tanh(x)", "max(0, x)", "x²"], 2, "ReLU returns 0 for negative inputs and x otherwise."),
  Q("AI07", AI, "What does gradient descent do?", ["Sorts the training data", "Moves parameters against the gradient to reduce the loss", "Picks random weights each step", "Adds more layers"], 1, "Repeated small steps downhill minimize the loss function."),
  Q("AI08", AI, "Minimax is mainly used in which setting?", ["Image compression", "Database indexing", "Two-player adversarial games", "Sorting"], 2, "Minimax picks moves assuming the opponent also plays optimally."),
  Q("AI09", AI, "Which is a natural language processing task?", ["Edge detection", "Sentiment analysis", "Path planning", "Bin packing"], 1, "Sentiment analysis classifies the opinion expressed in text."),
  Q("AI10", AI, "What is an admissible heuristic?", ["One that is always zero", "One that overestimates cost", "One that is random", "One that never overestimates the true cost to the goal"], 3, "Admissible heuristics keep A* optimal."),

  // ---------- Web Development (10) ----------
  Q("WD01", WEB, "What does HTML stand for?", ["Hyper Trainer Marking Language", "High Text Machine Language", "HyperText Markup Language", "Hyperlink Text Mode Language"], 2, "HTML structures content on web pages."),
  Q("WD02", WEB, "Which CSS property changes the text color?", ["font-color", "color", "text-color", "foreground"], 1, "The color property sets the foreground (text) color."),
  Q("WD03", WEB, "Which HTML tag creates a hyperlink?", ["<link>", "<href>", "<url>", "<a>"], 3, "The anchor tag <a> with an href attribute makes links."),
  Q("WD04", WEB, "Which JavaScript operator compares both value and type?", ["==", "===", "=", "!="], 1, "=== is strict equality with no type conversion."),
  Q("WD05", WEB, "Which HTTP status code means 'Not Found'?", ["200", "301", "404", "500"], 2, "404 means the server cannot find the requested resource."),
  Q("WD06", WEB, "Which CSS declaration enables a flex container?", ["flex: container", "layout: flex", "position: flex", "display: flex"], 3, "Setting display: flex turns an element into a flex container."),
  Q("WD07", WEB, "What does the DOM represent?", ["The page as a tree of objects that scripts can modify", "A CSS framework", "A server database", "A network protocol"], 0, "The Document Object Model lets JavaScript read and change the page."),
  Q("WD08", WEB, "Which HTTP method is intended for retrieving a resource without side effects?", ["POST", "GET", "PUT", "DELETE"], 1, "GET is a safe, read-only method."),
  Q("WD09", WEB, "What does JSON stand for?", ["Java Standard Object Network", "JavaScript Online Notation", "JavaScript Object Notation", "Joint Server Object Naming"], 2, "JSON is a lightweight text format for structured data."),
  Q("WD10", WEB, "What is a closure in JavaScript?", ["A way to close the browser", "A function that keeps access to variables of its outer scope", "A syntax error", "A CSS rule"], 1, "Inner functions remember the variables where they were created."),

  // ---------- Discrete Mathematics (5) ----------
  Q("DM01", DM, "How many subsets does a set with n elements have?", ["n²", "2ⁿ", "n!", "2n"], 1, "Each element is either in or out of a subset: 2 × 2 × … = 2ⁿ."),
  Q("DM02", DM, "According to De Morgan's law, ¬(p ∧ q) equals what?", ["¬p ∧ ¬q", "p ∨ q", "¬p → q", "¬p ∨ ¬q"], 3, "Negating an AND turns it into an OR of the negations."),
  Q("DM03", DM, "In how many ways can 4 distinct objects be arranged in a row?", ["12", "16", "24", "32"], 2, "4! = 4 × 3 × 2 × 1 = 24."),
  Q("DM04", DM, "A relation that is reflexive, symmetric and transitive is called what?", ["Equivalence relation", "Partial order", "Function", "Graph"], 0, "These three properties define an equivalence relation."),
  Q("DM05", DM, "In any undirected graph, the sum of all vertex degrees equals what?", ["The number of vertices", "Twice the number of edges", "The number of edges", "The square of the vertex count"], 1, "Each edge adds 1 to the degree of two vertices (handshaking lemma)."),

  // ---------- Software Engineering (5) ----------
  Q("SE01", SE, "Which phase normally follows requirements analysis in the SDLC?", ["Maintenance", "Design", "Deployment", "Retirement"], 1, "Requirements are turned into a design before implementation begins."),
  Q("SE02", SE, "What does Agile emphasize?", ["Heavy upfront documentation", "A single final delivery", "Iterative delivery and responding to change", "Avoiding customer contact"], 2, "Agile favors short iterations and constant feedback."),
  Q("SE03", SE, "What does unit testing check?", ["The whole system under load", "Individual components in isolation", "Network speed", "User satisfaction"], 1, "Unit tests verify small pieces of code independently."),
  Q("SE04", SE, "Which tool is used for version control of source code?", ["Docker", "Jira", "Figma", "Git"], 3, "Git tracks changes to files and supports collaboration."),
  Q("SE05", SE, "Which pair describes a well-structured design?", ["Low coupling and high cohesion", "High coupling and low cohesion", "High coupling and high cohesion", "No modules at all"], 0, "Modules should focus on one job and depend on each other as little as possible.")
];
