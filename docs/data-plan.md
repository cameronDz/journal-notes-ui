# Data plan

How the app should load and show its notes, from an analysis of the stored notes, the S3 bucket and the real storage API on 2027-01-01 (4.6.0). The analysis changed nothing, and the status table shows what has been done since.

Decided on 2027-01-01:

- **The storage API's code stays as it is.**
- **No combined file of all notes for now,** so nothing needs rebuilding. The idea is kept under "Extra files in the bucket".
- **Versioning stays off for the bucket.**

One PR at a time. Each PR updates the status table. When the plan is done or dropped, delete this file and move anything still open to `BACKLOG.md`.

## Recommendation

**Load the other notes in the background after the newest 25, four batches at a time, from the files that exist today.** Say how many notes are loaded until all are there.

- **Only Home is right with 25 notes.** Books shows 2 of 82 books, and Search offers 8 of 367 tags. A message would be honest, but the pages would stay wrong.
- **Four batches at a time take 16 s instead of 50 to 78 s** (measured once, from Node). The API opens the notes of a batch one at a time, but answers several batches at once.
- **The wait is in the background.** The first 25 notes show as soon as today, and the newest notes arrive first.
- **It gets slower as notes are added:** about 19 s at the end of 2027 and 30 s at the end of 2031 (estimated). If that is too slow, compare the options again.
- **Long lists come first.** With all notes, Search and the Notes List freeze for 0.6 to 0.7 s on this computer and for almost 4 s on a processor 4 times slower. Loading by itself would cause that freeze without a click.

## Status

| Step | What                                                             | Status        |
| ---- | ---------------------------------------------------------------- | ------------- |
| 1    | Show long lists in batches                                       | Done in 4.7.0 |
| 2    | Load the other notes in the background, and show how many loaded | Proposed      |
| 3    | Measure again                                                    | Proposed      |
| 4    | Text search                                                      | Proposed      |

Step 2 needs step 1, and step 4 needs both. All of them change only the app.

## Decisions to make

1. **Load all notes by themselves?** Recommended: yes. The alternative is the "Load all" button with a count, which leaves Books and Search incomplete until it is clicked.
2. **When should the background load start?** Recommended: right after the first 25, on every page, because 16 s is long to wait once Books or Search is open. Starting when Books, Search or the Notes List opens saves 4.1 MB and the API's work on visits that use only Home or the editor, which matters most on mobile data.
3. **Correct the stored data?** The problems found are in `BACKLOG.md`, "Stored notes". They are independent of this plan.

## Findings

### Size and growth

Measured on one copy of all notes, as the bytes of each note's JSON.

| Type               | Notes |    Total | Median | 90% are below | Largest |
| ------------------ | ----: | -------: | -----: | ------------: | ------: |
| BOOK               | 1,098 | 3,629 KB | 2.9 KB |        5.2 KB | 11.9 KB |
| ARTICLE            |   118 |   317 KB | 2.2 KB |        4.6 KB |  9.7 KB |
| No type            |    97 |   121 KB | 1.3 KB |        1.9 KB |  3.3 KB |
| ONLINE_VIDEO       |     2 |   3.5 KB |      - |             - |  1.8 KB |
| PAPER              |     1 |   4.1 KB |      - |             - |  4.1 KB |
| PODCAST            |     1 |   1.9 KB |      - |             - |  1.9 KB |
| PERSONAL_INTERVIEW |     1 |   1.5 KB |      - |             - |  1.5 KB |
| **All**            | 1,318 | 4,078 KB | 2.8 KB |        5.1 KB | 11.9 KB |

(KB is 1,000 bytes.) The largest note is `bdee501e-5139-461b-8380-b87a6b1bed6c`. Comments are 57% of all bytes, quotes 10% and definitions 9%. Everything except the comments, quotes, definitions and resources is 22%.

Notes by `createdDate`:

| Year         | 2019-20 | 2021 | 2022 | 2023 | 2024 | 2025 | 2026 |
| ------------ | ------: | ---: | ---: | ---: | ---: | ---: | ---: |
| Notes        |      22 |  134 |  414 |  112 |  218 |  193 |  225 |
| Each month   |       1 |   11 |   35 |    9 |   18 |   16 |   19 |
| New KB added |      29 |  255 | 1325 |  386 |  812 |  606 |  665 |

Since 2024 a month has had from 0 to 46 new notes, and nearly all are about books (634 of 636).

**Projection (estimated)**, at the average of 2024 to 2026: 212 notes and 0.69 MB a year. The load-all time assumes today's API and one batch at a time, on a fast connection.

