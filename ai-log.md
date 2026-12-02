# AI Log
<!--
This file is your record of how you worked with AI (Gemini, ChatGPT, or Claude).
Using AI is allowed. Hiding it is not. This log shows your instructor that YOU
reviewed, understood, and made decisions about your code.

WHEN to add an entry:
- Every time you use AI to plan, write, explain, or debug a part of your app.
- Add the entry right after that step works, BEFORE you commit. Don't write it all at the end.

HOW to write an entry:
- Copy the template below and fill it in. Newest entry at the bottom.
- Write in your own words. Short is fine, but be specific.
- "What I changed or rejected" is the most important part. Even small changes count:
  renaming a class, fixing a bug the AI made, simplifying code, or saying no to a suggestion.
- If you used the AI's code exactly as given, write why it was okay and what you checked.

TEMPLATE (copy from here):

## Entry [#]: [Date]
- **User story:** [US# and short title]
- **What I asked:** [Your prompt, or a short summary of it]
- **What the AI suggested:** [1–2 sentences summarizing the AI's answer]
- **What I changed or rejected, and why:** [Your decisions in your own words]
- **How I tested it:** [Which acceptance criteria you checked, and whether each passed]
- **What I learned:** [One new thing you now understand]

EXAMPLE:

## Entry 3: Nov 20, 2026
- **User story:** US1: View today's menu
- **What I asked:** "Show me how to display my menu array as cards on app.html."
- **What the AI suggested:** A forEach loop that builds the cards with innerHTML.
- **What I changed or rejected, and why:** Renamed `.item-card` to `.menu-card` to match
  my CSS. The AI forgot the empty menu case, so I asked for a hint and added a
  "No dishes today yet" message myself.
- **How I tested it:** AC1.1 passed (cards show name, photo, price). AC1.3 passed
  after my fix (empty message shows).
- **What I learned:** forEach runs the same code once for every item in an array.

Minimum of 5 meaningful AI logs.
-->

## Entry 1: November 21, 2026

- **User story:** As a student, I want to browse, search, and filter available campus offices, so that I can quickly find the specific office I need to visit. 

- **What I asked:** A step-by-step plan for US1, Step 1 code for `index.html`, and beginner JS explanations.

- **What the AI suggested:** A 4-step plan for US1, a `<main>` layout with search/filter, office list, and `<dialog>`, and explanations of JS concepts.

- **What I changed or rejected, and why:** Kept my own `<head>`, `<div class="app">`, and styled `.topbar` with a `Q` logo and `?` button; didn't add the `<main>`/search/dialog block yet because I wanted my topbar structure first.

- **How I tested it:** Opened `index.html` in Live Preview, checked that the topbar layout, `Q` logo, and navigation links rendered properly, and resized the window to check mobile responsiveness.

- **What I learned:** JavaScript needs element selectors, data arrays, rendering functions, event listeners, and dialog controls to make the page interactive.

## Entry 2: December 1, 2026
- **User Story:** As a student, I want to view the current queue status of a selected office, so that I know how many people are ahead of me and how long I will have to wait.

- **What I asked:** Asked for a step-by-step plan (with no code yet) for US2: viewing a selected campus office's current queue status (AC2.1: number currently being served, AC2.2: total people waiting).

- **What the AI suggested:** A 4-step plan: (1) build the HTML dropdown and status display with accessible labels, (2) style it for mobile screens, (3) store office queue data in a JavaScript array or localStorage, and (4) connect the dropdown to update the numbers on screen.

- **What I changed or rejected, and why:** I make the suggestion possible depending on what I can do.

- **How I tested it:** Opened `app.html` in Live Preview, selected different campus offices, and verified that each office card displayed its currently serving number, people waiting, and estimated wait time.

- **What I learned:** Extra Bracket can damage your code.

## Entry 3: December 1, 2026
- **User Story:** As a student, I want to request and receive a virtual queue number after submitting my required details, so that I can hold my spot in line without physically standing in a crowd. 

- **What I asked:** Asked for the Step 1 code and file location for US3 (requesting and receiving a virtual queue number via a modal form).

- **What the AI suggested:** Adding a "Get Queue Number" trigger button, a hidden ticket display box, and a native HTML `<dialog>` modal containing a `<form>` with required inputs for Full Name and Student ID inside `index.html`.

- **What I changed or rejected, and why:** Instead of "get queue number" I applied join queue and instead of full name they just need to put their ID numbers.

- **How I tested it:** Opened `app.html` in Live Preview, tested submitting an empty form to verify browser validation, and entered my own Student ID number to confirm a virtual queue ticket was generated.

- **What I learned:** I learned that adding required to <input> tags makes the browser check for empty fields automatically before submitting.

## Entry 4: December 2, 2026
- **User Story:**  As a student, I want to see the ticket number currently being served alongside the next numbers in line, so that I can track how fast the queue is moving.

- **What I asked:** Shared `admin-login.html` and asked for a review of the administrator login page HTML and accessibility.

- **What the AI suggested:** Add `aria-live="polite"` to `#login-message` so screen readers announce login errors, add `aria-hidden="true"` to decorative `Q` icons, and verify exact filename casing for GitHub Pages.

- **What I changed or rejected, and why:** I kept a separate `admin-login.html` page using `sessionStorage` authentication so only authorized staff can advance the queue that students track on the main app.

- **How I tested it:** Opened `admin-login.html` in Live Preview, tested signing in with wrong credentials to check the error message, and tested signing in with `admin` / `admin123` to verify it redirects to `admin.html`.

- **What I learned:** I learned that status and error message paragraphs need `aria-live="polite"` so screen readers announce changes made by JavaScript.

## Entry 5: December 2, 2026
- **User Story:** As a student, I want my active virtual ticket to stay saved even if I refresh or reopen the browser, so that I do not lose my queue number.

- **What I asked:** Shared `script.js` and asked for a review of the office search/filter logic, ticket generation form, `sessionStorag

- **What the AI suggested:** Clear `formMessage.textContent` when switching from a paused office to an active office, add a `window.focus` listener alongside `storage` for reliable live updates, and hide decorative arrows from screen readers.

- **What I changed or rejected, and why:** I used `sessionStorage` combined with `localStorage` in `restoreTicket()` so a student's active ticket stays saved across refreshes (US2) and can be cancelled anytime via `clearTicketButton` (US3).

- **How I tested it:** Opened `app.html` in Live Preview, generated a virtual queue ticket with my Student ID, refreshed the browser (`F5`) to confirm my ticket stayed saved, and tested cancelling it to verify the waiting count updated.

- **What I learned:** I learned how combining `sessionStorage`, `localStorage`, and the `storage` event lets the queue status and active ticket update live without reloading the page.
