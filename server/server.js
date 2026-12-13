
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const pool = require('./db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const path = require('path');

const app = express();

const verifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            success: false,
            message: 'Access denied. No token provided!'
        });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = decoded;

        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Invalid or expired token!'
        });
    }
};

app.use(cors());
app.use(express.json());
app.use('/memes', express.static(path.join(__dirname, '../meme-library')));
app.use('/audios', express.static(path.join(__dirname, '../audio-library')));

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

app.post('/api/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;
        if (!username?.trim() || !email?.trim() || !password?.trim()) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required!'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 8 characters long!'
            });
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // regex expression to match with gmail address

        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid email address!'
            });
        }
        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Save user in PostgreSQL
        const result = await pool.query(
            `INSERT INTO users (username, email, password)
             VALUES ($1, $2, $3)
             RETURNING id, username, email, created_at`,
            [username, email, hashedPassword]
        );

        res.status(201).json({
            success: true,
            message: 'User registered successfully!',
            user: result.rows[0]
        });

    } catch (error) {
        console.error(error);
        if (error.code === '23505') {
            return res.status(409).json({
                success: false,
                message: 'An account with this email already exists!'
            });
        }
        res.status(500).json({
            success: false,
            message: 'Registration failed!'
        });
    }
});
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check if fields are provided
        if (!email?.trim() || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required!'
            });
        }

        // Find user by email
        const result = await pool.query(
            'SELECT * FROM users WHERE email = $1',
            [email.trim().toLowerCase()]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password!'
            });
        }

        const user = result.rows[0];

        // Compare entered password with stored hash
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password!'
            });
        }

        // Generate JWT
        const token = jwt.sign(
            { userId: user.id },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.json({
            success: true,
            message: 'Login successful!',
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Login failed!'
        });
    }
});

app.get('/api/protected', verifyToken, (req, res) => {
    res.json({
        success: true,
        message: 'You have accessed a protected route!',
        userId: req.user.userId
    });
});

app.get('/api/favourites', verifyToken, async (req, res) => {
    try {
        const userId = req.user.userId;

        const result = await pool.query(
            'SELECT * FROM favourites WHERE user_id = $1',
            [userId]
        );

        res.json({
            success: true,
            favourites: result.rows
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Could not fetch favourites!'
        });
    }
});
app.get('/api/memes', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                m.id,
                m.title,
                m.file_path,
                m.emotion,
                m.situation,
                m.keywords,
                m.movie,
                m.language,
                m.media_type,
                m.downloadable,
                ARRAY_AGG(c.name ORDER BY c.name)
                    FILTER (WHERE c.name IS NOT NULL) AS categories
            FROM memes m
            LEFT JOIN meme_categories mc
                ON m.id = mc.meme_id
            LEFT JOIN categories c
                ON mc.category_id = c.id
            GROUP BY m.id
            ORDER BY m.id;
        `);

        res.json({
            success: true,
            memes: result.rows
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Could not fetch memes!'
        });
    }

});

app.get('/api/audios', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT * FROM audios ORDER BY id;`
        );

        res.json({
            success: true,
            audios: result.rows
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Could not fetch audios!'
        });
    }
});


app.get('/api/memes/search', async (req, res) => {
    try {
        const searchQuery = req.query.q;
        const prompt = `
            You are a meme search assistant.

            Understand the user's situation and generate 5 short,
            relevant search keywords.

            Return only the keywords separated by commas.
            
            User's situation: ${searchQuery}
            `;
        const sarvamResponse = await fetch(
            'https://api.sarvam.ai/v2/chat/completions',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'api-subscription-key': process.env.SARVAM_API_KEY
                },
                body: JSON.stringify({
                    model: 'sarvam-105b',
                    messages: [
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    max_tokens: 1000
                })
            }
        );
        const sarvamData = await sarvamResponse.json();
        if (!sarvamResponse.ok) {
            console.error('Sarvam search error:', sarvamData);

            return res.status(502).json({
                success: false,
                message: 'AI search is temporarily unavailable.'
            });
        }
        const aiKeywords = sarvamData.choices?.[0]?.message?.content;
        const finalSearchQuery = aiKeywords || searchQuery;
        const searchTerms = finalSearchQuery
            .split(',')
            .map(keyword => keyword.trim())
            .filter(keyword => keyword.length > 0);
            console.log('AI-generated search terms:', searchTerms);

        const result = await pool.query(
            `SELECT * FROM memes m
            WHERE EXISTS (
            SELECT 1
            FROM unnest($1::text[]) AS terms(keyword)
            WHERE
             m.title ILIKE '%' || terms.keyword || '%'
             OR m.situation ILIKE '%' || terms.keyword || '%'
             OR array_to_string(m.emotion, ' ') ILIKE '%' || terms.keyword || '%'
             OR array_to_string(m.keywords, ' ') ILIKE '%' || terms.keyword || '%'
            )
            ORDER BY m.id`,
            [searchTerms]
        );
        res.json({
            success: true,
            memes: result.rows
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Could not search memes!'
        });
    }
});


app.get('/api/memes/filters', async (req, res) => {
    try {
        const emotions = await pool.query(`
            SELECT DISTINCT unnest(emotion) AS emotion
            FROM memes
            ORDER BY emotion;
        `);

        const movies = await pool.query(`
            SELECT DISTINCT movie
            FROM memes
            WHERE movie IS NOT NULL
            ORDER BY movie;
        `);

        const languages = await pool.query(`
            SELECT DISTINCT language
            FROM memes
            WHERE language IS NOT NULL
            ORDER BY language;
        `);

        res.json({
            success: true,
            emotions: emotions.rows.map(row => row.emotion),
            movies: movies.rows.map(row => row.movie),
            languages: languages.rows.map(row => row.language)
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Could not fetch filter options!'
        });
    }
});


app.post('/api/sarvam-test', async (req, res) => {
    try {
        const { message } = req.body;

        if (!message?.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a message!'
            });
        }

        const response = await fetch(
            'https://api.sarvam.ai/v2/chat/completions',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'api-subscription-key': process.env.SARVAM_API_KEY
                },
                body: JSON.stringify({
                    model: 'sarvam-105b',
                    messages: [
                        {
                            role: 'user',
                            content: message
                        }
                    ],
                    max_tokens: 1000,
                    reasoning_effort: null
                })
            }
        );

        const data = await response.json();
        console.log('Full Sarvam response:', JSON.stringify(data, null, 2));
        if (!response.ok) {
            console.error('Sarvam API error:', data);

            return res.status(response.status).json({
                success: false,
                message: 'Sarvam API request failed!'
            });
        }

        res.json({
            success: true,
            reply: data.choices[0].message.content
        });

    } catch (error) {
        console.error('Sarvam connection error:', error);

        res.status(500).json({
            success: false,
            message: 'Could not connect to Sarvam!'
        });
    }
});


app.listen(5000, () => {
    console.log('Server is running on port 5000');
});
