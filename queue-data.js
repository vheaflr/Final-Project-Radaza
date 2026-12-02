//QUEUELESS CAMPUS - SHARED QUEUE DATA
(function () {
    "use strict";

    const STORAGE_KEY = "queueless-campus-data-v3";

//OFFICE INFORMATION
    const DEFAULT_OFFICES = {
        registrar: {
            name: "Registrar's Office",
            prefix: "R",
            serving: 24,
            initialWaiting: 8,
            minutes: 3
        },

        cashier: {
            name: "Cashier's Office",
            prefix: "C",
            serving: 12,
            initialWaiting: 4,
            minutes: 2.5
        },

        clinic: {
            name: "Campus Clinic",
            prefix: "CL",
            serving: 6,
            initialWaiting: 3,
            minutes: 3
        },

        guidance: {
            name: "Guidance and Counselling",
            prefix: "G",
            serving: 8,
            initialWaiting: 2,
            minutes: 3
        },

        atao: {
            name: "ATAO",
            prefix: "A",
            serving: 12,
            initialWaiting: 4,
            minutes: 3
        },

        sasafao: {
            name: "SASAFAO",
            prefix: "S",
            serving: 6,
            initialWaiting: 3,
            minutes: 3
        },

        sasdd: {
            name: "SASDD Office",
            prefix: "SD",
            serving: 1,
            initialWaiting: 10,
            minutes: 3
        }
    };

//CREATE DEAFAULT DATA
    function createDefaultState() {
        const offices = {};
        const nextNumbers = {};

        Object.keys(DEFAULT_OFFICES).forEach(key => {
            const item = DEFAULT_OFFICES[key];

            offices[key] = {
                name: item.name,
                prefix: item.prefix,
                serving: item.serving,
                waiting: item.initialWaiting,
                walkInRemaining: item.initialWaiting,
                servingWalkIn: false,
                minutes: item.minutes,
                paused: false
            };

            nextNumbers[key] =
                item.serving + item.initialWaiting + 1;
        });

        return {
            version: 3,
            offices,
            tickets: [],
            nextNumbers
        };
    }

// QUEUE NUMBER FUNCTIONS
    function getNumericNumber(number) {
        const match = String(number).match(/(\d+)$/);

        return match ? Number(match[1]) : 0;
    }

    function formatNumber(prefix, number) {
        return `${prefix}-${String(number).padStart(3, "0")}`;
    }

    function sortByCreation(a, b) {
        return new Date(a.createdAt) - new Date(b.createdAt);
    }

// LOAD SAVED QUEUE DATA
    function readState() {
        try {
            const saved = JSON.parse(
                localStorage.getItem(STORAGE_KEY)
            );

            if (!saved || typeof saved !== "object") {
                return createDefaultState();
            }

            const state = createDefaultState();

// Restore saved student tickets.
            if (Array.isArray(saved.tickets)) {
                state.tickets = saved.tickets.map(ticket => ({
                    ...ticket,
                    studentId: String(ticket.studentId || ""),
                    officeKey: ticket.officeKey || ticket.office,
                    status:
                        ticket.status === "active"
                            ? "waiting"
                            : ticket.status || "waiting"
                }));
            }

// Restore saved office information.
            Object.keys(state.offices).forEach(key => {
                const office = state.offices[key];
                const savedOffice = saved.offices?.[key];

                if (!savedOffice) return;

                const serving = Number(savedOffice.serving);
                const minutes = Number(savedOffice.minutes);

                if (Number.isInteger(serving) && serving >= 0) {
                    office.serving = serving;
                }

                if (Number.isFinite(minutes) && minutes > 0) {
                    office.minutes = minutes;
                }

                office.paused = Boolean(savedOffice.paused);

                office.servingWalkIn = Boolean(
                    savedOffice.servingWalkIn
                );

                const waitingTickets = state.tickets.filter(ticket =>
                    ticket.officeKey === key &&
                    ticket.status === "waiting"
                ).length;

                if (Number.isInteger(savedOffice.walkInRemaining)) {
                    office.walkInRemaining = Math.max(
                        0,
                        savedOffice.walkInRemaining
                    );
                } else {

// Support older saved queue information.
                    const oldWaiting = Number(savedOffice.waiting);

                    office.walkInRemaining = Math.max(
                        0,
                        (Number.isInteger(oldWaiting) ? oldWaiting : 0) -
                        waitingTickets
                    );
                }

                office.waiting =
                    office.walkInRemaining + waitingTickets;
            });

// Restore the next available ticket number.
            Object.keys(state.offices).forEach(key => {
                const office = state.offices[key];

                const activeNumbers = state.tickets
                    .filter(ticket =>
                        ticket.officeKey === key &&
                        ["waiting", "serving"].includes(ticket.status)
                    )
                    .map(ticket => getNumericNumber(ticket.number));

                const highestTicket = activeNumbers.length
                    ? Math.max(...activeNumbers)
                    : 0;

                const calculatedNext =
                    office.serving + office.walkInRemaining + 1;

                const oldNext = Number(saved.nextNumbers?.[key]);

                state.nextNumbers[key] = Math.max(
                    calculatedNext,
                    highestTicket + 1,
                    Number.isInteger(oldNext) ? oldNext : 1
                );
            });

            recalculate(state);

            return state;

        } catch (error) {
            console.error("Unable to read queue data:", error);
            return createDefaultState();
        }
    }

// SAVE QUEUE DATA
    let state = readState();

    function save() {
        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(state)
            );
        } catch (error) {
            console.error("Unable to save queue data:", error);
        }
    }

