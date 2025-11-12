async function login() {
    const username = document.getElementById('user').value;
    const password = document.getElementById('password').value;

    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();
        
        if (data.success) {
            window.location.href = '../wypozyczalnia.html';
        } else {
            alert('Błąd logowania: ' + (data.message || 'Spróbuj ponownie'));
        }
    } catch (error) {
        alert('Błąd podczas logowania');
    }
}

async function register() {
    const username = document.getElementById('user').value;
    const password = document.getElementById('password').value;

    try {
        const response = await fetch('/api/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();
        
        if (data.success) {
            alert('Rejestracja udana! Możesz się teraz zalogować.');
        } else {
            alert('Błąd rejestracji: ' + (data.message || 'Spróbuj ponownie'));
        }
    } catch (error) {
        alert('Błąd podczas rejestracji');
    }
}