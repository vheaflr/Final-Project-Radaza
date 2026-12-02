document.addEventListener("DOMContentLoaded", () => {

    const queue = window.QueueData;

    if (!queue) {
        console.error("queue-data.js was not loaded.");
        return;
    }

//NAVIGATION
     const navLinks = document.querySelectorAll("[data-nav]");

    function updateActiveNavigation() {
        const isAppPage = document.querySelector(".app");
        const hash = window.location.hash;

        let activeNav = "home";

        if (isAppPage) {
            if (hash === "#my-queue") {
                activeNav = "my-queue";
            } else if (hash === "#help") {
                activeNav = "help";
            } else {
                activeNav = "offices";
            }
        }
        navLinks.forEach(link => {
            const active = link.dataset.nav === activeNav;

            link.classList.toggle("active", active);

            if (active) {
                link.setAttribute("aria-current", "page");
            } else {
                link.removeAttribute("aria-current");
            }
        });
    }
    updateActiveNavigation();
    window.addEventListener("hashchange", updateActiveNavigation);

//QUEUE FORM ELEMENTS
    const queueForm = document.getElementById("queue-form");
    const studentIdInput = document.getElementById("student-id");
    const selectedOffice = document.getElementById("selected-office");
    const joinQueueButton = document.getElementById("join-queue-button");
    const formMessage = document.getElementById("form-message");

    const ticketResult = document.getElementById("ticket-result");
    const ticketNumber = document.getElementById("ticket-number");
    const ticketOffice = document.getElementById("ticket-office");
    const ticketPosition = document.getElementById("ticket-position");
    const ticketWait = document.getElementById("ticket-wait");

    const clearTicketButton =
        document.getElementById("clear-ticket");

    const TICKET_STORAGE_KEY = "queueless-student-ticket";

    let currentTicketId = null;

//SHOW FORM MESSAGE
    function showMessage(message, type = "error") {
        if (!formMessage) return;

        formMessage.textContent = message;
        formMessage.className = "form-message";

        if (type === "success") {
            formMessage.classList.add("success");
        }
    }

// OFFICE QUEUE DISPLAY AND STATUS
    function updateQueueDisplay() {
        const state = queue.getState();

        Object.keys(state.offices).forEach(key => {
            const office = state.offices[key];

            const servingElement =
                document.getElementById(`serving-${key}`);

            const waitingElement =
                document.getElementById(`waiting-${key}`);

            const waitElement =
                document.getElementById(`wait-${key}`);

            const statusElement =
                document.getElementById(`status-${key}`);

            const estimatedWait = Math.ceil(
                office.waiting * office.minutes
            );

// Default display when nobody is being served.
            let servingNumber = `${office.prefix}-000`;

            const currentTicket = queue.getServingTicket(key);

            if (currentTicket) {
                servingNumber = currentTicket.number;
            } else if (office.servingWalkIn) {
                servingNumber = queue.formatNumber(
                    office.prefix,
                    office.serving
                );
            }

            if (servingElement) {
                servingElement.textContent = servingNumber;
            }

            if (waitingElement) {
                waitingElement.textContent =
                    String(office.waiting).padStart(2, "0");
            }

            if (waitElement) {
                waitElement.textContent =
                    `${estimatedWait} ${estimatedWait === 1 ? "minute" : "minutes"}`;
            }

            // Green circle = Active.
            // Red circle = Paused.
            if (statusElement) {
                statusElement.classList.toggle(
                    "paused",
                    office.paused
                );

                statusElement.setAttribute(
                    "aria-label",
                    office.paused ? "Queue paused" : "Queue active"
                );

                statusElement.setAttribute(
                    "title",
                    office.paused ? "Queue paused" : "Queue active"
                );
            }
        
// Update the View Queue link.
            const officeLink = document.querySelector(
                `[data-select-office="${key}"]`
            );

            if (officeLink) {
                if (office.paused) {
                    officeLink.classList.add("queue-disabled");
                    officeLink.setAttribute("aria-disabled", "true");
                    officeLink.textContent = "Queue Paused";
                } else {
                    officeLink.classList.remove("queue-disabled");
                    officeLink.removeAttribute("aria-disabled");
                    officeLink.innerHTML = 'View Queue <span>→</span>';
                }
            }

// Disable the office in the dropdown when paused.
            if (selectedOffice) {
                const option = selectedOffice.querySelector(
                    `option[value="${key}"]`
                );

                if (option) {
                    option.disabled = office.paused;
                }
            }
        });

        updateJoinButton();
    }

//CHECK SELECTED OFFICE STATUS
    function updateJoinButton() {
        if (!selectedOffice || !joinQueueButton) return;

        const officeKey = selectedOffice.value;

        if (!officeKey) {
            joinQueueButton.disabled = false;
            return;
        }

        const office = queue.getOffice(officeKey);

        if (office && office.paused) {
            joinQueueButton.disabled = true;
            showMessage("This office queue is temporarily paused.");
        } else {
            joinQueueButton.disabled = false;
        }
    }

    if (selectedOffice) {
        selectedOffice.addEventListener("change", updateJoinButton);
    }

//SEARCH AND FILTER OFFICES
     const searchInput = document.getElementById("office-search");
    const searchForm = document.getElementById("office-search-form");

    const officeCards = document.querySelectorAll(".office-card");
    const filterButtons = document.querySelectorAll("[data-filter]");

    let activeFilter = "all";

    function filterOffices() {
        const searchValue = searchInput
            ? searchInput.value.toLowerCase().trim()
            : "";

        officeCards.forEach(card => {
            const officeKey = card.dataset.office;
            const cardText = card.textContent.toLowerCase();

            const matchesFilter =
                activeFilter === "all" ||
                officeKey === activeFilter;

            const matchesSearch =
                cardText.includes(searchValue);

            card.hidden = !(matchesFilter && matchesSearch);
        });
    }

    if (searchForm) {
        searchForm.addEventListener("submit", event => {
            event.preventDefault();

            filterOffices();

            const officeSection = document.getElementById("offices");

            if (officeSection) {
                officeSection.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }
        });
    }

    if (searchInput) {
        searchInput.addEventListener("input", filterOffices);
    }

    filterButtons.forEach(button => {
        button.addEventListener("click", () => {
            activeFilter = button.dataset.filter;

            filterButtons.forEach(item => {
                item.classList.remove("active");
            });

            button.classList.add("active");

            filterOffices();
        });
    });

// VIEW QUEUE BUTTON
    const officeLinks =
        document.querySelectorAll("[data-select-office]");

    officeLinks.forEach(link => {
        link.addEventListener("click", event => {
            const officeKey = link.dataset.selectOffice;
            const office = queue.getOffice(officeKey);

            if (office && office.paused) {
                event.preventDefault();
                showMessage("This office queue is temporarily paused.");
                return;
            }

            if (selectedOffice) {
                selectedOffice.value = officeKey;
                updateJoinButton();
            }
        });
    });

//DISPLAY STUDENT TICKET
    function displayTicket(ticket, scroll = true) {
        if (!ticket || !ticketResult) return;

        currentTicketId = ticket.id;

        sessionStorage.setItem(TICKET_STORAGE_KEY, ticket.id);

        if (ticketNumber) {
            ticketNumber.textContent = ticket.number;
        }

        if (ticketOffice) {
            ticketOffice.textContent = ticket.officeName;
        }

        if (ticketPosition) {
            if (ticket.status === "serving") {
                ticketPosition.textContent = "Now Serving";
            } else {
                ticketPosition.textContent =
                    queue.getPosition(ticket);
            }
        }

        if (ticketWait) {
            if (ticket.status === "serving") {
                ticketWait.textContent = "Your turn is now!";
            } else {
                const wait = queue.getEstimatedWait(ticket);

                ticketWait.textContent =
                    `${wait} ${wait === 1 ? "minute" : "minutes"}`;
            }
        }

        ticketResult.hidden = false;

        if (clearTicketButton) {
            clearTicketButton.disabled =
                ticket.status !== "waiting";
        }

        if (scroll) {
            ticketResult.scrollIntoView({
                behavior: "smooth",
                block: "nearest"
            });
        }
    }

//GENERATE TICKET
    if (queueForm) {
        queueForm.addEventListener("submit", event => {
            event.preventDefault();

            const studentId = studentIdInput.value.trim();
            const officeKey = selectedOffice.value;

            if (!studentId) {
                showMessage("Please enter your student ID.");
                studentIdInput.focus();
                return;
            }

            if (!officeKey) {
                showMessage("Please select an office.");
                selectedOffice.focus();
                return;
            }

// Check whether the office is paused.
            const office = queue.getOffice(officeKey);

            if (office && office.paused) {
                showMessage("This office queue is temporarily paused.");
                updateQueueDisplay();
                return;
            }

            const result = queue.addTicket(studentId, officeKey);

            if (!result.success) {
                showMessage(result.message);

                if (result.ticket) {
                    displayTicket(result.ticket);
                }

                updateQueueDisplay();
                return;
            }

            updateQueueDisplay();

            showMessage(
                "Your queue ticket has been generated successfully!",
                "success"
            );

            displayTicket(result.ticket);

            studentIdInput.value = "";
        });
    }

// CLEAR / CANCEL QUEUE TICKET
    if (clearTicketButton) {
        clearTicketButton.addEventListener("click", () => {

            if (!currentTicketId) {
                showMessage("There is no ticket selected.");
                return;
            }

            const result = queue.cancelTicket(currentTicketId);

            if (!result.success) {
                showMessage(result.message);
                return;
            }

            currentTicketId = null;

            sessionStorage.removeItem(TICKET_STORAGE_KEY);

            if (ticketResult) {
                ticketResult.hidden = true;
            }

            updateQueueDisplay();

            showMessage(
                "Your ticket has been cancelled. The waiting count has been updated.",
                "success"
            );
        });
    }

//RESTORE THE STUDENTS OWN TICKET
    function restoreTicket() {
        const savedTicketId =
            sessionStorage.getItem(TICKET_STORAGE_KEY);

        if (!savedTicketId) {
            if (ticketResult) {
                ticketResult.hidden = true;
            }

            return;
        }

        const savedTicket = queue.getTickets().find(ticket =>
            ticket.id === savedTicketId
        );

        if (
            savedTicket &&
            (savedTicket.status === "waiting" ||
             savedTicket.status === "serving")
        ) {
            displayTicket(savedTicket, false);
        } else {
            sessionStorage.removeItem(TICKET_STORAGE_KEY);

            currentTicketId = null;

            if (ticketResult) {
                ticketResult.hidden = true;
            }
        }
    }

// UPDATE WHEN ADMIN CHANGES THE QUEUE
    function refreshStudentPage() {
        queue.refresh();

        updateQueueDisplay();

        if (currentTicketId) {
            const updatedTicket = queue.getTickets().find(ticket =>
                ticket.id === currentTicketId
            );

            if (
                updatedTicket &&
                (updatedTicket.status === "waiting" ||
                 updatedTicket.status === "serving")
            ) {
                displayTicket(updatedTicket, false);
            } else {
                currentTicketId = null;

                sessionStorage.removeItem(TICKET_STORAGE_KEY);

                if (ticketResult) {
                    ticketResult.hidden = true;
                }
            }
        }
    }

    window.addEventListener("storage", event => {
        if (event.key === queue.STORAGE_KEY) {
            refreshStudentPage();
        }
    });

// INITIALIZE WEBSITE

    queue.refresh();

    updateQueueDisplay();
    filterOffices();
    restoreTicket();

});