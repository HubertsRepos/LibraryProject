const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const session = require('express-session');
const path = require('path');

const app = express();
const port = 3000;

// Importowanie tras z innych plików
const loginRoutes = require('./login');
const wypRoutes = require('./wyp');

// Połączenie z MongoDB
mongoose.connect('mongodb://localhost:27017/biblioteka', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

// Schematy
const userSchema = new mongoose.Schema({
    username: String,
    password: String,
    borrowedBooks: [{
        bookId: String,
        borrowDate: Date,
        returnDate: Date
    }]
});

const bookSchema = new mongoose.Schema({
    bookId: String,
    title: String,
    available: Boolean
});

const User = mongoose.model('User', userSchema);
const Book = mongoose.model('Book', bookSchema);

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
    secret: 'biblioteka-secret-key',
    resave: false,
    saveUninitialized: false
}));

// Endpointy API
app.post('/api/register', async (req, res) => {
    try {
        const { username, password } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const user = new User({
            username,
            password: hashedPassword,
            borrowedBooks: []
        });
        
        await user.save();
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await User.findOne({ username });
        
        if (!user) {
            return res.status(401).json({ success: false, message: 'Użytkownik nie istnieje' });
        }
        
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(401).json({ success: false, message: 'Nieprawidłowe hasło' });
        }
        
        req.session.userId = user._id;

        // Po udanym logowaniu przekierowanie do wypożyczalni
        res.redirect('/wyp');
        
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});
app.post('/api/borrow', async (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({ success: false, message: 'Nie jesteś zalogowany' });
    }

    try {
        const { bookId } = req.body;
        const user = await User.findById(req.session.userId);
        const book = await Book.findOne({ bookId });

        if (!book || !book.available) {
            return res.status(400).json({ success: false, message: 'Książka niedostępna' });
        }

        book.available = false;
        await book.save();

        user.borrowedBooks.push({
            bookId,
            borrowDate: new Date(),
            returnDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 dni
        });
        
        await user.save();
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Inicjalizacja przykładowych książek
async function initializeBooks() {
    const books = [
        { bookId: "1", title: "Władca pierścieni: Drużyna pierścienia", available: true },
        { bookId: "2", title: "Władca pierścieni: Dwie wieże", available: true },
        { bookId: "3", title: "Władca pierścieni: Powrót króla", available: true }
    ];

    for (const book of books) {
        const existingBook = await Book.findOne({ bookId: book.bookId });
        if (!existingBook) {
            await new Book(book).save();
        }
    }
}

app.listen(port, () => {
    console.log(`Serwer działa na porcie ${port}`);
    initializeBooks();
});
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'indeks.html'));
});
app.use(express.static(path.join(__dirname, 'public')));
app.get('/api/check-auth', (req, res) => {
    res.json({ authenticated: !!req.session.userId });
});
// Funkcja inicjalizująca bazę danych
async function initializeDatabase() {
    try {
        // Sprawdź połączenie z bazą
        await mongoose.connect('mongodb://localhost:27017/biblioteka');
        console.log('Połączono z MongoDB');

        // Inicjalizuj książki
        await initializeBooks();
        console.log('Zainicjalizowano książki');

    } catch (error) {
        console.error('Błąd inicjalizacji bazy:', error);
    }
}

// Uruchom serwer i zainicjalizuj bazę
app.listen(port, () => {
    console.log(`Serwer działa na porcie ${port}`);
    initializeDatabase();
});