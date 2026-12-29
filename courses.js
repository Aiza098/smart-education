const OL_COURSES = [
  {
    id: 1,
    title: "Web Development Fundamentals",
    category: "Web Dev",
    instructor: "Dr. Arun Kumar",
    duration: "8 Weeks",
    rating: "4.8",
    desc: "Master HTML5, CSS3, and modern JavaScript to build responsive websites.",
    lessons: [
      { title: "HTML5 Structure & Semantic Tags", content: "Learn how to structure a web page using header, nav, main, section, article, and footer tags so browsers and screen readers understand your layout." },
      { title: "CSS3 Styling, Flexbox & Grid", content: "Use Flexbox for one-dimensional bars and menus, and CSS Grid for responsive multi-column card layouts across desktop and mobile." },
      { title: "JavaScript DOM Manipulation", content: "Select elements with querySelector, listen to click/input events, and dynamically update text, classes, and HTML without reloading the page." },
      { title: "Local Storage & Deployment", content: "Save user data with localStorage.setItem and JSON.stringify, then publish your static project on GitHub Pages." }
    ]
  },
  {
    id: 2,
    title: "Python for Data Science",
    category: "Data Science",
    instructor: "Prof. Meera Nair",
    duration: "6 Weeks",
    rating: "4.7",
    desc: "Learn Python, NumPy, Pandas, and data visualization basics.",
    lessons: [
      { title: "Python Variables, Lists & Dictionaries", content: "Store and organize structured data using Python built-in types, list comprehensions, and key-value dictionaries." },
      { title: "NumPy Arrays & Math Operations", content: "Perform fast vectorized arithmetic, slicing, and summary statistics (mean, median, std) on numerical arrays." },
      { title: "Pandas DataFrames & Cleaning", content: "Load CSV datasets with pd.read_csv, inspect missing values, filter rows, and group records with groupby." },
      { title: "Data Visualization with Matplotlib", content: "Plot line charts, bar graphs, and histograms to communicate patterns and trends clearly." }
    ]
  },
  {
    id: 3,
    title: "Machine Learning Essentials",
    category: "AI & ML",
    instructor: "Dr. Karthik Raja",
    duration: "10 Weeks",
    rating: "4.9",
    desc: "Understand supervised and unsupervised learning workflows.",
    lessons: [
      { title: "Introduction to ML & Data Splitting", content: "Understand features, labels, training sets, and test sets to evaluate how well a model generalizes." },
      { title: "Supervised Learning: Regression & Classification", content: "Predict continuous values with Linear Regression and categories with Logistic Regression or Decision Trees." },
      { title: "Unsupervised Learning: K-Means Clustering", content: "Discover natural groupings in unlabeled data using distance metrics and cluster centroids." },
      { title: "Model Evaluation & Overfitting", content: "Measure accuracy, precision, recall, and prevent overfitting with cross-validation and regularization." }
    ]
  },
  {
    id: 4,
    title: "UI/UX Design Principles",
    category: "Design",
    instructor: "Ananya Rao",
    duration: "5 Weeks",
    rating: "4.6",
    desc: "Design clean interfaces, wireframes, and accessible layouts.",
    lessons: [
      { title: "User Research & Personas", content: "Interview users, identify pain points, and map user journeys before opening any design tool." },
      { title: "Wireframing & Visual Hierarchy", content: "Organize screen layouts using spacing, alignment, size contrast, and clear calls to action." },
      { title: "Color Contrast & Typography", content: "Choose readable font pairings and ensure accessible contrast ratios for both light and dark screens." },
      { title: "Prototyping & Usability Testing", content: "Build interactive click-through flows and test them with real users to catch confusion early." }
    ]
  },
  {
    id: 5,
    title: "Problem Solving in C++",
    category: "Programming",
    instructor: "Suresh Iyer",
    duration: "7 Weeks",
    rating: "4.7",
    desc: "Build strong logic with arrays, recursion, and standard algorithms.",
    lessons: [
      { title: "Variables, Loops & Functions", content: "Write clean, modular C++ functions using for/while loops and conditional branching." },
      { title: "Arrays, Strings & Vectors", content: "Manage dynamic collections safely with std::vector and manipulate character strings." },
      { title: "Recursion & Backtracking Basics", content: "Break complex problems into base cases and smaller recursive subproblems." },
      { title: "Searching & Sorting Algorithms", content: "Compare linear search, binary search, and sorting performance using Big-O notation." }
    ]
  }
];

window.OL_COURSES = OL_COURSES;

const enrolledIds = new Set((() => { try { const d = JSON.parse(localStorage.getItem("ol_enrolled") || "[]"); return Array.isArray(d) ? d.map(Number) : []; } catch (e) { return []; } })());
let activeCategory = "All";

const grid = document.getElementById("olCourseGrid");
const searchInput = document.getElementById("olSearchInput");
const countEl = document.getElementById("olResultsCount");
const yearEl = document.getElementById("current-year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

const toggleBtn = document.getElementById("nav-toggle");
const navMenu = document.getElementById("nav-menu");
if (toggleBtn && navMenu) {
  toggleBtn.addEventListener("click", () => {
    const open = navMenu.classList.toggle("open");
    toggleBtn.setAttribute("aria-expanded", String(open));
  });
}

function renderCourses() {
  const q = (searchInput?.value || "").trim().toLowerCase();
  const filtered = OL_COURSES.filter((c) => {
    const matchCat = activeCategory === "All" || c.category === activeCategory;
    const matchText = !q || `${c.title} ${c.category} ${c.instructor}`.toLowerCase().includes(q);
    return matchCat && matchText;
  });

  if (countEl) countEl.textContent = `Showing ${filtered.length} of ${OL_COURSES.length} courses`;
  if (!grid) return;

  grid.innerHTML = filtered.map((c) => {
    const isEnrolled = enrolledIds.has(c.id);
    return `
      <article class="ol-card">
        <div class="ol-card-banner">
          <span>${c.category}</span>
          <span>★ ${c.rating}</span>
        </div>
        <div class="ol-card-body">
          <h3 class="ol-card-title">${c.title}</h3>
          <p class="ol-card-desc">${c.desc}</p>
          <div class="ol-card-meta">
            <span>${c.instructor}</span>
            <span>${c.duration}</span>
          </div>
          <div class="ol-card-actions">
            <a class="ol-btn ol-btn-secondary" href="course-details.html?id=${c.id}">View Details</a>
            <button class="ol-btn ${isEnrolled ? "ol-btn-enrolled" : "ol-btn-primary"}" data-enroll="${c.id}">
              ${isEnrolled ? "Enrolled" : "Enroll Now"}
            </button>
          </div>
        </div>
      </article>
    `;
  }).join("");

  grid.querySelectorAll("[data-enroll]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.getAttribute("data-enroll"));
      if (enrolledIds.has(id)) enrolledIds.delete(id);
      else enrolledIds.add(id);
      localStorage.setItem("ol_enrolled", JSON.stringify([...enrolledIds]));
      renderCourses();
    });
  });
}

document.querySelectorAll(".ol-filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".ol-filter-btn").forEach((b) => b.classList.remove("ol-active"));
    btn.classList.add("ol-active");
    activeCategory = btn.getAttribute("data-category") || "All";
    renderCourses();
  });
});

searchInput?.addEventListener("input", renderCourses);
if (grid) renderCourses();
