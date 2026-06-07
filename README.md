# Synent Todo — Task Manager

A production-quality task management application built with vanilla JavaScript, HTML5, and CSS3. Designed with a modern SaaS aesthetic, glassmorphism UI, and full localStorage persistence.

> **Live Demo:** [Clcik Here](https://harishgbs.github.io/synent-todo-app/)

---

## Features

### Core
- **Add Tasks** — Quickly add tasks via the input field with keyboard and button support
- **Edit Tasks** — Inline editing with Enter to save and Escape to cancel
- **Delete Tasks** — Confirmation modal before permanent deletion
- **Complete Tasks** — Custom styled checkboxes with visual feedback
- **Persist Data** — All tasks saved to localStorage automatically

### Advanced
- **Live Counters** — Total, Active, and Completed task counts
- **Smart Filters** — View All, Active, or Completed tasks
- **Clear Completed** — Remove all completed tasks with one click
- **Empty States** — Friendly UI when no tasks exist or filter has no matches
- **Toast Notifications** — Non-intrusive feedback for all actions
- **Inline Editing** — Click the edit icon to modify task text inline

### Design
- **Glassmorphism UI** — Frosted glass cards with backdrop blur
- **Dark Theme** — Eye-friendly dark color scheme
- **Smooth Animations** — Task slide-in/out, modal transitions, toast animations
- **Responsive** — Mobile-first design with adaptive layouts
- **Accessible** — ARIA labels, semantic HTML, keyboard navigation, focus management

## Technologies Used

| Category | Technology |
|----------|-----------|
| **Markup** | Semantic HTML5 |
| **Styling** | CSS3 (Custom Properties, Grid, Flexbox, Animations) |
| **JavaScript** | Vanilla JS (ES6+, Module Pattern) |
| **Storage** | localStorage API |
| **Fonts** | Inter, JetBrains Mono |

## Getting Started

```bash
# Clone the repository
git clone https://github.com/Harishgbs/synent-todo-app.git

# Navigate into the project
cd synent-todo-app

# Open in browser
open index.html
```

No build tools, package managers, or server required.

## Project Structure

```
synent-todo-app/
├── index.html          # Main HTML file
├── css/
│   └── style.css       # All styles (variables, layout, components)
├── js/
│   └── app.js          # Application logic (CRUD, state, rendering)
├── assets/
│   └── images/
└── README.md
```

## Screenshots

<!-- Add screenshots here:
![Empty State](./assets/screenshots/empty.png)
![Tasks View](./assets/screenshots/tasks.png)
![Mobile View](./assets/screenshots/mobile.png)
-->

## Deployment

### Vercel
1. Push to GitHub
2. Import to [Vercel](https://vercel.com)
3. Deploy (auto-detected as static site)

### GitHub Pages
1. Go to repository **Settings > Pages**
2. Set source to `master` / `root`
3. Save

## Author

**G B Harish** — [GitHub](https://github.com/Harishgbs) · [LinkedIn](https://linkedin.com/in/harishdevs)

## License

MIT
