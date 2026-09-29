import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const app = express();

app.use(cors());
app.use(express.json());

const file = path.join(path.dirname(fileURLToPath(import.meta.url)), "signup.json");

// Read JSON file
function getUsers() {
    const data = fs.readFileSync(file, "utf-8");
    return JSON.parse(data);
}

// Save data to JSON file
function saveUsers(users) {
    fs.writeFileSync(file, JSON.stringify(users, null, 2));
}

function publicUser(user) {
    const { password, passwordHash, passwordSalt, ...safeUser } = user;
    return safeUser;
}

// GET all users
app.get("/user", (req, res) => {
    const users = getUsers();

    res.status(200).json(users.map(publicUser));
});

// GET one user
app.get("/user/:id", (req, res) => {
    const users = getUsers();

    const user = users.find((u) => u.id == req.params.id);

    if (!user) {
        return res.status(404).json({
            message: "User Not Found"
        });
    }

    res.status(200).json(publicUser(user));
});

// CREATE user
app.post("/create", (req, res) => {
    const users = getUsers();
    const { id, name, email, password, mobileNumber } = req.body;

    if (!id || !name || !email || !password || !mobileNumber) {
        return res.status(400).json({
            message: "ID, name, email, password, and mobile number are required"
        });
    }

    if (users.some((user) => String(user.id) === String(id))) {
        return res.status(409).json({
            message: "User ID already exists"
        });
    }

    const newUser = {
        id,
        name,
        email,
        mobileNumber,
        password
    };

    users.push(newUser);

    saveUsers(users);

    res.status(201).json({
        message: "User Created Successfully",
        user: publicUser(newUser)
    });
});

// LOGIN user
app.post("/login", (req, res) => {
    const { id, password } = req.body;

    if (!id || !password) {
        return res.status(400).json({
            message: "User ID and password are required"
        });
    }

    const user = getUsers().find((savedUser) => String(savedUser.id) === String(id));

    if (!user || user.password !== password) {
        return res.status(401).json({
            message: "Invalid user ID or password"
        });
    }

    res.status(200).json({
        message: "Login successful",
        user: publicUser(user)
    });
});

app.listen(4001, () => {
    console.log("Server is running on port 4001");
});