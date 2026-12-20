import 'dotenv/config';
import express from 'express';
import pg from 'pg';
import cors from 'cors';
import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import { authMiddleware } from './lib/auth-middleware.ts';
import { errorMiddleware } from './lib/error-middleware.ts';
import { ClientError } from './lib/client-error.ts';

// Return date columns as date-only strings (YYYY-MM-DD) instead of timezone-shifted Dates
pg.types.setTypeParser(1082, (value) => value);

const secret = process.env.TOKEN_SECRET;
if (!secret) {
  throw new Error('TOKEN_SECRET not found in .env');
}

const app = express();
const PORT = 3000;

const db = new pg.Pool({
  connectionString: 'postgresql://localhost:5432/ridelog',
});

app.use(express.json());
app.use(cors());

// Auth

// Sign Up
app.post('/api/auth/sign-up', async (req, res, next) => {
  try {
    // entry from user
    const { username, email, password, full_name } = req.body;

    // if missing required entry, send error
    if (!username || !email || !password || !full_name) {
      throw new ClientError(400, 'Invalid or missing entry');
    }

    // hash password
    const password_hash = await argon2.hash(password);

    // sql script to insert new user
    const sql = `
      insert into "users" ("username", "email", "password_hash", "full_name")
      values($1, $2, $3, $4)
      returning "id", "username", "email", "created_at";
    `;

    // destructing to put the values in
    const param = [username, email, password_hash, full_name];
    const [user] = (await db.query(sql, param)).rows;

    if (!user) {
      throw new ClientError(500, `Failed to retrive user: ${username}`);
    }

    res.status(201).json(user);
  } catch (error) {
    next(error);
  }
});

// Sign in
app.post('/api/auth/sign-in', async (req, res, next) => {
  try {
    // get user input
    const { username, password } = req.body;

    // if missing input, send error
    if (!username || !password) {
      throw new ClientError(400, 'Invalid or missing entry')
    }

    // sql script to search for username
    const sql = `
    select "id", "username", "email", "password_hash" from "users"
    where "username" = $1;
  `;

    const param = [username];
    const [user] = (await db.query(sql, param)).rows;

    if (!user) {
      throw new ClientError(401, 'Invalid username or password')
    }

    // validate password
    const validPassword = await argon2.verify(user.password_hash, password);
    if (!validPassword) {
      throw new ClientError(401, 'Invalid username or password')
    }

    // jwt tokenize
    const payload = {
      id: user.id,
      username: user.username,
    };

    const token = jwt.sign(payload, secret);

    res.status(200).json({
      user: payload,
      token,
    });
  } catch (error) {
    next(error);
  }
});

// Inserting
app.post('/api/rides', authMiddleware, async (req, res, next) => {
  try {
    const {
      title,
      description,
      distance,
      avg_speed,
      avg_power,
      duration_seconds,
      elevation_gain,
      ride_type,
      ride_date,
    } = req.body;

    const isMissing = (value: unknown) => value == null || value === '';
    const distanceValue = Number(distance);
    const avgSpeedValue = Number(avg_speed);
    const avgPowerValue = Number(avg_power);
    const durationValue =
      duration_seconds == null || duration_seconds === ''
        ? null
        : Number(duration_seconds);
    const elevationValue =
      elevation_gain == null || elevation_gain === ''
        ? null
        : Number(elevation_gain);

    if (
      !title ||
      !description ||
      isMissing(distance) ||
      !Number.isFinite(distanceValue) ||
      distanceValue < 0 ||
      isMissing(avg_speed) ||
      !Number.isFinite(avgSpeedValue) ||
      avgSpeedValue < 0 ||
      isMissing(avg_power) ||
      !Number.isFinite(avgPowerValue) ||
      avgPowerValue < 0 ||
      !ride_date ||
      (durationValue !== null &&
        (!Number.isFinite(durationValue) || durationValue < 0)) ||
      (elevationValue !== null &&
        (!Number.isFinite(elevationValue) || elevationValue < 0))
    ) {
      throw new ClientError(400, 'Invalid or missing entry');
    }

    const sql = `
      insert into rides ("title", "description", "distance", "avg_speed", "avg_power", "duration_seconds", "elevation_gain", "ride_type", "ride_date", "user_id")
      values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      returning *;
    `;

    const [ride] = (
      await db.query(sql, [
        title,
        description,
        distanceValue,
        avgSpeedValue,
        Math.round(avgPowerValue),
        durationValue === null ? null : Math.round(durationValue),
        elevationValue === null ? null : Math.round(elevationValue),
        ride_type || null,
        ride_date,
        req.user?.id,
      ])
    ).rows;
    if (!ride) {
      throw new ClientError(500, `User id ${req.user?.id} does not exist.`);
    }

    // send status and json
    res.status(201).json(ride);
  } catch (error) {
    next(error);
  }
});

// GET via Id
app.get('/api/rides/:paramId', authMiddleware, async (req, res, next) => {
  try {
    const rideId = req.params.paramId;

    if (isNaN(+rideId) || !Number.isInteger(+rideId) || +rideId < 1) {
      throw new ClientError(400, `Invalid ride id`);
    }

    const sql = `
      select * from "rides"
      where "id" = $1 and "user_id" = $2;
    `;

    const param = [rideId, req.user?.id];
    const [result] = (await db.query(sql, param)).rows;

    if (!result) {
      throw new ClientError(404, `Id ${rideId} does not exists.`);
    }

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
});

// Get all
app.get('/api/rides', authMiddleware, async (req, res, next) => {
  try {
    const sql = `
      select * from rides
      where "user_id" = $1
      order by "ride_date" desc, "created_at" desc, "id" desc
    `;

    const result = (await db.query(sql, [req.user?.id])).rows;

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
});

app.use(errorMiddleware)

// Always at the bottom
app.listen(PORT, () => {
  console.log('Listening on port: 3000');
});

/**
 * ----------------------------
 * express.static → In production there is no Vite, React
 * gets built in plain HTML/CSS/JS(TS) files, and this is what
 * serves them. It serves the frontend files.
 * 
 * ----------------------------
 * app.get(*) - The catch-all → sends back to index.html,
 * it exists so React Router works on refresh.
 * Baically, catch-all returns index.html and React Router figures 
 * out the rest client-side.
 * 
 * NOTE: Order Matters. Catch-all placed before your API route would
 * swallow them.
 * ----------------------------
 */