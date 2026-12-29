// Smart Education Student Dashboard - Real-Time Study Minutes & Dynamic State

const profileButton = document.getElementById('profileButton');
if (profileButton) {
  profileButton.addEventListener('click', () => {
    window.location.href = 'student-profile.html';
  });
}

const topButton = document.getElementById('topButton');
if (topButton) {
  topButton.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

try {
  const savedProfile = JSON.parse(localStorage.getItem('smartEducationStudentProfile') || 'null');
  const welcomeTitle = document.getElementById('welcomeTitle');
  if (savedProfile && savedProfile.name && welcomeTitle) {
    welcomeTitle.textContent = `Welcome back, ${savedProfile.name}! 👋`;
  }
} catch (err) {
  console.warn('Profile read error:', err);
}

function pad2(num) {
  return String(num).padStart(2, '0');
}

function formatDuration(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  if (mins < 60) return `${mins} min`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem > 0 ? `${hrs} hr ${rem} min` : `${hrs} hr`;
}

function renderDashboard() {
  const enrolledIds = JSON.parse(localStorage.getItem('ol_enrolled') || '[]');
  const lessonProgress = JSON.parse(localStorage.getItem('se_lesson_progress') || '{}');
  const quizHistory = JSON.parse(localStorage.getItem('quizHistory') || '[]');
  const weeklySeconds = JSON.parse(localStorage.getItem('se_weekly_seconds') || '{}');
  const allCourses = window.OL_COURSES || [];

  const enrolledCourses = allCourses.filter(c => enrolledIds.includes(c.id));

  let totalCompletedLessons = 0;
  let totalPendingTasks = 0;

  enrolledCourses.forEach(course => {
    const lessonCount = (course.lessons && course.lessons.length) ? course.lessons.length : 4;
    const done = Array.isArray(lessonProgress[course.id]) ? lessonProgress[course.id].length : 0;
    totalCompletedLessons += done;
    totalPendingTasks += Math.max(0, lessonCount - done);
  });

  let avgScore = 0;
  if (quizHistory.length > 0) {
    const sum = quizHistory.reduce((acc, q) => acc + (Number(q.score) || 0), 0);
    avgScore = Math.round(sum / quizHistory.length);
  }

  document.getElementById('statEnrolled').textContent = pad2(enrolledCourses.length);
  document.getElementById('statCompleted').textContent = pad2(totalCompletedLessons);
  document.getElementById('statPending').textContent = pad2(totalPendingTasks);
  document.getElementById('statScore').textContent = avgScore + '%';

  const grid = document.getElementById('dashboardCoursesGrid');
  if (grid) {
    if (enrolledCourses.length === 0) {
      grid.innerHTML = `
        <div class="course-card" style="grid-column: 1 / -1; text-align: center;">
          <h3>No Courses Enrolled Yet</h3>
          <p>Start your learning journey by enrolling in a course from our catalog.</p>
          <button type="button" onclick="window.location.href='courses.html'" style="max-width:260px;margin:10px auto 0;">Browse Courses</button>
        </div>
      `;
    } else {
      grid.innerHTML = enrolledCourses.map(course => {
        const total = (course.lessons && course.lessons.length) ? course.lessons.length : 4;
        const done = Array.isArray(lessonProgress[course.id]) ? lessonProgress[course.id].length : 0;
        const pct = Math.round((done / total) * 100);
        return `
          <div class="course-card">
            <h3>${course.title}</h3>
            <p>${course.desc}</p>
            <div class="progress"><div style="width:${pct}%"></div></div>
            <span>${pct}% Completed (${done}/${total} lessons)</span>
            <button type="button" onclick="window.location.href='course-details.html?id=${course.id}'">Continue Learning</button>
          </div>
        `;
      }).join('');
    }
  }

  // Real Weekly Activity Chart (actual tracked seconds per day)
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  let totalSec = 0;
  let maxSec = 0;
  days.forEach(d => {
    const s = Number(weeklySeconds[d] || 0);
    totalSec += s;
    if (s > maxSec) maxSec = s;
  });

  const totalTimeEl = document.getElementById('totalTimeText');
  if (totalTimeEl) totalTimeEl.textContent = formatDuration(totalSec);

  days.forEach(d => {
    const bar = document.getElementById('bar' + d);
    if (!bar) return;
    const s = Number(weeklySeconds[d] || 0);
    if (s <= 0 || maxSec <= 0) {
      bar.style.height = '4%';
      bar.title = `${d}: 0 min`;
    } else {
      const h = Math.min(100, Math.max(12, Math.round((s / maxSec) * 100)));
      bar.style.height = h + '%';
      bar.title = `${d}: ${formatDuration(s)}`;
    }
  });

  const assignmentsEl = document.getElementById('assignmentsContainer');
  if (assignmentsEl) {
    if (enrolledCourses.length === 0) {
      assignmentsEl.innerHTML = `
        <div class="assignment">
          <div>
            <h3>No Pending Assignments</h3>
            <p>Enroll in a course to see your upcoming tasks and assignments.</p>
          </div>
          <span class="completed-badge">0 Tasks</span>
        </div>
      `;
    } else {
      assignmentsEl.innerHTML = enrolledCourses.map(course => {
        const total = (course.lessons && course.lessons.length) ? course.lessons.length : 4;
        const done = Array.isArray(lessonProgress[course.id]) ? lessonProgress[course.id].length : 0;
        const isDone = done >= total;
        return `
          <div class="assignment">
            <div>
              <h3>${course.title} — Practice Tasks</h3>
              <p>${done} of ${total} lessons completed</p>
            </div>
            <span class="${isDone ? 'completed-badge' : 'pending'}">${isDone ? 'Completed' : 'Pending'}</span>
          </div>
        `;
      }).join('');
    }
  }

  const actEl = document.getElementById('activitiesContainer');
  if (actEl) {
    const items = [];
    if (enrolledCourses.length > 0) {
      items.push(`<p><i class="fas fa-book-open purple"></i> Enrolled in ${enrolledCourses.length} course(s)</p>`);
    }
    if (totalCompletedLessons > 0) {
      items.push(`<p><i class="fas fa-check-circle green"></i> Completed ${totalCompletedLessons} lesson(s)</p>`);
    }
    if (totalSec >= 60) {
      items.push(`<p><i class="fas fa-clock blue"></i> Total real study time: ${formatDuration(totalSec)}</p>`);
    }
    if (quizHistory.length > 0) {
      const lastQuiz = quizHistory[quizHistory.length - 1];
      items.push(`<p><i class="fas fa-star orange"></i> Scored ${lastQuiz.score}% in ${lastQuiz.name} (${lastQuiz.status})</p>`);
    }
    if (items.length === 0) {
      items.push(`<p><i class="fas fa-info-circle blue"></i> No recent activity yet. Enroll in a course or attempt a quiz to get started!</p>`);
    }
    actEl.innerHTML = items.join('');
  }
}

renderDashboard();
