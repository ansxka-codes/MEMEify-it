
const express = require('express');
const cors = require('cors');
const pool = require('./db');
const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.send('hello to MEMEify it!');
});

app.post('/api/test', async (req, res) => {
    try {
        const { username, email } = req.body;

        const result = await pool.query(
            'INSERT INTO test_users (username, email) VALUES ($1, $2) RETURNING *',
            [username, email]
        );

        res.json({
            success: true,
            message: 'Data saved successfully!',
            user: result.rows[0]
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Failed to save data!'
        });
    }
});

app.get('/api/db-test', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW()');

        res.json({
            success: true,
            message: 'Database connected successfully!',
            time: result.rows[0].now
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Database connection failed!'
        });
    }
});

app.listen(5000, () => {
    console.log('Server is running on port 5000');
});
