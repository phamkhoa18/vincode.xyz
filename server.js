require('dotenv').config();
const express = require('express');
const morgan = require('morgan');
const path = require('path');

const app = express();

// HTTP request logger
app.use(morgan('dev'));
const PORT = process.env.PORT || 3000;

// Set EJS as template engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Serve static files
app.use('/styles', express.static(path.join(__dirname, 'styles')));
app.use('/scripts', express.static(path.join(__dirname, 'scripts')));
app.use('/assets', express.static(path.join(__dirname, 'assets')));

// Serve sitemap.xml and robots.txt from public folder
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.get('/', (req, res) => {
    res.render('index', { currentPage: 'home' });
});

app.get('/index.html', (req, res) => {
    res.redirect('/');
});

app.get('/projects', (req, res) => {
    res.render('projects', { currentPage: 'projects' });
});

app.get('/projects.html', (req, res) => {
    res.redirect('/projects');
});

app.get('/contact', (req, res) => {
    res.render('contact', { currentPage: 'contact' });
});

app.get('/contact.html', (req, res) => {
    res.redirect('/contact');
});

app.get('/about', (req, res) => {
    res.render('about', { currentPage: 'about' });
});

app.get('/about.html', (req, res) => {
    res.redirect('/about');
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log('Press Ctrl+C to stop');
});
