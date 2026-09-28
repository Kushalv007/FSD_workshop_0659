const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;
const dataFile = path.join(__dirname, "requests.json");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function readRequests() {
    try {
        const data = fs.readFileSync(dataFile, "utf8");
        return JSON.parse(data);
    } catch (error) {
        return [];
    }
}

function writeRequests(requests) {
    fs.writeFileSync(dataFile, JSON.stringify(requests, null, 2));
}

app.get("/api/requests", (req, res) => {
    res.json(readRequests());
});

app.get("/api/requests/:id", (req, res) => {
    const requests = readRequests();
    const id = Number(req.params.id);
    const request = requests.find(item => item.id === id);

    if (!request) {
        return res.status(404).json({ message: "Request not found" });
    }

    res.json(request);
});

app.post("/api/requests", (req, res) => {
    const requests = readRequests();
    const { studentName, email, category, description, priority } = req.body;

    if (!studentName || !email || !category || !description || !priority) {
        return res.status(400).json({ message: "All fields are required" });
    }

    const newRequest = {
        id: Date.now(),
        studentName,
        email,
        category,
        description,
        priority
    };

    requests.push(newRequest);
    writeRequests(requests);
    res.status(201).json(newRequest);
});

app.put("/api/requests/:id", (req, res) => {
    const requests = readRequests();
    const id = Number(req.params.id);
    const index = requests.findIndex(item => item.id === id);

    if (index === -1) {
        return res.status(404).json({ message: "Request not found" });
    }

    const { studentName, email, category, description, priority } = req.body;

    if (!studentName || !email || !category || !description || !priority) {
        return res.status(400).json({ message: "All fields are required" });
    }

    requests[index] = {
        id: requests[index].id,
        studentName,
        email,
        category,
        description,
        priority
    };

    writeRequests(requests);
    res.json(requests[index]);
});

app.delete("/api/requests/:id", (req, res) => {
    const requests = readRequests();
    const id = Number(req.params.id);
    const newRequests = requests.filter(item => item.id !== id);

    if (newRequests.length === requests.length) {
        return res.status(404).json({ message: "Request not found" });
    }

    writeRequests(newRequests);
    res.json({ message: "Request deleted successfully" });
});

app.listen(PORT, () => {
    console.log(`Campus Help Desk running at http://localhost:${PORT}`);
});
