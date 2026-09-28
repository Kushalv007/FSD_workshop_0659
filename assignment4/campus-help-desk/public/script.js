const requestForm = document.getElementById("requestForm");
const studentNameInput = document.getElementById("studentName");
const emailInput = document.getElementById("email");
const categoryInput = document.getElementById("category");
const descriptionInput = document.getElementById("description");
const priorityInput = document.getElementById("priority");
const requestsContainer = document.getElementById("requestsContainer");
const formTitle = document.getElementById("formTitle");
const submitButton = document.getElementById("submitButton");
const cancelButton = document.getElementById("cancelButton");

let editingId = null;

async function getRequests() {
    try {
        const response = await fetch("/api/requests");
        const requests = await response.json();
        displayRequests(requests);
    } catch (error) {
        console.error(error);
        requestsContainer.innerHTML = "<p>Unable to load requests.</p>";
    }
}

function displayRequests(requests) {
    if (requests.length === 0) {
        requestsContainer.innerHTML = "<p>No requests submitted yet.</p>";
        return;
    }

    requestsContainer.innerHTML = requests.map(request => `
        <div class="request-card">
            <h3>${escapeHtml(request.category)}</h3>
            <p><strong>Student:</strong> ${escapeHtml(request.studentName)}</p>
            <p><strong>Email:</strong> ${escapeHtml(request.email)}</p>
            <p><strong>Description:</strong> ${escapeHtml(request.description)}</p>
            <p><strong>Priority:</strong>
                <span class="priority ${escapeHtml(request.priority)}">
                    ${escapeHtml(request.priority)}
                </span>
            </p>
            <div class="actions">
                <button class="edit-button" onclick="editRequest(${request.id})">Edit</button>
                <button class="delete-button" onclick="deleteRequest(${request.id})">Delete</button>
            </div>
        </div>
    `).join("");
}

requestForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const requestData = {
        studentName: studentNameInput.value.trim(),
        email: emailInput.value.trim(),
        category: categoryInput.value,
        description: descriptionInput.value.trim(),
        priority: priorityInput.value
    };

    try {
        const url = editingId !== null
            ? `/api/requests/${editingId}`
            : "/api/requests";

        const method = editingId !== null ? "PUT" : "POST";

        const response = await fetch(url, {
            method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(requestData)
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.message || "Something went wrong");
            return;
        }

        alert(editingId !== null
            ? "Request updated successfully!"
            : "Request submitted successfully!"
        );

        resetForm();
        getRequests();
    } catch (error) {
        console.error(error);
        alert("Server error");
    }
});

async function editRequest(id) {
    try {
        const response = await fetch(`/api/requests/${id}`);
        const request = await response.json();

        if (!response.ok) {
            alert(request.message);
            return;
        }

        studentNameInput.value = request.studentName;
        emailInput.value = request.email;
        categoryInput.value = request.category;
        descriptionInput.value = request.description;
        priorityInput.value = request.priority;

        editingId = id;
        formTitle.textContent = "Update Request";
        submitButton.textContent = "Update Request";
        cancelButton.style.display = "inline-block";

        window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
        console.error(error);
        alert("Unable to load request");
    }
}

async function deleteRequest(id) {
    if (!confirm("Are you sure you want to delete this request?")) {
        return;
    }

    try {
        const response = await fetch(`/api/requests/${id}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.message);
            return;
        }

        alert("Request deleted successfully!");
        getRequests();
    } catch (error) {
        console.error(error);
        alert("Unable to delete request");
    }
}

function resetForm() {
    requestForm.reset();
    editingId = null;
    formTitle.textContent = "Submit a Request";
    submitButton.textContent = "Submit Request";
    cancelButton.style.display = "none";
}

cancelButton.addEventListener("click", resetForm);

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

getRequests();