| End of | Notes | Size   | Load-all today |
| ------ | ----: | ------ | -------------- |
| 2026   | 1,318 | 4.1 MB | 50 to 78 s     |
| 2027   | 1,530 | 4.8 MB | 58 to 90 s     |
| 2029   | 1,954 | 6.2 MB | 75 to 115 s    |
| 2031   | 2,378 | 7.5 MB | 90 to 140 s    |

A year like 2022 would add twice as many.

### Loading

#### The API

Measured from Node on this computer, on its normal connection ("fast" below).

| Request                             | Time               | Bytes     |
| ----------------------------------- | ------------------ | --------- |
| First request, dyno probably asleep | 10.5 s (1 sample)  | 51,424    |
| Index, awake                        | 0.07 and 0.08 s    | 51,424    |
| First 25 notes, awake               | 0.95 to 1.03 s (3) | 49,945    |
| A batch of 100 notes, awake         | 5.5 to 6.2 s (13)  | 186-380 K |
| All notes, 14 batches one by one    | 77.6 s (1)         | 4,079,357 |
| All notes, 4 batches at a time      | 16.4 s (1)         | the same  |

- **The time depends on the number of notes, not on their size:** about 58 ms each in the run from Node, and 34 to 37 ms in the two from Chrome below. The reason for the difference isn't known. A batch of 186 KB took as long as one of 380 KB. Waiting for the first byte was 5.4 to 6.1 s of each batch, and the download about 0.1 s.
- **The source explains it** (`S3JsonController` and `S3ClientService` in the public `s3-access-api` repo): `POST /objects` loops over the IDs one at a time, and `getS3BucketContent` builds a new S3 client for each. This assumes that the deployed version matches the repo, which wasn't checked.
- **Replies aren't compressed**, although the request allowed it. With gzip all notes would be 1.24 MB instead of 4.08 MB, and the first 25 would be 14 KB instead of 50 KB (computed locally). There are no cache headers either.
- **One note that can't be read fails its whole batch** (from the source). All 1,318 listed notes could be read.
- **The sleeping dyno is a single sample.** The first request of this analysis took 10.5 s, and the next took 0.08 s. Heroku's own state wasn't visible, and later requests kept the dyno awake.

#### The whole app

Measured in Chrome on the deployed site (4.6.0) with the real API, from opening `/#/view` with an empty cache until the cards showed. The slow connection is Chrome's throttling at 1.6 Mbit/s down, 0.75 Mbit/s up and 150 ms latency. Chrome didn't slow the CORS preflight requests, so a real slow connection takes a little longer. The liveness pings were blocked.

| Load                           | Fast         | Slow         |
| ------------------------------ | ------------ | ------------ |
| First 25 notes, dyno awake     | 1.5 to 1.8 s | 3.3 to 3.4 s |
| ... of which waiting for notes | 0.9 s        | 0.9 s        |
| All notes, after load-all      | 50 s         | 66 s         |
| ... of which waiting for API   | 48 s         | 44 s         |
| ... of which downloading       | 1.2 s        | 21 s         |

The two load-all runs, one each, ran at the same time, after the run from Node. With the dyno asleep, add about 10 s to the first load (estimated from the single sample, not measured in the browser).

#### The browser

Measured in Chrome with the production build and a local copy of the API, from the last reply until the page was painted. Each number is the middle of 3 runs, or the slower of 2 with the processor slowed down 4 times, which stands in for a phone. No real phone was measured.

| Page            | First 25 | All notes | All, 4x slower |
| --------------- | -------: | --------: | -------------: |
| Home            |   0.02 s |    0.01 s |         0.05 s |
| Books           |   0.03 s |    0.07 s |          0.4 s |
| Notes List      |   0.05 s |     0.6 s |          3.8 s |
| Search          |   0.05 s |     0.7 s |          3.8 s |
| Search, re-sort |        - |     0.5 s |          3.0 s |

With all notes, the Notes List and Search have about 30,000 elements, and Books has 1,900.

### What each page needs

From the code. Every card also reads `id` and `journalType`. When opened, a card adds `comments`, `quotes`, `definitions`, `resources` (books), `terms` (articles) and `tags`.

