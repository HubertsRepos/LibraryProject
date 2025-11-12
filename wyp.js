document.addEventListener('DOMContentLoaded', async () => {
    // Sprawdź czy użytkownik jest zalogowany
    try {
        const response = await fetch('/api/check-auth');
        const data = await response.json();
        if (!data.authenticated) {
            window.location.href = '/login/login.html';
            return;
        }
    } catch (error) {
        console.error('Błąd sprawdzania autoryzacji:', error);
    }

    const borrowButtons = document.querySelectorAll('.borrow-btn');
    
    borrowButtons.forEach(button => {
        button.addEventListener('click', async (e) => {
            const bookContainer = e.target.closest('.book-container');
            const bookId = bookContainer.dataset.id;
            
            try {
                const response = await fetch('/api/borrow', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ bookId })
                });

                const data = await response.json();
                
                if (data.success) {
                    alert('Książka została wypożyczona!');
                    e.target.disabled = true;
                    e.target.textContent = 'Wypożyczona';
                } else {
                    alert('Błąd podczas wypożyczania: ' + (data.message || 'Spróbuj ponownie'));
                }
            } catch (error) {
                alert('Błąd podczas wypożyczania książki');
            }
        });
    });
});