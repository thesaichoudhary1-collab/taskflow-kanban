# TaskFlow – Kanban Board

A simple Kanban task board built with plain **HTML, CSS and JavaScript** (no frameworks).
Add tasks, move them between **To Do → In Progress → Done**, and never lose them on refresh.

## Screenshots

| Light mode | Dark mode |
|---|---|
| ![Light mode](screenshots/light.png) | ![Dark mode](screenshots/dark.png) |

## Features

- **Add tasks** with a title, priority (Low / Medium / High), an optional one-line note and a due date
- **Move tasks** between three columns with the Left / Right buttons or by **drag and drop**
- **Delete tasks** with a confirmation prompt
- **Edit a title** by double-clicking it
- **Overdue warning** for tasks past their due date (hidden once the task is Done)
- **Dark mode** toggle that remembers your choice
- **Saved automatically** in the browser with `localStorage`
- **Live column counts** that always match the visible cards
- **Responsive layout:** columns sit side by side on laptops and stack on screens narrower than 700px
- Animated icons for each column (notebook, sand clock and verified stamp) made with SVG and CSS

## What I practised

- Semantic HTML (`header`, `main`, `section`, `ul`, `li`) with simple class names
- CSS Grid, Flexbox, CSS variables and media queries
- Keeping data in an **array of objects** as the single source of truth, and rebuilding the page from it with a `render()` function
- **Event delegation:** one click listener on the board handles every dynamically created button using `data-id`
- Form handling, `localStorage`, the drag and drop API, and keeping the DOM safe with `textContent`

## How it works

```
tasks array  ──►  render()  ──►  cards in each column + counts  ──►  saved to localStorage
     ▲                                      │
     └──────── add / move / delete / edit ◄─┘
```

Every action changes the `tasks` array first and then calls `render()`. Cards are never edited directly.

## Run it locally

No install needed.

1. Download or clone this repository
2. Open `index.html` in your browser (or use the VS Code **Live Server** extension)

## Project structure

```
├── index.html       # page structure
├── style.css        # layout, themes, animations
├── script.js        # data, render(), events, drag and drop, dark mode
└── screenshots/     # images used in this README
```

## Ideas for next steps

- Search and priority filter
- Clear all Done tasks
- Sort tasks by due date
- Touch-friendly drag and drop on phones

## Author

**Diksha Choudhary**, BCA student
[LinkedIn](https://www.linkedin.com/in/diksha-choudhary-a31a7543b) · [GitHub](https://github.com/thesaichoudhary1-collab)
