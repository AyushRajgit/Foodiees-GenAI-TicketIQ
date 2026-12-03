# Foodiees Support Studio

React and Vite frontend for the Foodiees Spring Boot API.

## Run locally

1. Start the Spring Boot API on port `8080`.
2. From this directory, run `npm install` once.
3. Run `npm run dev` and open the Vite URL shown in the terminal.

Set `VITE_API_BASE_URL` in a `.env` file if the backend is running somewhere other than `http://localhost:8080`.

The first screen asks for an email. The app stores it in local storage and loads the email’s conversation list from `GET /api/conversations`. Selecting a conversation loads its thread from `GET /api/conversations/{id}`; the selected ID is then sent with later `POST /api/Chat` requests. Starting a new conversation sends `conversationId: null`, allowing the API to create it.
