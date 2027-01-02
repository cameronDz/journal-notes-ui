# UI plan

Improvements found by exploring the app with Playwright on 2027-01-01 (4.5.10), at 375 and 1280 px wide, with a copy of the 1,318 stored notes. Steps marked Proposed aren't decided yet: agree on one before starting it. Steps 2, 4 and 5 follow `docs/data-plan.md`, which sets their order.

One PR at a time. Each PR updates the status table, and renews the screenshots if the look changes (`CLAUDE.md`, Testing). When the plan is done or dropped, delete this file and move anything still open to `BACKLOG.md`.

## Status

| Step | What                                                                                                         | Status        |
| ---- | ------------------------------------------------------------------------------------------------------------ | ------------- |
| 1    | Tooltips, unknown addresses, V2 wording, current page, top bar with title and sign-in status, edit icon gone | Done in 4.6.0 |
| 2    | Load the other notes in the background, and say how many are loaded                                          | Proposed      |
| 3    | Names and navigation                                                                                         | Proposed      |
| 4    | Long lists (before step 2)                                                                                   | Done in 4.7.0 |
| 5    | Search (after steps 4 and 2)                                                                                 | Proposed      |
| 6    | Cards                                                                                                        | Proposed      |
| 7    | Editor                                                                                                       | Proposed      |
| 8    | Further exploration                                                                                          | Proposed      |

## Proposed steps

### 2. Load the other notes in the background, and say how many are loaded

The app starts with the newest 25 notes, and no page says so. Books shows "Total Books: 2" until load-all, then 82, and one book goes from 19 notes to 26. Search offers 8 of the 367 tags.

The analysis (`docs/data-plan.md`) recommends loading the other notes by itself after the first 25, with "25 of 1,318 notes loaded" on Books, Search and the Notes List until it is done. A "Load all" button alone isn't enough: load-all took 50 to 78 s. Step 4, which it needed first, is done. Its details are in step 3 of the data plan. Books may get its own index first (step 2 there).

### 3. Names and navigation

- Plainer page titles, for example "Search" for "Notes Card with Filters" and "New note" for "Note Review Creator".
- Tooltips that read as words: "Notes list", "Sign in", "Load all notes". The Playwright and Jest tests find the icons by these names.
- On a phone the side bar takes 64 of 375 px. A bar at the bottom would give the width back.
- Keep the top bar in view while scrolling, and let its sign-in status open the sign-in dialog, which would replace the key icon.
- Show the page's title in the browser tab, which always says "Journal Notes".

### 4. Long lists

Done in 4.7.0: both pages show 50 notes at a time (new times in `docs/data-plan.md`, step 1). Before that, after load-all, the Notes List was about 292,000 px tall with 30,000 elements. Measured again on 2027-01-01 with nothing else running: showing all notes takes 0.6 s on the Notes List and 0.7 s on Search, and changing the sort order 0.5 s. With the processor slowed down 4 times, like a phone, they take 3.8, 3.8 and 3.0 s. Leaving Search takes 0.1 s, not the 2.3 s measured first.

This comes before step 2: with the notes loading by themselves, the freeze would come without a click.

- Show the notes in batches ("Show more"), or render only the visible ones. Batches are simpler and need no new dependency.

### 5. Search

- Add a text search over title, author, description, comments and quotes. There is none today. It needs step 2 to be useful, and step 4 to be fast. It can run in the browser: looking through the text of all 1,318 notes takes about 10 ms, so the storage API needs no search.
- Add a tag with one click, and show the chosen tags as chips that a click removes. Today a tag must be selected and then added with a button.
- Show how many notes match.

### 6. Cards

1,098 of the 1,318 notes are about books, and each card repeats the book's full details.

- Lead with what differs (chapter, pages, date), and shorten the book's details to its title and author until the card is expanded.
- Show the start page when a note has no end page. Today the card shows no pages then.
- Do this together with "Cards support every journal type" in `BACKLOG.md`.

### 7. Editor

- Tidy the journal type buttons on a phone. The eight radio buttons, each with its label above it, wrap into four or five uneven rows that don't line up, and push the form down. Use a dropdown on narrow screens, or a two-column grid with each label beside its button.
- Show "Update" and "Remove" on a list field only when an entry is selected. Today each list shows three disabled buttons.
- Keep Save in view. On a phone the article form is about 2,500 px tall, with Save at the end.
- Hide the card preview until the form has some text.
- Put short fields side by side on wide screens (dates, start and end page).

### 8. Further exploration

Not looked at yet:

- **Accessibility:** contrast, visible focus, heading order, landmarks, and a screen reader pass. The keyboard reaches every nav icon, but there is no way to skip them.
- **Tablet widths** (600 to 1000 px), landscape phones, and 200% zoom.
- **Slow and failing requests:** a Heroku dyno waking up, a sign-in that fails, and load-all on a slow connection.
- **Long content:** notes with many comments or quotes, long titles and long URLs.
- **Every journal type** in the editor and on the cards. Only ARTICLE and BOOK were checked.
- **Dark mode:** whether it is wanted.