// GET QUEUE INFORMATION
    function refresh() {
        state = readState();
        return state;
    }

    function getState() {
        return state;
    }

    function getOffice(key) {
        return state.offices[key] || null;
    }

    function getTickets(key) {
        return state.tickets
            .filter(ticket => !key || ticket.officeKey === key)
            .sort(sortByCreation);
    }

    function getWaitingTickets(officeKey) {
        return state.tickets
            .filter(ticket =>
                ticket.officeKey === officeKey &&
                ticket.status === "waiting"
            )
            .sort(sortByCreation);
    }

    function getServingTicket(officeKey) {
        return state.tickets.find(ticket =>
            ticket.officeKey === officeKey &&
            ticket.status === "serving"
        ) || null;
    }

// UPDATE WAITING COUNTS
    function recalculate(targetState = state) {
        Object.keys(targetState.offices).forEach(key => {
            const office = targetState.offices[key];

            const waitingTickets = targetState.tickets
                .filter(ticket =>
                    ticket.officeKey === key &&
                    ticket.status === "waiting"
                )
                .sort(sortByCreation);

            office.waiting =
                office.walkInRemaining + waitingTickets.length;

            waitingTickets.forEach((ticket, index) => {
                ticket.peopleAhead =
                    office.walkInRemaining + index;

                ticket.estimatedWait = Math.ceil(
                    ticket.peopleAhead * office.minutes
                );
            });
        });
    }

// GENERATE STUDENT QUEUE TICKET
    function addTicket(studentId, officeKey) {
        studentId = String(studentId || "").trim();

        const office = getOffice(officeKey);

        if (!office) {
            return {
                success: false,
                message: "Please select a valid office."
            };
        }

        if (!studentId) {
            return {
                success: false,
                message: "Please enter your student ID."
            };
        }

        if (office.paused) {
            return {
                success: false,
                message: "This office queue is temporarily paused."
            };
        }

// Check if the student already has an active ticket.
        const duplicate = state.tickets.find(ticket =>
            ticket.studentId.toLowerCase() === studentId.toLowerCase() &&
            ticket.officeKey === officeKey &&
            ["waiting", "serving"].includes(ticket.status)
        );

        if (duplicate) {
            return {
                success: false,
                message: "You already have an active ticket for this office.",
                ticket: duplicate
            };
        }

        const number = formatNumber(
            office.prefix,
            state.nextNumbers[officeKey]
        );

        const ticket = {
            id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
            studentId,
            officeKey,
            officeName: office.name,
            number,
            peopleAhead: office.waiting,
            estimatedWait: Math.ceil(
                office.waiting * office.minutes
            ),
            status: "waiting",
            createdAt: new Date().toISOString()
        };

        state.tickets.push(ticket);
        state.nextNumbers[officeKey]++;

        recalculate();
        save();

        return {
            success: true,
            ticket
        };
    }

// ADD WALK-IN CUSTOMER
    function addWalkIn(officeKey) {
        const office = getOffice(officeKey);

        if (!office) {
            return {
                success: false,
                message: "Please select a valid office."
            };
        }

        if (office.paused) {
            return {
                success: false,
                message: "This office queue is temporarily paused."
            };
        }

 // Generate a new queue number.
        const number = formatNumber(
            office.prefix,
            state.nextNumbers[officeKey]
        );

// Create a walk-in ticket.
        const ticket = {
            id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
            studentId: "WALK-IN",
            customerType: "walk-in",
            officeKey,
            officeName: office.name,
            number,
            peopleAhead: office.waiting,
            estimatedWait: Math.ceil(
                office.waiting * office.minutes
            ),
            status: "waiting",
            createdAt: new Date().toISOString()
        };

        state.tickets.push(ticket);

// Prepare the next available number.
        state.nextNumbers[officeKey]++;

        recalculate();
        save();

        return {
            success: true,
            message: `Walk-in ticket ${number} has been added.`,
            ticket
        };
    }

