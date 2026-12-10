import express from 'express';
import pkg from 'pg';
const { Pool } = pkg;
import 'dotenv/config';
import bcrypt from 'bcrypt';
import session from 'express-session';

const app = express();
const port = 3000;
app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false
}));

const pool = new Pool({
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT
});

const MAX_PRICE = 999999.99;

const checkAuth = (req, res, next) => {
    if (req.session && req.session.user) {
        return next();
    } else {
        return res.redirect('/login');
    }
};

app.get('/', async (req, res, next) => {
    try {
        const result = await pool.query('SELECT * FROM categories ORDER BY id');

        res.render('index', {
            title: 'Vítejte',
            user: req.session.user,
            categories: result.rows
        });
    } catch (err) {
        console.error('Chyba databáze:', err.message);
        next(err);
    }
});

app.get('/category/:id', async (req, res, next) => {
    try {
        const id = req.params.id;

        if (isNaN(id)) {
            const err = new Error('Neplatné ID kategorie');
            err.status = 400;
            return next(err);
        }

        const categoryResult = await pool.query('SELECT * FROM categories WHERE id = $1', [id]);

        if (categoryResult.rows.length === 0) {
            const err = new Error('Kategorie nebyla nalezena');
            err.status = 404;
            return next(err);
        }

        const itemsResult = await pool.query('SELECT * FROM menu_items WHERE category_id = $1 ORDER BY id', [id]);

        const categoriesResult = await pool.query('SELECT * FROM categories ORDER BY id');

        res.render('category', {
            title: categoryResult.rows[0].name,
            user: req.session.user,
            categoryPage: true,
            category: categoryResult.rows[0],
            categories: categoriesResult.rows,
            items: itemsResult.rows
        });
    } catch (err) {
        console.error('Chyba databáze:', err.message);
        next(err);
    }
});

app.get('/login', (req, res) => {
    res.render('login', {
        title: 'Přihlášení',
        user: req.session.user,
        error: null
    });
});

app.post('/login', async (req, res, next) => {
    try {
        const email = req.body.email?.trim();
        const password = req.body.password;

        const result = await pool.query('SELECT * FROM admins WHERE email = $1', [email]);

        if (result.rows.length > 0) {
            const comparePassword = await bcrypt.compare(password, result.rows[0].password_hash);

            if (comparePassword) {
                req.session.user = {
                    id: result.rows[0].id,
                    email: result.rows[0].email
                };
                return res.redirect('/admin');
            }
        }

        res.render('login', {
            title: 'Přihlášení',
            user: req.session.user,
            error: 'Zadali jste neplatné přihlašovací údaje'
        });
    } catch (err) {
        console.error('Chyba přihlášení:', err.message);
        next(err);
    }
});

app.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/');
    });
});

app.get('/admin', checkAuth, async (req, res, next) => {
    try {
        const categoriesResult = await pool.query('SELECT * FROM categories ORDER BY id');
        const categories = categoriesResult.rows;

        const categoryId = req.query.category || categories[0]?.id;

        if (isNaN(categoryId)) {
            const err = new Error('Neplatné ID kategorie');
            err.status = 400;
            return next(err);
        }

        const selectedCategory = categories.find(oneCategory => oneCategory.id === Number(categoryId));

        if (!selectedCategory) {
            const err = new Error('Kategorie nebyla nalezena');
            err.status = 404;
            return next(err);
        }

        const itemsResult = await pool.query('SELECT * FROM menu_items WHERE category_id = $1 ORDER BY id', [categoryId]);

        res.render('admin', {
            title: 'Administrace',
            user: req.session.user,
            items: itemsResult.rows,
            categories: categories,
            selectedCategory: selectedCategory
        });
    } catch (err) {
        console.error('Chyba databáze:', err.message);
        next(err);
    }
});

app.get('/admin/add', checkAuth, async (req, res, next) => {
    try {
        const result = await pool.query('SELECT * FROM categories ORDER BY id');

        res.render('add-item', {
            title: 'Přidat jídlo',
            user: req.session.user,
            categories: result.rows,
            selectedId: Number(req.query.category)
        });
    } catch (err) {
        console.error('Chyba databáze:', err.message);
        next(err);
    }
});

