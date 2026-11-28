# MonTrack

**Simple money tracker synced via Telegram.**

MonTrack lets you log income and expenses by sending a short message to a Telegram bot, then view and manage your transactions on a web dashboard.

## Features

- Log transactions by chatting with a Telegram bot
- Income via a `+` prefix; everything else is treated as an expense
- Automatic category guessing from keywords (`CATEGORY_KEYWORDS`)
- Web dashboard with total income and total expense (formatted in IDR)
- Passwordless login: link your Telegram account through the bot, no password needed
- Session handled with JWT stored in an httpOnly cookie

## Tech Stack

| Layer      | Technology                                           |
| ---------- | ---------------------------------------------------- |
| Frontend   | Vite, React, TypeScript, React Router, Tailwind CSS  |
| Backend    | FastAPI, SQLAlchemy, Alembic                         |
| Bot        | python-telegram-bot                                  |
| Database   | PostgreSQL (Supabase in production)                  |
| Deployment | Vercel (frontend), Railway (backend)                 |

## How It Works

### Logging a transaction

Send a message to the bot in the form `<description> <amount>`. The amount is parsed from the end of the message, so descriptions can contain spaces. Prefix with `+` for income.

```
lunch 25000        -> expense, category guessed from "lunch"
+ salary 5000000   -> income
```



### Login flow

1. The frontend calls `POST /auth/init` and receives a `link_token`.
2. The user opens the bot link containing that token and presses Start.
3. The bot marks the token as linked in the database.
4. The frontend polls `GET /auth/status?link_token=...` until it reports linked.
5. The backend sets a JWT in an httpOnly cookie; the app then uses `GET /auth/me` to check the session.

## API Overview

| Method | Endpoint          | Description                                  |
| ------ | ----------------- | -------------------------------------------- |
| POST   | `/auth/init`      | Create a pending link token                  |
| GET    | `/auth/status`    | Poll whether a link token has been confirmed |
| GET    | `/auth/me`        | Return the current user from the session     |
| POST   | `/auth/logout`    | Clear the session cookie                     |
| GET    | `/total_income`   | Total income for the current user            |
| GET    | `/total_expenses` | Total expenses for the current user          |
| GET    | `/transactions`   | List all of user Transactions                |
| GET    | `/income`         | List all of user Income                      |
| GET    | `/expense`         | List all of user Expenses                   |

## Try It

- **Live app:** https://mon-track.vercel.app/
- **Telegram bot:** https://t.me/TrackNeyBot

1. Open the web app and click the login button to get a link.
2. Open the link in Telegram and press **Start**.
3. Send messages like `lunch 25000` (expense) or `+ salary 5000000` (income).
4. Refresh the dashboard to see your totals.


![Project Documentation](/documentation/Project_Documentation.png)
![Project Documentation](/documentation/window_telegram.png)
![Project Documentation](/documentation/montrack_bot.png)
![Project Documentation](/documentation/Dashboard_update.png)


## ⚠️Caution
This is a personal portfolio project. Setup instructions are not provided






