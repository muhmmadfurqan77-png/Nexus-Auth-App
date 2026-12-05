# Nexus Auth — Full-Stack Authentication System (PHP + MySQL / XAMPP)

A modern, responsive Authentication & Session Management web application built with **HTML5**, **CSS3**, **Vanilla JavaScript**, **PHP 8+ (PDO)**, and **MySQL / MariaDB** on **XAMPP**.

---

## Quick Setup (XAMPP — Plug & Play)

1. Copy the `auth-app/` folder into your XAMPP `htdocs` directory (e.g. `C:\xampp\htdocs\auth-app\` or `E:\Xamp_Server_Files\htdocs\auth-app\`).
2. Open **XAMPP Control Panel** and start **Apache** and **MySQL**.
3. Visit **`http://localhost/auth-app/`** in your browser.
   - On first request, `config.php` automatically creates the `auth_db` database, the `users` table, and seeds the 4 test accounts below with `PASSWORD_BCRYPT` hashes (you can also import `schema.sql` manually in phpMyAdmin if preferred).
   - Check backend connectivity anytime at **`http://localhost/auth-app/api.php?action=health`**.

---

## Pre-Loaded Test Accounts

| # | Full Name | Email Address | Password | City / Region |
| :-: | :--- | :--- | :--- | :--- |
| **1** | **Muhammad Ali Khan** | `ali.khan@gmail.com` | `Pakistan@123` | Karachi, Sindh |
| **2** | **Fatima Noor Ahmed** | `fatima.ahmed@yahoo.com` | `Lahore@2026` | Lahore, Punjab |
| **3** | **Bilal Tariq Chaudhry** | `bilal.tariq@gmail.com` | `Islamabad@786` | Islamabad, ICT |
| **4** | **Ayesha Siddiqui** | `ayesha.siddiqui@outlook.com` | `Peshawar@99` | Peshawar, KPK |

---

## Project Structure

```text
auth-app/
├── index.html   # Login / Registration UI & Verified Session Dashboard
├── style.css    # Nexus Design System styling, animations & responsive layout
├── db.js        # Frontend API bridge calling api.php + local session caching
├── script.js    # Form validation, 4-segment password strength meter & UI state
├── config.php   # PDO MySQL connection (auto-creates auth_db, users table & demo seeds)
├── api.php      # PHP REST API (health, register, login, session, logout)
├── schema.sql   # Standalone MySQL DDL script for auth_db.users
├── Data.txt     # Test account credentials reference
└── README.md    # Setup & API documentation
```

---

## REST API Endpoints (`api.php`)

- `GET  api.php?action=health` — Verifies Apache + PHP + MySQL (`auth_db`) connectivity
- `POST api.php?action=register` — Registers a new user with bcrypt password hashing
- `POST api.php?action=login` — Authenticates credentials and creates a PHP session
- `GET  api.php?action=session` — Returns currently authenticated session user
- `POST api.php?action=logout` — Destroys server PHP session and clears cookies