| Page       | Fields before a card is opened                                                                                                                                                                                                  | With only 25 notes                                                                                                     |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Home       | `createdDate` to find the latest note, then one card                                                                                                                                                                            | Correct: the last 25 IDs in the index are the newest 25 notes                                                          |
| Notes List | `createdDate`, `createdTime`, and the cards' fields. Articles: `title`, `author`, `publisher`, `publishDate`, `url`, `description`. Books: the details below, `readDescription`, `readTime`, `readDate`, `startPage`, `endPage` | Shows 25 of 1,318 and doesn't say so                                                                                   |
| Search     | The same, and `tags`, `title` and `publishDate` to filter and sort                                                                                                                                                              | Offers 8 of 367 tags. "Oldest first" and "A to Z" sort only the 25. All 25 are about books, so no article can be found |
| Books      | `bookId`, `title`, `author`, `pageCount`, `bookDescription`, `publisher`, `publishDate`, `bookSource`, and `createdDate` and `createdTime` to sort. "Resources" reads `resources`                                               | "Total Books: 2" instead of 82. One book shows 19 of its 26 notes, and the other all 6                                 |

The editor fetches its note by itself, so it doesn't depend on what is loaded.

### Quality

Leaves out the untyped notes and test entries that are already in `BACKLOG.md`, unless it says "all". The data is in good shape, and nothing here stops the plan.

- **Fields:** every book has a title, author, page count, publisher and `bookId`. 18 typed notes have no `_version`, and 155 typed notes are at 1.1.0 or 1.1.1. The app handles all of them.
- **Dates:** all use `YYYY-MM-DD`, and all are valid. 4 notes have a read date after they were created. 259 typed notes have no `createdTime`, so notes of the same day keep the order of the index.
- **Publish dates are mostly empty:** 144 of all 1,318 notes have one, and 13 of the 1,098 books. "Publish Date" in Search therefore sorts few notes.
- **Tags:** 367 different ones, and 3.2 on a note on average. 174 are used once, and 111 at least 10 times, so the list in Search is long and mostly rare tags. No two differ only in case. 8 groups (17 tags) differ only in punctuation or plural.
- **Books:** 7 of 82 have details that differ between their notes: the publisher in 5, the page count in 2 of those, and the publish date in 2 others. Books shows the details of the newest note. No title has two `bookId`s.
- **Pages:** 2 books' notes have no end page, and 35 have something other than a plain number, mostly Roman numerals. Don't treat them as numbers.
- **Old video game notes:** none. `BACKLOG.md` expected some saved as articles, but no note has the fields of that form.

The problems worth fixing are in `BACKLOG.md`.

### The bucket

Read with the AWS CLI on 2027-01-01: names, sizes, dates, checksums and settings. `utils/check-bucket.mjs` repeats the comparison with the index.

- **The index is nearly complete.** The bucket holds 1,321 notes and the index lists 1,318. The three others have no content: two empty book forms and a test entry (`BACKLOG.md`). No listed note is missing, and no ID is listed twice.
- **The API returns what is stored.** For 1,317 of the 1,318 notes, the checksum in S3 equals that of the API's reply. `9491e24d-60c7-4a32-af36-2d6f97cc1681` is 264 bytes larger in S3, for a reason not checked.
- **S3's own dates are reliable.** Each of the 1,223 notes with an `updatedDate` was last saved within a day of it. The app can't see these dates, because the API doesn't return them.
- **The bucket isn't public:** all four public access blocks are on.
- **Versioning is off,** so there is no earlier copy of an overwritten or deleted note.

### How the notes are structured

Measured on the copy of all notes.

- **One file per note suits editing, not reading.** A save touches one small file, and two notes can't overwrite each other. But every page except Home and the editor needs all the notes.
- **The text is the data.** Comments, quotes, definitions and resources are 78% of the bytes, in 13,361 entries. Leaving out empty fields, versions and entry dates from a combined file would save only 16%, so it isn't worth a second format.
- **Entry dates add 528 KB (13%).** Each comment or quote has its own date. No card shows it, and for 87% it is the note's own date. They have three formats: date and time, date only, and one `M-DD-YYYY`. Untyped notes name the field `createdDate`, and the others `createDate`.
- **Book details are repeated in every note:** 7 fields in 1,098 notes, 300 KB, where a list of the 82 books would take 26 KB. The size doesn't matter, but the repetition is why 7 books have details that differ.
- **Notes keep the shape they were saved with.** Books have 6 different sets of fields, and 937 of 1,098 share the newest. Articles have 5. The app reads them all, so only the untyped notes need an upgrade.

### Extra files in the bucket

**Not planned for now** (decided on 2027-01-01). Kept in case loading gets too slow: the API returns any JSON file in the bucket by name (`GET /object/:key`), so one file could replace 1,318 reads.

| File                                        | Size now     | Reads | What it gives                                                        |
| ------------------------------------------- | ------------ | ----: | -------------------------------------------------------------------- |
| All notes, as they are                      | 4,079 KB     |     1 | Everything: complete pages, opened cards and text search             |
| Summaries: no lists, empty fields, versions | 786 KB       |     1 | Closed cards, tags, sorting and Books. Opening a card needs the rest |
| Text: only the lists                        | about 3.2 MB |     1 | Loaded after the summaries, for opened cards and search              |
| Books: one entry for each of the 82         | 26 KB        |     1 | Only the list of books                                               |
| One file per year                           | up to 1.3 MB |     8 | Newest year first                                                    |

