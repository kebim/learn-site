# How to add lessons (no coding needed)

1. Open `write.html` on your site (or in this folder), fill the form, press **Download file**.
2. On GitHub, open the `content` folder -> Add file -> Upload files -> drop the downloaded file -> Commit.
3. Wait 1-2 minutes. The lesson, menu entry, sidebar, quiz, search and sitemap update automatically.

## Or write the file by hand
Create `content/my-lesson.html`. It must start with a header block, then plain HTML:

    ---
    id: my-lesson            (unique, lowercase letters, numbers, hyphens)
    course: Digital logic    (existing course name, or a new name to create a course)
    title: My lesson title
    topic: My topic          (optional heading inside the menu and sidebar)
    order: 3                 (optional, sorts lessons you add in the same batch)
    after: logic-gates       (optional; or  before: logic-gates ; default is the end)
    quiz: Your question?     (optional quiz)
    options: Wrong | Right | Wrong
    answer: 2                (number of the right option, starting from 1)
    why: Short explanation shown after answering.
    ---
    <p>Your lesson in HTML.</p>

Nepali version: `content/my-lesson.ne.html` with a header of only `id:` (same id) and `title:` (Nepali title), then the Nepali HTML.

Handy HTML: `<h3>Heading</h3>`, `<pre>code</pre>`, `<table>`, `<div class="note2">note</div>`,
`<p class="result">answer</p>`, `<details><summary>Show answer</summary><p>...</p></details>`,
`<div data-widget="convert"></div>` (live base converter), `<div data-widget="practice"></div>` (practice generator).

## Choosing where a lesson sits
The `LAYOUT` list near the end of `content.js` controls each course, topic and lesson order. A lesson you add with write.html appears at the end of its course (or where you set Position) until you add its id to LAYOUT.