// CANCEL STUDENT TICKET
    function cancelTicket(ticketId) {
        const ticket = state.tickets.find(item =>
            item.id === ticketId
        );

        if (!ticket || ticket.status !== "waiting") {
            return {
                success: false,
                message: "This ticket cannot be cancelled."
            };
        }

        ticket.status = "cancelled";
        ticket.cancelledAt = new Date().toISOString();

        recalculate();
        save();

        return {
            success: true
        };
    }

// NEXT CUSTOMER
    function advanceOffice(officeKey) {
        const office = getOffice(officeKey);

        if (!office) {
            return {
                success: false,
                message: "Office not found."
            };
        }

        let completedCustomer = false;

 // Complete the current student ticket.
        const currentTicket = getServingTicket(officeKey);

        if (currentTicket) {
            currentTicket.status = "done";
            currentTicket.completedAt = new Date().toISOString();

            completedCustomer = true;
        }

// Complete the current sample walk-in.
        if (office.servingWalkIn) {
            office.servingWalkIn = false;
            completedCustomer = true;
        }

// Serve the next sample walk-in first.
        if (office.walkInRemaining > 0) {
            office.walkInRemaining--;
            office.serving++;
            office.servingWalkIn = true;

            recalculate();
            save();

            return {
                success: true,
                message:
                    `Sample walk-in ${formatNumber(
                        office.prefix,
                        office.serving
                    )} is now being served.`
            };
        }

// Serve the next student ticket.
        const nextTicket = getWaitingTickets(officeKey)[0];

        if (nextTicket) {
            nextTicket.status = "serving";
            nextTicket.servingAt = new Date().toISOString();

            office.serving = getNumericNumber(nextTicket.number);
            office.servingWalkIn = false;

            recalculate();
            save();

            return {
                success: true,
                message: `${nextTicket.number} is now being served.`,
                ticket: nextTicket
            };
        }

        recalculate();
        save();

        if (completedCustomer) {
            return {
                success: true,
                message: "The previous customer has been completed. No more customers are waiting."
            };
        }

        return {
            success: false,
            message: "There are no waiting customers in this office."
        };
    }

// SKIP CURRENT CUSTOMER
    function skipCurrent(officeKey) {
        const office = getOffice(officeKey);

        if (!office) {
            return {
                success: false,
                message: "Office not found."
            };
        }

        const currentTicket = getServingTicket(officeKey);
        const hasServingWalkIn = office.servingWalkIn;

// Do not skip if nobody is currently being served.
        if (!currentTicket && !hasServingWalkIn) {
            return {
                success: false,
                message: "There is no currently serving customer to skip."
            };
        }

// Mark the current student ticket as skipped.
        if (currentTicket) {
            currentTicket.status = "skipped";
            currentTicket.skippedAt = new Date().toISOString();
        }

        // Remove the current sample walk-in from service.
        if (hasServingWalkIn) {
            office.servingWalkIn = false;
        }

        recalculate();
        save();

// Move to the next customer.
        const result = advanceOffice(officeKey);

        if (!result.success) {
            return {
                success: true,
                message: "Customer skipped. No more customers are waiting."
            };
        }

        return {
            success: true,
            message: `Customer skipped. ${result.message}`
        };
    }

// PAUSE OR RESUME QUEUE
    function setPaused(officeKey, paused) {
        const office = getOffice(officeKey);

        if (!office) return false;

        office.paused = Boolean(paused);

        save();

        return true;
    }

// GET STUDENT QUEUE POSITION
    function getPosition(ticket) {
        if (!ticket) return null;

        if (ticket.status === "serving") {
            return 0;
        }

        if (ticket.status !== "waiting") {
            return null;
        }

        return Number(ticket.peopleAhead) + 1;
    }

// GET ESTIMATED WAITING TIME
    function getEstimatedWait(ticket) {
        if (!ticket || ticket.status === "serving") {
            return 0;
        }

        return Number(ticket.estimatedWait || 0);
    }

// RESET QUEUE DATA
    function resetAll() {
        state = createDefaultState();
        save();

        return state;
    }

// SHARE FUNCTIONS WITH OTHER FILES
    window.QueueData = {
    STORAGE_KEY,
    refresh,
    save,
    getState,
    getOffice,
    getTickets,
    getWaitingTickets,
    getServingTicket,
    addTicket,
    addWalkIn,
    cancelTicket,
    advanceOffice,
    skipCurrent,
    setPaused,
    getPosition,
    getEstimatedWait,
    formatNumber,
    resetAll,
    recalculate
};

    save();

})();