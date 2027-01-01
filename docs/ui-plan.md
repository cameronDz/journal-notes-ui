# UI plan

Improvements found by exploring the app with Playwright on 2027-01-01 (4.5.10), at 375 and 1280 px wide, with a copy of the 1,318 stored notes. Nothing below step 1 is decided yet: agree on a step before starting it.

One PR at a time. Each PR updates the status table, and renews the screenshots if the look changes (`CLAUDE.md`, Testing). When the plan is done or dropped, delete this file and move anything still open to `BACKLOG.md`.

## Status

| Step | What                                                                                                         | Status        |
| ---- | ------------------------------------------------------------------------------------------------------------ | ------------- |
| 1    | Tooltips, unknown addresses, V2 wording, current page, top bar with title and sign-in status, edit icon gone | Done in 4.6.0 |
| 2    | Say when only some notes are loaded                                                                          | On hold       |
| 3    | Names and navigation                                                                                         | Proposed      |
| 4    | Long lists                                                                                                   | Proposed      |
| 5    | Search                                                                                                       | Proposed      |
| 6    | Cards                                                                                                        | Proposed      |
| 7    | Editor                                                                                                       | Proposed      |
| 8    | Further exploration                                                                                          | Proposed      |

## Proposed steps

### 2. Say when only some notes are loaded

The app starts with the newest 25 notes, and no page says so. Books shows "Total Books: 2" until load-all, then 82, and one book goes from 19 notes to 26. Search and its tags cover only the loaded notes.

On hold until the data is analysed ("Analyse the data in the app" in `BACKLOG.md`). The analysis decides between these, and may change steps 4 and 5:

- Show "25 of 1,318 notes loaded" with a "Load all" button on Books, Search and the Notes List.
- Load everything by itself on Books and Search.

### 3. Names and navigation

- Plainer page titles, for example "Search" for "Notes Card with Filters" and "New note" for "Note Review Creator".
- Tooltips that read as words: "Notes list", "Sign in", "Load all notes". The Playwright and Jest tests find the icons by these names.
- On a phone the side bar takes 64 of 375 px. A bar at the bottom would give the width back.
- Keep the top bar in view while scrolling, and let its sign-in status open the sign-in dialog, which would replace the key icon.
- Show the page's title in the browser tab, which always says "Journal Notes".

### 4. Long lists

After load-all, the Notes List is about 292,000 px tall with 30,000 elements. Changing the sort order took 0.8 s and leaving Search took 2.3 s, measured with other pages running at the same time, so measure again first.

- Show the notes in batches ("Show more"), or render only the visible ones. Batches are simpler and need no new dependency.

### 5. Search

- Add a text search over title, author, description, comments and quotes. There is none today. It needs step 2 to be useful, and step 4 to be fast.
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