app.post('/admin/add', checkAuth, async (req, res, next) => {
    try {
        const name = req.body.name?.trim();
        const description = req.body.description?.trim();
        const price = req.body.price;
        const categoryId = req.body.category_id;

        if (!name || !price || isNaN(price) || Number(price) < 0 || Number(price) > MAX_PRICE || !categoryId || isNaN(categoryId)) {
            const err = new Error('Vyplňte prosím název, kategorii a platnou cenu');
            err.status = 400;
            return next(err);
        }

        const sql = 'INSERT INTO menu_items (name, description, price, category_id) VALUES ($1, $2, $3, $4)';
        await pool.query(sql, [name, description, price, categoryId]);

        res.redirect('/admin?category=' + categoryId);
    } catch (err) {
        console.error('Chyba přidání dat:', err.message);
        next(err);
    }
});

app.get('/admin/:id/edit', checkAuth, async (req, res, next) => {
    try {
        const id = req.params.id;

        if (isNaN(id)) {
            const err = new Error('Neplatné ID jídla');
            err.status = 400;
            return next(err);
        }

        const itemResult = await pool.query('SELECT * FROM menu_items WHERE id = $1', [id]);

        if (itemResult.rows.length === 0) {
            const err = new Error('Jídlo nebylo nalezeno');
            err.status = 404;
            return next(err);
        }

        const categoriesResult = await pool.query('SELECT * FROM categories ORDER BY id');

        res.render('edit-item', {
            title: 'Upravit jídlo',
            user: req.session.user,
            item: itemResult.rows[0],
            categories: categoriesResult.rows
        });
    } catch (err) {
        console.error('Chyba databáze:', err.message);
        next(err);
    }
});

app.post('/admin/:id/edit', checkAuth, async (req, res, next) => {
    try {
        const id = req.params.id;
        const name = req.body.name?.trim();
        const description = req.body.description?.trim();
        const price = req.body.price;
        const categoryId = req.body.category_id;

        if (isNaN(id)) {
            const err = new Error('Neplatné ID jídla');
            err.status = 400;
            return next(err);
        }

        if (!name || !price || isNaN(price) || Number(price) < 0 || Number(price) > MAX_PRICE || !categoryId || isNaN(categoryId)) {
            const err = new Error('Vyplňte prosím název, kategorii a platnou cenu');
            err.status = 400;
            return next(err);
        }

        const sql = 'UPDATE menu_items SET name = $1, description = $2, price = $3, category_id = $4 WHERE id = $5';
        await pool.query(sql, [name, description, price, categoryId, id]);

        res.redirect('/admin?category=' + categoryId);
    } catch (err) {
        console.error('Chyba úpravy dat:', err.message);
        next(err);
    }
});

app.post('/admin/:id/delete', checkAuth, async (req, res, next) => {
    try {
        const id = req.params.id;

        if (isNaN(id)) {
            const err = new Error('Neplatné ID jídla');
            err.status = 400;
            return next(err);
        }

        const result = await pool.query('DELETE FROM menu_items WHERE id = $1 RETURNING category_id', [id]);

        if (result.rows.length > 0) {
            res.redirect('/admin?category=' + result.rows[0].category_id);
        } else {
            res.redirect('/admin');
        }
    } catch (err) {
        console.error('Chyba mazání:', err.message);
        next(err);
    }
});

app.use((req, res, next) => {
    const err = new Error('Stránka nebyla nalezena');
    err.status = 404;
    next(err);
});

app.use((err, req, res, next) => {
    const statusCode = err.status || 500;

    let message = err.message;
    if (statusCode === 500) {
        message = 'Něco se pokazilo, zkuste to prosím znovu.';
    }

    res.status(statusCode).render('error', {
        title: 'Chyba',
        user: req.session.user,
        message: message
    });
});

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});
