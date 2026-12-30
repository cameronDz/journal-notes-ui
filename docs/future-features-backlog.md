# Future features backlog

- [ ] Update the footer copyright year to 2027.
- [ ] Resolve all `@ts-expect-error` issues. Check each against
      [known bugs](./known-bugs.md), fix or document underlying bugs as
      appropriate, and update that list as fixes are made. Some suppressions
      cover intentionally invalid test inputs rather than known bugs; preserve
      the tests' intent when resolving them.
- [ ] Fix all linter errors and warnings across the project.
- [ ] Remove editor V1 (`editorSection`) and its exclusive routes and
      components. Check shared dependencies and existing links, including
      legacy clone links, before removing them.
- [ ] Use Playwright to explore the existing UI and come up with suggestions
      for improving it.
- [ ] Enable a list field's Add button as soon as its text field has text.
      `SimpleTextField` reports its value (`onUpdate`) only on blur, so the
      Add button in `listFieldV2` (and V1's `listField`) stays disabled until
      the text field loses focus.
