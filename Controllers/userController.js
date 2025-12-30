import User from "../models/user.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export function createUsers(req, res) {
    if (req.body.role=="admin") {
        if (req.user != null ) {
            if (req.user.role !== "admin") {
                res.status(403).json({ message: "Only admin can create another admin user" });
                return;

            }else{
               res.status(200).json({ message: "Admin user created successfully" });
               return;
            }
        }else{
            res.status(403).json({ message: "Login required to create admin user" });
            return;

        }
    } 

    const hashedPassword = bcrypt.hashSync(req.body.password, 10);
    const user = new User({
        email: req.body.email,
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        password: hashedPassword,
        role: req.body.role,
        
    });
    user.save().then(() => {
        res.json({ message: 'User created successfully' });
    }).catch((err) => {
        res.json({ message: 'Error creating user' });
    });
       }
       export function loginUsers(req, res) {
        if (!req || !res) {
            // Prevent running if req or res is not provided
            throw new Error("loginUsers must be called as an Express route handler with req and res.");
        }
        const email = req.body.email;
        const password = req.body.password;
        User.findOne({ email: email }).then((user) => {
            if (user == null) {
                return res.status(404).json({
                    message: "User not found"
                });
            } else {
                const isPasswordValid = bcrypt.compareSync(password, user.password);
                if (isPasswordValid) {
                    const token = jwt.sign(
                        {
                            email: user.email,
                            firstName: user.firstName,
                            lastName: user.lastName,
                            role: user.role,
                            img: user.img
                        },
                        "cbc-batch05-secret-key",
                    );
                    return res.status(200).json({
                        message: "Login successful",
                        token: token
                    });
                } else {
                    return res.status(401).json({
                        message: "Invalid password"
                    });
                }
            }
        });
        }
        export async function getLoginUserFromRequest(req) {
            const tokenString = req.headers["authorization"];
            if (!tokenString) return null;
            const token = tokenString.replace("Bearer ", "");
            try {
                const decoded = jwt.verify(token, "cbc-batch05-secret-key");
                // Optionally, fetch user from DB if you want fresh data
                return decoded;
            } catch (err) {
                return null;
            }
        }
        export async function isAdmin(req) {
            const user = await getLoginUserFromRequest(req);
            if (!user) {
                return false;
            }
            if (user.role !== "admin") {
                return false;
            }
            return true;
        }