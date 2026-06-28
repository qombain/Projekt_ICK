# Projekt ICK - aplikacja blogowa
Jest to prosta aplikacja blogowa zbudowana na backendzie .NET i frontendzie React. Pozwala na tworzenie i edycje wpisów, zakładanie kont, dodawanie komentarzy itp.

## Używane Technologie

### Backend
- ASP.NET Core 8
- Entity Framework Core
- SQLite

### Frontend
- React
- React Router
- Tailwind CSS

## Jak Uruchomić Aplikację

### Wymagania Wstępne
- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [Node.js](https://nodejs.org/)

### 1. Uruchamianie Backendu

1.  Przejdź do katalogu backendu:
    ```bash
    cd backend/blog/blog-RestApi
    ```

2.  Przywróć zależności .NET:
    ```bash
    dotnet restore
    ```

3.  Uruchom aplikację. API będzie dostępne pod adresem `http://localhost:5268`.
    ```bash
    dotnet run
    ```

### 2. Uruchamianie Frontendu

1.  Przejdź do katalogu frontendu:
    ```bash
    cd frontend
    ```

2.  Zainstaluj zależności Node.js:
    ```bash
    npm install
    ```

3.  Uruchom aplikację. Frontend będzie dostępny pod adresem `http://localhost:3000`.
    ```bash
    npm start
    ```

Aplikacja powinna być teraz uruchomiona. Możesz zarejestrować nowego użytkownika lub użyć domyślnego konta administratora.
- **Nazwa użytkownika administratora:** admin
- **Hasło administratora:** admin
Użytkownik admin jest tworzony przez `DatabaseSeeder` przy pierwszym uruchomieniu aplikacji.
