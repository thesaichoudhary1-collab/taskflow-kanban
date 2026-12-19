# TaskFlow – Kanban Board

A Kanban task board built with plain **HTML, CSS and JavaScript** (no frameworks).
Add tasks, move them between **To Do → In Progress → Done**, search and filter them, and import sample tasks from a public API. Everything is saved in your browser, so nothing is lost on refresh.

## Screenshots

| Light mode | Dark mode |
|---|---|
| ![Light mode](screenshots/light.png) | ![Dark mode](screenshots/dark.png) |

**Live search:** typing in the search box shows only matching cards.

![Search](screenshots/search.png)

## Features

- **Add tasks** with a title, priority (Low / Medium / High), an optional one-line note and a due date
- **Move tasks** between three columns with the Left / Right buttons or by **drag and drop**
- **Delete tasks** after a confirmation prompt, and **edit a title** by double-clicking it
- **Saved automatically** with `localStorage`, so tasks stay after a refresh or closing the tab
- **Import sample tasks** from a public API (`jsonplaceholder.typicode.com`) with a loading state and a friendly error message if the request fails
- **Live search** by title (not case-sensitive) that never changes the saved data
- **Priority filter** to show only Low, Medium or High tasks
- **Clear board** button with confirmation
- **Overdue warning** on tasks past their due date (hidden once the task is Done)
- **Dark mode** toggle that remembers your choice
- **Live column counts** that always match the visible cards
- **Responsive layout:** three columns on laptops, stacked on screens narrower than 700px
- Animated SVG icons for each column

## How it works

```
                 ┌──────────────── localStorage ◄──── saveTasks()
                 ▼                                         ▲
   loadTasks() → tasks array ──► render() ──► cards + counts
                 ▲                  ▲
   add / move / delete / edit       search text + priority filter
   import from API (fetch)          (only change what is shown)
```

- The `tasks` array is the **single source of truth**. Every action changes the array first, then calls `render()`. Cards are never edited directly.
- `render()` rebuilds each column from the array, applies the search and filter, updates the counts and saves the data.
- **One click listener** on the board handles every button (event delegation), using `data-action` and `data-id`.
- **Import** uses `fetch` with `async`/`await` and `try`/`catch`/`finally`. It checks `response.ok` and handles network errors, and the button is disabled while loading.
- **Safe loading:** if `localStorage` is empty or the saved data is broken, the app starts with an empty board instead of crashing.

## What I practised

- Semantic HTML with simple class names, CSS Grid, Flexbox, CSS variables and media queries
- Keeping data in an array of objects and redrawing the page from it
- Event delegation, form handling and the drag and drop API
- `localStorage` with `JSON.stringify` and `JSON.parse`
- Fetching from a public API with `async`/`await` and handling errors and loading states
- Filtering data live as the user types
- Building a dark theme with CSS variables

## Run it locally

No install needed.

1. Download or clone this repository
2. Open `index.html` in your browser (or use the VS Code **Live Server** extension)

The **Import sample tasks** button needs an internet connection.

## Project structure

```
├── index.html       # page structure
├── style.css        # layout, themes, animations
├── script.js        # data, render(), events, import, search, dark mode
└── screenshots/     # images used in this README
```

## Ideas for next steps

- Sort tasks by due date or priority
- Touch-friendly drag and drop on phones
- Edit priority, note and due date from the card
- Export and import tasks as a JSON file

## Author

**Diksha Choudhary**, BCA student
[LinkedIn](https://www.linkedin.com/in/diksha-choudhary-a31a7543b) · [GitHub](https://github.com/thesaichoudhary1-collab)