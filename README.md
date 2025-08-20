# 🚖 Uber Clone (React + Tailwind CSS)

A simple Uber Clone built using **React.js** and **Tailwind CSS**, with **LocalStorage** for storing user data.  
It includes the main features for both **Customers** and **Drivers**:

- 🔐 Signup / Login / Logout
- 🚕 Cab booking flow
- 📍 Available cabs listing
- 👤 Driver details
- 💰 Driver earnings display
- 📊 Dashboard for customers and drivers

---

## 📦 Tech Stack
- **Frontend:** React.js (Vite or CRA depending on setup)
- **Styling:** Tailwind CSS
- **State Management:** React Hooks
- **Storage:** LocalStorage (no backend required)

---

## 🚀 Getting Started

### 1️⃣ Clone the repository
```bash
git clone https://github.com/your-username/uber-clone.git
cd uber-clone

2️⃣ Install dependencies
npm install or npm install --force

3️⃣ Start development server
npm run dev


By default, this runs on:

http://localhost:3000

📱 Accessing on Mobile

To run on your mobile device connected to the same WiFi:

npm run dev -- --host


Then open the shown network URL (e.g., http://192.168.1.10:5173) in your phone’s browser.

🛠 Features Implemented
👤 User (Customer)

Signup / Login with LocalStorage

Browse available cabs

Select a driver and book a cab

View trip history

🚖 Driver

Signup / Login with LocalStorage

Dashboard with earnings

Appear in available cab listings

Trip updates

📂 Project Structure
uber-clone/
├── public/              # Static assets
├── src/
│   ├── components/      # Reusable UI components
│   ├── pages/           # Login, Signup, Dashboard, Booking
│   ├── utils/           # LocalStorage helpers
│   ├── App.jsx
│   └── main.jsx
├── package.json
└── README.md