One file with all notes should load in 1 to 3 s on a fast connection and about 21 s on a slow one (estimated). It would need a script that rebuilds it now and then, and a second file listing the notes edited since, which the app adds to before it saves an edit.

## Options compared

| Option                                      | Fixes                                                          | Cost                                                | Risks                                                                                    |
| ------------------------------------------- | -------------------------------------------------------------- | --------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| A. Keep 25 and say so                       | Honesty only. Books and Search stay incomplete                 | Small                                               | Load-all still takes 50 to 78 s                                                          |
| **B. Load today's files in the background** | Every page is complete, after 16 s (4 batches at a time)       | Medium: the pages must stay usable while notes load | Gets slower with every note, and keeps the API busy and downloads 4.1 MB on each visit   |
| C. B, from one combined file                | Every page is complete, after 1 to 3 s (estimated)             | Medium: B, a script, and the list of edits          | Not for now: it must be rebuilt regularly                                                |
| D. Summaries and text in two files          | As C, and cards appear sooner on slow connections              | Medium to large: notes arrive in two parts          | Not for now, as C                                                                        |
| E. Keep a copy in the browser               | Every page is complete at once, from the second visit on       | Large: storage, updates, and clearing it            | Can't tell which notes were edited on another device, unless it downloads them all again |
| F. Change the storage API                   | The cause of the wait: read several notes at once and compress | Not an option for now                               | The API isn't changed in this plan                                                       |

Recommended: B. For E, IndexedDB wrote all notes in 0.06 s and read them in 0.07 s (measured once in Chrome), so it stays possible later.

## Proposed steps

### 1. Show long lists in batches

Step 4 of `docs/ui-plan.md`. Show the first notes on Search and the Notes List, with a "Show more" button. Sorting and filtering still use all loaded notes. Aim for a re-sort under 0.1 s here, with all notes loaded.

Done in 4.7.0, 50 notes at a time. Measured again in Chrome with all 1,318 notes, 3 times each:

| Action              |        Time |   4x slower |
| ------------------- | ----------: | ----------: |
| Open the Notes List | 0.05-0.06 s | 0.21-0.24 s |
| Open Search         | 0.05-0.08 s | 0.29-0.34 s |
| Search, re-sort     | 0.03-0.06 s | 0.19-0.37 s |
| Show more (each)    | 0.03-0.06 s | 0.28-0.46 s |

The tables under "Findings" show the times before this step.

### 2. Load the other notes in the background

Step 2 of `docs/ui-plan.md`.

- After the first 25, load the rest in batches of 100, newest first, 4 at a time.
- Show "25 of 1,318 notes loaded" on Books, Search and the Notes List until all are there. If some fail, keep the count and the retry message.
- Remove the load-all icon, or keep it only to load again.
- **Keep the pages usable.** Today `isLoadingNotes` hides every list during a load, and each change to `notes` clears Search's tag filter and closes the opened books. Neither may happen during a background load.
- Notes saved during the load must survive it, as `storeNote` does now.
- Check that opening or saving a note in the editor isn't noticeably slower while the batches load.

### 3. Measure again

Repeat the measurements in Chrome, on a real phone too. If the load is too slow, compare the options again.

### 4. Text search

Step 5 of `docs/ui-plan.md`, in the browser. Turning every note into lowercase text took 9 ms, and looking through it 0.5 ms (measured once in Node). With 174 tags used once, consider sorting the tag list by use. Then delete this plan.

### Considered, not planned

- **A `books` file as the only place for book details,** so that they can't differ. It changes the book form, every card and all 1,098 notes. Correcting the 7 books, and copying the details when a book's note is cloned as today, costs far less.
- **Removing entry dates or empty fields from the stored notes.** It saves 16% at most, and would lose data.

## How it was measured

- All notes were fetched once with `GET /object/index` and `POST /objects`, and analysed in that copy with Node scripts. The notes and scripts aren't in the repo.
- The bucket was only read. Two sets of notes were downloaded from it: the three that aren't in the index, to read them, and the 87 untyped articles, to preview their upgrade.
- The API was used only to read. Loading all notes was timed 4 times in total: twice from Node, and twice from Chrome.
- "Estimated" marks numbers that were calculated rather than measured. Not measured: a real phone or mobile network, a sleeping dyno more than once, the auth API, and loading one combined file.
