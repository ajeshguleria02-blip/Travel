import type { Request, Response } from "express";
import { auth } from "../lib/utils/auth.js";

export const handleSignIn = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email, password } = req.body as {
            email?: string;
            password?: string;
        };

        if (!email || !password) {
            res.status(400).json({
                success: false,
                message: "Email and password are required.",
            });
            return;
        }

        const result = await auth.api.signInEmail({
            body: { email, password },
        });

        res.status(200).json({
            success: true,
            message: "Signed in successfully.",
            data: {
                token: result.token,
                user: {
                    id: result.user.id,
                    name: result.user.name,
                    email: result.user.email,
                    createdAt: result.user.createdAt,
                },
            },
        });
    } catch (error: unknown) {
        const message =
            error instanceof Error ? error.message : "Sign-in failed.";
        console.log(error)


        res.status(401).json({
            success: false,
            message: "Invalid email or password.",
            ...(process.env.NODE_ENV === "development" && { debug: message }),
        });
    }
}

export const handleRegister = async (req: Request, res: Response): Promise<void> => {
    try {
        const { name, email, password } = req.body as {
            name?: string;
            email?: string;
            password?: string;
        };

        // Validation
        if (!name || !email || !password) {
            res.status(400).json({
                success: false,
                message: "All fields are required: name, email, password.",
            });
            return;
        }

        if (password.length < 8) {
            res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters long.",
            });
            return;
        }

        const result = await auth.api.signUpEmail({
            body: { name, email, password },
        });

        res.status(201).json({
            success: true,
            message: "Account created successfully.",
            data: {
                token: result.token,
                user: {
                    id: result.user.id,
                    name: result.user.name,
                    email: result.user.email,
                    createdAt: result.user.createdAt,
                },
            },
        });
    } catch (error: unknown) {
        const message =
            error instanceof Error ? error.message : "Registration failed.";

        // Handle duplicate email
        if (message.toLowerCase().includes("already exists") || message.toLowerCase().includes("duplicate")) {
            res.status(409).json({ success: false, message: "An account with this email already exists." });
            return;
        }

        console.log(error)

        res.status(400).json({ success: false, message });
    }
}

export const handleMe = (req: Request, res: Response): void => {
    res.status(200).json({
        success: true,
        data: {
            user: req.user,
        },
    });
}

export const handleSignout = async (req: Request, res: Response): Promise<void> => {
    try {
        const headers = new Headers();
        for (const [key, value] of Object.entries(req.headers)) {
            if (typeof value === "string") headers.set(key, value);
            else if (Array.isArray(value)) headers.set(key, value.join(", "));
        }

        await auth.api.signOut({ headers });

        res.status(200).json({
            success: true,
            message: "Signed out successfully.",
        });
    } catch {
        res.status(500).json({
            success: false,
            message: "Sign-out failed. Please try again.",
        });
    }
}