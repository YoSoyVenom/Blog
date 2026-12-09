const { findUserByEmail } = require("../services/userService");
const { createRefreshToken, deleteCurrentRefreshToken, findRefreshToken } = require("../services/refreshTokenService");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { ACCESS_SECRET_KEY, REFRESH_SECRET_KEY } = require("../config/jwt");
const { createUser } = require("../services/userService");
const { findUserById } = require("../services/userService");

async function loginController(req, res) {

    try {
        
        const { email, password } = req.body;

        const user = await findUserByEmail(email);

        if (!user) {
            return res.status(401).json({ message: "INVALID_CREDENTIALS" });
        }

        const isValidPassword = await bcrypt.compare(password, user.password_hash);

        if (!isValidPassword) {
            return res.status(401).json({ message: "INVALID_CREDENTIALS" });
        }

        // Generar JWT
        const payload = { id: user.user_id };

        const accessToken = jwt.sign(
            payload, 
            ACCESS_SECRET_KEY,
            {
                expiresIn: "15m",
            }
        );

        const refreshToken = jwt.sign(
            payload, 
            REFRESH_SECRET_KEY,
            {
                expiresIn: "7d",
            }
        );

        await createRefreshToken(user.user_id, refreshToken);

        const cookieOptions = {
            httpOnly: true,
            sameSite: "strict",
            secure: process.env.NODE_ENV === "production"
        };

        res.cookie("access_token", accessToken, {
            ...cookieOptions,
            maxAge: 1000 * 60 * 15
        });

        res.cookie("refresh_token", refreshToken, {
            ...cookieOptions,
            maxAge: 1000 * 60 * 60 * 24 * 7
        });

        return res.status(200).json({ message: "SUCCESSFUL_LOGIN" });

    } catch (error) {

        console.error(error);
        res.status(500).json({ message: "INTERNAL_SERVER_ERROR" });

    }
};

async function registerController(req, res) {

    const BCRYPT_ROUNDS = 12;

    try {
        const { username, email, password, bio } = req.body;

        const password_hash = await bcrypt.hash(password, BCRYPT_ROUNDS);

        const user_id = await createUser({
            username,
            email,
            password_hash,
            bio
        });

        // CREAR TOKENS Y COOKIES.

        const payload = {
            id: user_id
        };

        const accessToken = jwt.sign(
            payload,
            ACCESS_SECRET_KEY,
            {
                expiresIn: "15m"
            }
        );

        const refreshToken = jwt.sign(
            payload,
            REFRESH_SECRET_KEY,
            {
                expiresIn: "7d"
            }
        );

        await createRefreshToken(user_id, refreshToken);

        const cookieOptions = {
            httpOnly: true,
            sameSite: "strict",
            secure: process.env.NODE_ENV === "production"
        };

        res.cookie(
            "access_token", 
            accessToken, 
            {
                ...cookieOptions,
                maxAge: 1000 * 60 * 15
            }
        );

        res.cookie(
            "refresh_token", 
            refreshToken, 
            {
                ...cookieOptions,
                maxAge: 1000 * 60 * 60 * 24 * 7
            }
        );

        return res.status(201).json({ message: "USER_CREATED_WITH_SUCCESS" });

    } catch (error) {
        if (error.code === 23505) {
            return res.status(409).json({ message: "SOME_DATA_EXISTS" });
        }

        return res.status(500).json({ message: "INTERNAL_SERVER_ERROR" });
    }
}

async function refreshController(req, res) {
    const oldRefreshToken = req.cookies.refresh_token;

    const cookieOptions = {
        httpOnly: true,
        sameSite: "strict",
        secure: process.env.NODE_ENV === "production"
    };

    try {

        const storedToken = await findRefreshToken(oldRefreshToken);

        if (!storedToken) {
            res.clearCookie("access_token", cookieOptions);
            res.clearCookie("refresh_token", cookieOptions);

            return res.status(401).json({ message: "SESSION_EXPIRED" });
        }

        const decoded = jwt.verify(oldRefreshToken, REFRESH_SECRET_KEY);

        const user = await findUserById(decoded.id);

        if (!user) {

            res.clearCookie("access_token", cookieOptions);
            res.clearCookie("refresh_token", cookieOptions);

            return res.status(401).json({ message: "INVALID_CREDENTIALS" });
        }

        const deleted = await deleteCurrentRefreshToken(oldRefreshToken);

        if (deleted === 0) {

            res.clearCookie("access_token", cookieOptions);
            res.clearCookie("refresh_token", cookieOptions);

            return res.status(401).json({ message: "SESSION_EXPIRED" });
        }

        const payload = {
            id: user.user_id
        };

        const accessToken = jwt.sign(
            payload,
            ACCESS_SECRET_KEY,
            {
                expiresIn: "15m"
            }
        );

        const newRefreshToken = jwt.sign(
            payload,
            REFRESH_SECRET_KEY,
            {
                expiresIn: "7d"
            }
        );

        await createRefreshToken(user.user_id, newRefreshToken);

        res.cookie("access_token", accessToken, {
            ...cookieOptions,
            maxAge: 1000 * 60 * 15
        });

        res.cookie("refresh_token", newRefreshToken, {
            ...cookieOptions,
            maxAge: 1000 * 60 * 60 * 24 * 7
        });

        return res.status(200).json({ message: "ACCESS_TOKEN_REFRESHED" });

    } catch (error) {
        if (
            error.name === "TokenExpiredError" ||
            error.name === "JsonWebTokenError"
        ) {
            await deleteCurrentRefreshToken(oldRefreshToken);
        
            res.clearCookie("access_token", cookieOptions);
            res.clearCookie("refresh_token", cookieOptions);
        
            return res.status(401).json({
                message: "SESSION_EXPIRED"
            });
        }
        return res.status(500).json({ message: "INTERNAL_SERVER_ERROR" });
    }
}

async function logOutController(req, res) {

    const cookieOptions = {
        httpOnly: true,
        sameSite: "strict",
        secure: process.env.NODE_ENV === "production"
    };

    try {
        const refreshToken = req.cookies.refresh_token;

        if (refreshToken) {
            await deleteCurrentRefreshToken(refreshToken);
        }

        res.clearCookie("access_token", cookieOptions);
        res.clearCookie("refresh_token", cookieOptions);

        return res.status(200).json({
            message: "SUCCESSFUL_LOGOUT"
        });

    } catch (error) {
        return res.status(500).json({
            message: "INTERNAL_SERVER_ERROR"
        });
    }
}

module.exports = {
    loginController,
    registerController,
    refreshController,
    logOutController
};