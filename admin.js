document.addEventListener("DOMContentLoaded", () => {

    const LOGIN_KEY = "queueless-admin-session";

// ADMIN LOGIN
    const loginForm = document.getElementById("admin-login-form");

    if (loginForm) {

        if (sessionStorage.getItem(LOGIN_KEY) === "true") {
            window.location.href = "admin.html";
            return;
        }

        loginForm.addEventListener("submit", event => {
            event.preventDefault();

            const username =
                document.getElementById("admin-username").value.trim();

            const password =
                document.getElementById("admin-password").value;

            const message =
                document.getElementById("login-message");

            const correctUsername = "admin";
            const correctPassword = "admin123";

            if (
                username === correctUsername &&
                password === correctPassword
            ) {
                sessionStorage.setItem(LOGIN_KEY, "true");
                window.location.href = "admin.html";
            } else {
                message.textContent =
                    "Incorrect username or password.";

                message.className = "form-message";

                document.getElementById("admin-password").value = "";
            }
        });

        return;
    }


// ADMIN DASHBOARD
    const adminPage = document.querySelector(".admin-page");

    if (!adminPage) return;

    if (sessionStorage.getItem(LOGIN_KEY) !== "true") {
        window.location.replace("admin-login.html");
        return;
    }

    const queue = window.QueueData;

    if (!queue) {
        console.error("queue-data.js was not loaded.");
        return;
    }


// HTML ELEMENTS
    const officeSelect = document.getElementById("admin-office-select");

    const servingDisplay = document.getElementById("admin-serving");
    const waitingDisplay = document.getElementById("admin-waiting");
    const waitTimeDisplay = document.getElementById("admin-wait-time");
    const walkinsDisplay = document.getElementById("admin-walkins");
    const servingStatus = document.getElementById("admin-serving-status");

    const ticketList = document.getElementById("admin-ticket-list");
    const historyList = document.getElementById("admin-history-list");

    const message = document.getElementById("admin-message");
    const queueStatus = document.getElementById("admin-queue-status");

    const nextButton = document.getElementById("next-customer");
    const skipButton = document.getElementById("skip-customer");
    const pauseButton = document.getElementById("pause-queue");
    const logoutButton = document.getElementById("admin-logout");

// New walk-in elements.
    const addWalkinButton = document.getElementById("add-walkin");
    const walkinMessage = document.getElementById("admin-walkin-message");


// Check required dashboard elements.
    if (!historyList || !ticketList || !officeSelect) {
        console.error("Some dashboard elements were not found.");
        return;
    }


// GET SELECTED OFFICE
    function getSelectedOfficeKey() {
        return officeSelect.value;
    }

    function getSelectedOffice() {
        return queue.getOffice(getSelectedOfficeKey());
    }


// SHOW ADMIN MESSAGE
    function showAdminMessage(text, type = "normal") {
        message.textContent = text;
        message.className = "admin-message";

        if (type === "success") {
            message.classList.add("success");
        }

        if (type === "error") {
            message.classList.add("error");
        }
    }


// SHOW WALK-IN MESSAGE
    function showWalkinMessage(text, type = "normal") {
        if (!walkinMessage) return;

        walkinMessage.textContent = text;
        walkinMessage.className = "admin-message";

        if (type === "success") {
            walkinMessage.classList.add("success");
        }

        if (type === "error") {
            walkinMessage.classList.add("error");
        }
    }

// CREATE TABLE CELL
    function createCell(value) {
        const cell = document.createElement("td");
        cell.textContent = value;

        return cell;
    }


// CREATE STATUS BADGE
    function createStatusBadge(status) {
        const badge = document.createElement("span");

        badge.className = `ticket-status ${status}`;
        badge.textContent = status.replace("-", " ");

        return badge;
    }

// DISPLAY CUSTOMER LIST
    function renderTicketList(officeKey, office) {

        ticketList.replaceChildren();

        const rows = [];

// Add the currently serving sample walk-in.
        if (office.servingWalkIn) {
            rows.push({
                number: queue.formatNumber(
                    office.prefix,
                    office.serving
                ),
                studentId: "—",
                type: "Sample Walk-in",
                status: "serving"
            });
        }

// Add the remaining sample walk-ins.
        for (let i = 1; i <= office.walkInRemaining; i++) {
            rows.push({
                number: queue.formatNumber(
                    office.prefix,
                    office.serving + i
                ),
                studentId: "—",
                type: "Sample Walk-in",
                status: "waiting"
            });
        }

// Add student and newly created walk-in tickets.
        const tickets = queue.getTickets(officeKey);

        tickets.forEach(ticket => {

            if (
                ticket.status === "waiting" ||
                ticket.status === "serving"
            ) {

                const isWalkin =
                    ticket.customerType === "walk-in";

                rows.push({
                    number: ticket.number,
                    studentId: isWalkin ? "—" : ticket.studentId,
                    type: isWalkin ? "Walk-in Customer" : "Student Ticket",
                    status: ticket.status
                });
            }

        });

// Show a message if there are no customers.
        if (rows.length === 0) {

            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 4;
            cell.textContent = "No queue customers available.";

            row.appendChild(cell);
            ticketList.appendChild(row);

            return;
        }

// Display each customer.
        rows.forEach(item => {

            const row = document.createElement("tr");

            row.appendChild(createCell(item.number));
            row.appendChild(createCell(item.studentId));
            row.appendChild(createCell(item.type));

            const statusCell = document.createElement("td");

            statusCell.appendChild(
                createStatusBadge(item.status)
            );

            row.appendChild(statusCell);

            ticketList.appendChild(row);
        });
    }

// DISPLAY QUEUE HISTORY
    function renderQueueHistory(officeKey) {

        historyList.replaceChildren();

        const tickets = queue.getTickets(officeKey);

        const history = tickets.filter(ticket =>
            ["done", "skipped", "cancelled"].includes(ticket.status)
        );

// Sort newest history first.
        history.sort((a, b) => {
            const dateA = new Date(
                a.skippedAt || a.completedAt ||
                a.cancelledAt || a.createdAt
            );

            const dateB = new Date(
                b.skippedAt || b.completedAt ||
                b.cancelledAt || b.createdAt
            );

            return dateB - dateA;
        });

        if (history.length === 0) {

            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 4;
            cell.textContent = "No history available for this office.";

            row.appendChild(cell);
            historyList.appendChild(row);

            return;
        }

        history.forEach(ticket => {

            const row = document.createElement("tr");

            const actionDate =
                ticket.skippedAt ||
                ticket.completedAt ||
                ticket.cancelledAt ||
                ticket.createdAt;

            row.appendChild(createCell(ticket.number));

            row.appendChild(
                createCell(
                    ticket.customerType === "walk-in"
                        ? "Walk-in Customer"
                        : ticket.studentId
                )
            );

            const statusCell = document.createElement("td");

            statusCell.appendChild(
                createStatusBadge(ticket.status)
            );

            row.appendChild(statusCell);

            row.appendChild(
                createCell(
                    actionDate
                        ? new Date(actionDate).toLocaleString()
                        : "—"
                )
            );

            historyList.appendChild(row);
        });
    }

// UPDATE DASHBOARD INFORMATION
    function updateDashboard() {

        const officeKey = getSelectedOfficeKey();
        const office = getSelectedOffice();

        if (!office) return;

        const currentTicket = queue.getServingTicket(officeKey);

// Default when nobody is being served.
        let servingNumber =
            queue.formatNumber(office.prefix, 0);

        if (currentTicket) {
            servingNumber = currentTicket.number;
        } else if (office.servingWalkIn) {
            servingNumber = queue.formatNumber(
                office.prefix,
                office.serving
            );
        }

        const estimatedWait = Math.ceil(
            office.waiting * office.minutes
        );

        servingDisplay.textContent = servingNumber;

        waitingDisplay.textContent =
            String(office.waiting).padStart(2, "0");

        waitTimeDisplay.textContent =
            `${estimatedWait} min`;

        walkinsDisplay.textContent =
            String(office.walkInRemaining).padStart(2, "0");

        if (currentTicket) {
            servingStatus.textContent =
                `${currentTicket.number} is serving`;
        } else if (office.servingWalkIn) {
            servingStatus.textContent =
                "Sample walk-in is serving";
        } else {
            servingStatus.textContent =
                "No customer is being served";
        }

        queueStatus.textContent =
            office.paused ? "Queue Paused" : "Queue Active";

        queueStatus.classList.toggle("paused", office.paused);

        pauseButton.textContent =
            office.paused ? "Resume Queue" : "Pause Queue";

        renderTicketList(officeKey, office);
        renderQueueHistory(officeKey);
    }

// ADD WALK-IN CUSTOMER BUTTON
    if (addWalkinButton) {

        addWalkinButton.addEventListener("click", () => {

            const officeKey = getSelectedOfficeKey();

// Add a new walk-in to the selected office.
            const result = queue.addWalkIn(officeKey);

            // Update the dashboard after adding.
            queue.refresh();
            updateDashboard();

            if (result.success) {
                showWalkinMessage(result.message, "success");
            } else {
                showWalkinMessage(result.message, "error");
            }
        });
    }


// NEXT CUSTOMER BUTTON
    nextButton.addEventListener("click", () => {

        const result = queue.advanceOffice(getSelectedOfficeKey());

        updateDashboard();

        if (result.success) {
            showAdminMessage(result.message, "success");
        } else {
            showAdminMessage(result.message, "error");
        }
    });


// SKIP CUSTOMER BUTTON
     skipButton.addEventListener("click", () => {

        const result = queue.skipCurrent(getSelectedOfficeKey());

        updateDashboard();

        if (result.success) {
            showAdminMessage(result.message, "success");
        } else {
            showAdminMessage(result.message, "error");
        }
    });


// PAUSE / RESUME QUEUE BUTTON
    pauseButton.addEventListener("click", () => {

        const officeKey = getSelectedOfficeKey();
        const office = getSelectedOffice();

        const newPausedState = !office.paused;

        queue.setPaused(officeKey, newPausedState);

        updateDashboard();

        if (newPausedState) {
            showAdminMessage(
                "The office queue has been paused.",
                "success"
            );
        } else {
            showAdminMessage(
                "The office queue has been resumed.",
                "success"
            );
        }
    });

// CHANGE OFFICE
    officeSelect.addEventListener("change", () => {

        updateDashboard();

        showAdminMessage(
            "Office selected. Queue information updated."
        );

        showWalkinMessage(
            "Selected office updated."
        );
    });


// LOG OUT BUTTON
   logoutButton.addEventListener("click", () => {

        sessionStorage.removeItem(LOGIN_KEY);

        window.location.href = "admin-login.html";
    });

// LIVE QUEUE UPDATES
    window.addEventListener("focus", () => {
        queue.refresh();
        updateDashboard();
    });

    window.addEventListener("storage", event => {

        if (event.key === queue.STORAGE_KEY) {
            queue.refresh();
            updateDashboard();

            showAdminMessage(
                "Queue information has been updated."
            );
        }
    });

// INITIALIZE DASHBOARD
    queue.refresh();
    updateDashboard();

});
