# Data plan

How the app should load and show its notes, from an analysis of all 1,318 stored notes and the real storage API on 2027-01-01 (4.6.0). The analysis changed nothing. No step is started, and the decisions below come first.

One PR at a time. Each PR updates the status table. When the plan is done or dropped, delete this file and move anything still open to `BACKLOG.md`.

## Recommendation

**Keep starting with the newest 25 notes, then load the rest in the background, and say how many are loaded.** Do two things with it: show long lists in batches first, and make the storage API read notes faster.

- **Only Home is right with 25 notes.** Books shows 2 of 82 books, and Search offers 8 of 367 tags. A message would be honest, but the pages would stay wrong.
- **All notes are small enough to load.** They are 4.1 MB, and grow by about 0.7 MB a year. The browser can search the text of all of them in about 10 ms.
- **The wait comes from the storage API, not from the size.** Load-all took 50 to 78 s on a fast connection, and 96 to 98% of that was waiting for the API to answer. It reads the notes one at a time and opens a new S3 client for each. Summaries or pages would shrink the download, which is not the problem.
- **The app alone can make it 3 to 5 times faster.** Asking for 4 batches at once took 16 s (1 run), with no change to the API.
- **Long lists come first.** With all notes, Search and the Notes List freeze for 0.6 to 0.7 s on this computer and for almost 4 s on a processor 4 times slower. Loading by itself would cause that freeze without a click.

Don't keep a copy of the notes in the browser yet. It is the most complex option, and may not be needed once the API is faster. Step 4 decides.

## Status

| Step | What                                                             | Where         | Status   |
| ---- | ---------------------------------------------------------------- | ------------- | -------- |
| 1    | Show long lists in batches                                       | This repo     | Proposed |
| 2    | Read notes faster in the storage API                             | s3-access-api | Proposed |
| 3    | Load the other notes in the background, and show how many loaded | This repo     | Proposed |
| 4    | Measure again, and decide on a copy in the browser               | This repo     | Proposed |
| 5    | Text search                                                      | This repo     | Proposed |

Step 3 needs step 1. Step 2 can be done at any time, and step 3 works without it.

## Decisions to make

1. **Load all notes by themselves?** Recommended: yes. The alternative is the "Load all" button with a count, which leaves Books and Search incomplete until it is clicked.
2. **When should the background load start?** Recommended: right after the first 25, on every page, so that Books and Search are often ready when opened. Starting when Books, Search or the Notes List opens saves 4.1 MB on visits that use only Home or the editor, which matters most on mobile data.
3. **Change the storage API (step 2)?** Recommended: yes. The change is small, but its repo was last pushed in August 2024 and uses Java 8 and Spring Boot 2.2, so a new deploy may need more work than the change itself.
4. **Batches or only the visible notes (step 1)?** Recommended: batches ("Show more"). They need no new dependency.
5. **Correct the stored data?** The problems found are in `BACKLOG.md`, "Stored notes". They are independent of this plan.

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

## Options compared

| Option                                     | Fixes                                                     | Cost                                                | Risks                                                                                                                          | Storage API work  |
| ------------------------------------------ | --------------------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ----------------- |
| A. Keep 25 and say so                      | Honesty only. Books and Search stay incomplete            | Small                                               | Load-all still takes 50 to 78 s                                                                                                | No                |
| **B. Load the rest in the background**     | Every page is complete, after 16 s (4 batches at a time)  | Medium: the pages must stay usable while notes load | 4.1 MB on each visit. The freeze on long lists, unless step 1 is done first                                                    | No                |
| C. Keep a copy in the browser              | Every page is complete at once, from the second visit on  | Large: storage, updates, and clearing it            | Shows old text: the index holds only IDs, so an edit made on another device can't be seen. The first visit is as slow as today | No, but see below |
| D. The API returns summaries (no lists)    | Closed cards need 0.90 MB instead of 4.08 MB              | Large, in both repos                                | No faster unless the API stores the summaries, since it must still read every note. Text search and opened cards need the rest | Yes               |
| E. The API returns pages                   | Little: the app already asks for the notes it wants by ID | Medium, in both repos                               | Books, tags and sorting need all notes, so they would need their own endpoints                                                 | Yes               |
| **F. The API reads faster and compresses** | The cause of the wait, for load-all and for the first 25  | Small change, uncertain deploy                      | An old Java and Spring version. Reading many notes at once uses more memory on the dyno                                        | Yes               |

Recommended: B and F. For C:

- **It fits:** IndexedDB wrote all notes in 0.06 s and read them in 0.07 s (measured once in Chrome). `localStorage` holds them today, but reaches its limit of about 5 million characters in about two years (estimated).
- **Edits are the problem:** 245 notes were last edited on a later day than they were created, up to 291 notes back in the list. Fetching the newest 100 again would have caught 189 of them. Seeing every edit needs a change to the API, such as a last-modified date for each ID.

## Proposed steps

### 1. Show long lists in batches

Step 4 of `docs/ui-plan.md`. Show the first notes on Search and the Notes List, with a "Show more" button. Sorting and filtering still use all loaded notes. Aim for a re-sort under 0.1 s here, with all notes loaded.

### 2. Read notes faster in the storage API

In the `s3-access-api` repo:

- Build one S3 client when the app starts and reuse it.
- Read the notes of a request several at a time, and keep their order.
- Compress JSON replies (`server.compression.enabled` and its MIME types in Spring Boot).
- Leave out a note that can't be read, and report it, instead of failing the whole batch.

The gain isn't measured. All notes in a few seconds is a guess to check after the deploy, with the same requests as above. First check that the repo matches what is deployed, and that Heroku still builds it.

### 3. Load the other notes in the background

Step 2 of `docs/ui-plan.md`.

- After the first 25, fetch the rest in batches of 100, newest first, 4 at a time.
- Show "25 of 1,318 notes loaded" on Books, Search and the Notes List until all are there. If some fail, keep the count and the retry message.
- Remove the load-all icon, or keep it only to load again.
- **Keep the pages usable.** Today `isLoadingNotes` hides every list during a load, and each change to `notes` clears Search's tag filter and closes the opened books. Neither may happen during a background load.
- Update the pages a few times, not once per batch, since each update draws the page again.
- Notes saved during the load must survive it, as `storeNote` does now.

### 4. Measure again, and decide on a copy in the browser

Repeat the measurements of step 3 with the API of step 2. If all notes still take more than about 5 s, plan a copy in IndexedDB, with a last-modified date from the API. If not, drop it. Then delete this plan.

### 5. Text search

Step 5 of `docs/ui-plan.md`, in the browser. Turning every note into lowercase text took 9 ms, and looking through it 0.5 ms (measured once in Node). With 174 tags used once, consider sorting the tag list by use.

## How it was measured

- All notes were fetched once with `GET /object/index` and `POST /objects`, and analysed in that copy with Node scripts. The notes and scripts aren't in the repo.
- The API was used only to read. Loading all notes was timed 4 times in total: twice from Node, and twice from Chrome.
- "Estimated" marks numbers that were calculated rather than measured. Not measured: a real phone or mobile network, a sleeping dyno more than once, the auth API, and the gain from step 2.
