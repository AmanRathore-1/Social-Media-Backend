import User from "../models/user.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

// =========================
// Signup
// =========================
export const Signup = asyncHandler(async (req, res) => {

    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        throw new ApiError(400, "Name, email and password are required");
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
        throw new ApiError(400, "User already exists");
    }

    // Password will be hashed automatically by pre-save hook
    const user = await User.create({
        name,
        email,
        password
    });

    const createdUser = await User.findById(user._id).select("-password");

    return res.status(201).json(
        new ApiResponse(
            201,
            createdUser,
            "User created successfully"
        )
    );

});

// =========================
// Login
// =========================
export const login = asyncHandler(async (req, res) => {

    const start = performance.now();

    const { email, password } = req.body;

    const t1 = performance.now();

    const user = await User.findOne({ email }).select("+password");

    const t2 = performance.now();

    const isPasswordMatch = await bcrypt.compare(password, user.password);

    const t3 = performance.now();

    const token = jwt.sign(
        { id: user._id },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN,
        }
    );

    const t4 = performance.now();

    const loggedInUser = user.toObject();
    delete loggedInUser.password;

    console.log({
        validation: (t1 - start).toFixed(2) + " ms",
        mongo: (t2 - t1).toFixed(2) + " ms",
        bcrypt: (t3 - t2).toFixed(2) + " ms",
        jwt: (t4 - t3).toFixed(2) + " ms",
        total: (t4 - start).toFixed(2) + " ms",
    });

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                token,
                user: loggedInUser,
            },
            "Login successful"
        )
    );
});